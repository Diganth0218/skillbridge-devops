const express = require('express');
const mongoose = require('mongoose');
const { User, PROFICIENCY_LEVELS, PRIORITY_LEVELS } = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { computeSkillMatches } = require('../utils/matching');
const { deleteUserWithRequests } = require('../utils/userCleanup');

const router = express.Router();

function sanitizeSkillsOffered(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && String(item.name || '').trim())
    .map((item) => ({
      name: String(item.name).trim(),
      proficiency: PROFICIENCY_LEVELS.includes(item.proficiency)
        ? item.proficiency
        : 'Intermediate',
      description: String(item.description || '').trim(),
    }));
}

function sanitizeSkillsWanted(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && String(item.name || '').trim())
    .map((item) => ({
      name: String(item.name).trim(),
      priority: PRIORITY_LEVELS.includes(item.priority) ? item.priority : 'Medium',
    }));
}

// Marketplace: browse and search student skill listings
router.get('/students', requireAuth, async (req, res) => {
  try {
    const { search = '', skill = '', proficiency = '' } = req.query;
    const query = { role: 'student', _id: { $ne: req.user._id } };

    const students = await User.find(query).sort({ createdAt: -1 });
    const searchTerm = String(search).trim().toLowerCase();
    const skillTerm = String(skill).trim().toLowerCase();
    const proficiencyTerm = String(proficiency).trim();

    const filtered = students
      .map((s) => s.toSafeJSON())
      .filter((student) => {
        if (searchTerm) {
          const matchesText =
            student.name.toLowerCase().includes(searchTerm) ||
            student.major.toLowerCase().includes(searchTerm) ||
            student.bio.toLowerCase().includes(searchTerm) ||
            student.skillsOffered.some((sk) => sk.name.toLowerCase().includes(searchTerm)) ||
            student.skillsWanted.some((sk) => sk.name.toLowerCase().includes(searchTerm));
          if (!matchesText) return false;
        }

        if (skillTerm) {
          const hasSkill = student.skillsOffered.some((sk) =>
            sk.name.toLowerCase().includes(skillTerm)
          );
          if (!hasSkill) return false;
        }

        if (proficiencyTerm && PROFICIENCY_LEVELS.includes(proficiencyTerm)) {
          const hasProficiency = student.skillsOffered.some(
            (sk) =>
              sk.proficiency === proficiencyTerm &&
              (!skillTerm || sk.name.toLowerCase().includes(skillTerm))
          );
          if (!hasProficiency) return false;
        }

        return true;
      });

    return res.json({ students: filtered });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load students', details: err.message });
  }
});

// Explainable skill matching for the logged-in student
router.get('/matches', requireAuth, async (req, res) => {
  try {
    const candidates = await User.find({
      role: 'student',
      _id: { $ne: req.user._id },
    });

    const matches = computeSkillMatches(req.user, candidates);
    return res.json({ matches });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to compute matches', details: err.message });
  }
});

// View a single student profile
router.get('/students/:id', requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid student ID' });
    }
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }
    return res.json({ student: student.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load student', details: err.message });
  }
});

// Update current student's profile and skills
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, major, year, bio, skillsOffered, skillsWanted } = req.body || {};

    if (name !== undefined && String(name).trim()) {
      req.user.name = String(name).trim();
    }
    if (major !== undefined) req.user.major = String(major).trim();
    if (year !== undefined) req.user.year = String(year).trim();
    if (bio !== undefined) req.user.bio = String(bio).trim();
    if (skillsOffered !== undefined) {
      req.user.skillsOffered = sanitizeSkillsOffered(skillsOffered);
    }
    if (skillsWanted !== undefined) {
      req.user.skillsWanted = sanitizeSkillsWanted(skillsWanted);
    }

    await req.user.save();
    return res.json({ user: req.user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile', details: err.message });
  }
});

// Delete current student's own account and related learning requests
router.delete('/profile', requireAuth, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ error: 'Administrator accounts cannot self-delete' });
    }
    await deleteUserWithRequests(req.user._id);
    return res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete account', details: err.message });
  }
});

module.exports = router;
