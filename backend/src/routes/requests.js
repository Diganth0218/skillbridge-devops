const express = require('express');
const mongoose = require('mongoose');
const { LearningRequest } = require('../models/LearningRequest');
const { User } = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { learningRequestsCreatedTotal } = require('../utils/metrics');

const router = express.Router();

const POPULATE_FIELDS = 'name email major year skillsOffered skillsWanted';

router.get('/', requireAuth, async (req, res) => {
  try {
    const [incoming, outgoing] = await Promise.all([
      LearningRequest.find({ recipient: req.user._id })
        .populate('requester', POPULATE_FIELDS)
        .populate('recipient', POPULATE_FIELDS)
        .sort({ createdAt: -1 }),
      LearningRequest.find({ requester: req.user._id })
        .populate('requester', POPULATE_FIELDS)
        .populate('recipient', POPULATE_FIELDS)
        .sort({ createdAt: -1 }),
    ]);

    return res.json({ incoming, outgoing });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch learning requests', details: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { recipientId, skillName, message = '' } = req.body || {};

    if (!recipientId || !skillName || !String(skillName).trim()) {
      return res.status(400).json({ error: 'recipientId and skillName are required' });
    }
    if (!mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({ error: 'Invalid recipientId' });
    }
    if (recipientId === req.user._id.toString()) {
      return res.status(400).json({ error: 'You cannot send a learning request to yourself' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient || recipient.role !== 'student') {
      return res.status(404).json({ error: 'Recipient student not found' });
    }

    const cleanSkill = String(skillName).trim();
    const existingPending = await LearningRequest.findOne({
      requester: req.user._id,
      recipient: recipient._id,
      skillName: new RegExp(`^${cleanSkill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      status: 'pending',
    });

    if (existingPending) {
      return res.status(409).json({
        error: 'You already have a pending request with this student for this skill',
      });
    }

    const created = await LearningRequest.create({
      requester: req.user._id,
      recipient: recipient._id,
      skillName: cleanSkill,
      message: String(message).trim(),
      status: 'pending',
    });

    learningRequestsCreatedTotal.inc();

    const populated = await LearningRequest.findById(created._id)
      .populate('requester', POPULATE_FIELDS)
      .populate('recipient', POPULATE_FIELDS);

    return res.status(201).json({ request: populated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create learning request', details: err.message });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid request ID' });
    }

    const { status } = req.body || {};
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be "accepted" or "rejected"' });
    }

    const requestDoc = await LearningRequest.findById(req.params.id);
    if (!requestDoc) {
      return res.status(404).json({ error: 'Learning request not found' });
    }

    if (requestDoc.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the recipient can accept or reject this request' });
    }

    if (requestDoc.status !== 'pending') {
      return res.status(400).json({ error: `Request is already ${requestDoc.status}` });
    }

    requestDoc.status = status;
    await requestDoc.save();

    const populated = await LearningRequest.findById(requestDoc._id)
      .populate('requester', POPULATE_FIELDS)
      .populate('recipient', POPULATE_FIELDS);

    return res.json({ request: populated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update learning request', details: err.message });
  }
});

module.exports = router;
