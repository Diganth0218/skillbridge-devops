const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const { userRegistrationsTotal } = require('../utils/metrics');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, major, year, bio } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'student',
      major: major ? String(major).trim() : '',
      year: year ? String(year).trim() : '',
      bio: bio ? String(bio).trim() : '',
    });

    userRegistrationsTotal.inc();
    const token = signToken(user);
    return res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed', details: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);
    return res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user.toSafeJSON() });
});

module.exports = router;
