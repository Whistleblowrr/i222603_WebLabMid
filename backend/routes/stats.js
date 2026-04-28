const express   = require('express');
const router    = express.Router();
const getStats  = require('../stats.aggregate');
const Volunteer = require('../models/Volunteer');

// ─── GET /api/stats ───────────────────────────────────────────────────────────
// Returns a combined stats object: task aggregates + volunteer counts.
router.get('/', async (req, res) => {
  try {
    const [taskStats, totalVolunteers, availableVolunteers] = await Promise.all([
      getStats(),
      Volunteer.countDocuments(),
      Volunteer.countDocuments({ availability: 'available' }),
    ]);

    res.status(200).json({
      tasks: taskStats,
      volunteers: {
        total: totalVolunteers,
        available: availableVolunteers,
        on_task: totalVolunteers - availableVolunteers,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
