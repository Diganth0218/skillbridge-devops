const express = require('express');
const mongoose = require('mongoose');
const { User } = require('../models/User');
const { LearningRequest } = require('../models/LearningRequest');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { deleteUserWithRequests } = require('../utils/userCleanup');

const router = express.Router();

router.get('/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [users, requests] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      LearningRequest.find()
        .populate('requester', 'name email')
        .populate('recipient', 'name email')
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    const safeUsers = users.map((u) => u.toSafeJSON());
    const studentsCount = safeUsers.filter((u) => u.role === 'student').length;
    const adminsCount = safeUsers.filter((u) => u.role === 'admin').length;
    const totalOfferedSkills = safeUsers.reduce((acc, u) => acc + u.skillsOffered.length, 0);
    const totalWantedSkills = safeUsers.reduce((acc, u) => acc + u.skillsWanted.length, 0);

    const requestStats = {
      total: await LearningRequest.countDocuments(),
      pending: await LearningRequest.countDocuments({ status: 'pending' }),
      accepted: await LearningRequest.countDocuments({ status: 'accepted' }),
      rejected: await LearningRequest.countDocuments({ status: 'rejected' }),
    };

    return res.json({
      summary: {
        totalUsers: safeUsers.length,
        studentsCount,
        adminsCount,
        totalOfferedSkills,
        totalWantedSkills,
        requests: requestStats,
      },
      users: safeUsers,
      recentRequests: requests,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load admin overview', details: err.message });
  }
});

router.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (target.role === 'admin' || target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Administrator accounts cannot be deleted' });
    }

    await deleteUserWithRequests(target._id);
    return res.json({ message: 'User deleted successfully', deletedUserId: req.params.id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete user', details: err.message });
  }
});

module.exports = router;
