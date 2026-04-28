const express   = require('express');
const router    = express.Router();
const Volunteer = require('../models/Volunteer');

// ─── GET /api/volunteers ──────────────────────────────────────────────────────
// Returns all volunteers with populated assignedTasks.
router.get('/', async (req, res) => {
  try {
    const volunteers = await Volunteer.find()
      .populate('assignedTasks', 'title status priority')
      .sort({ name: 1 });
    res.status(200).json(volunteers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/volunteers ─────────────────────────────────────────────────────
// Registers a new volunteer.
// Body: { name, email, skills[] }
router.post('/', async (req, res) => {
  try {
    const { name, email, skills } = req.body;

    const volunteer = await Volunteer.create({ name, email, skills });
    res.status(201).json(volunteer);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(422).json({ error: messages.join(', ') });
    }
    // Duplicate email
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A volunteer with this email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
