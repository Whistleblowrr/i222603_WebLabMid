const express  = require('express');
const router   = express.Router();
const Task      = require('../models/Task');
const Volunteer = require('../models/Volunteer');

// ─── GET /api/tasks ──────────────────────────────────────────────────────────
// Returns all tasks, newest first, with assignedVolunteers populated.
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('assignedVolunteers', 'name email availability')
      .sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
// Creates a new task. Body: title, description, priority, minVolunteers, requiredSkills
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, minVolunteers, requiredSkills } = req.body;

    const task = await Task.create({
      title,
      description,
      priority,
      minVolunteers,
      requiredSkills,
    });

    res.status(201).json(task);
  } catch (err) {
    // Mongoose validation errors → 422
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(422).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/tasks/:id/status ─────────────────────────────────────────────
// Cycles task status: pending → active → completed → pending
// Body: { status: 'active' | 'completed' | 'pending' }  (optional explicit set)
// If no body is sent the server auto-cycles.
router.patch('/:id/status', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const CYCLE = { pending: 'active', active: 'completed', completed: 'pending' };

    // Accept explicit status from body or auto-cycle
    const nextStatus = req.body.status || CYCLE[task.status];

    if (!['pending', 'active', 'completed'].includes(nextStatus)) {
      return res.status(422).json({ error: 'Invalid status value' });
    }

    task.status = nextStatus;
    await task.save();

    res.status(200).json(task);
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid task ID' });
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
// Deletes a task. Also removes the task reference from any volunteer's assignedTasks.
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Clean up volunteer references
    if (task.assignedVolunteers.length > 0) {
      await Volunteer.updateMany(
        { _id: { $in: task.assignedVolunteers } },
        { $pull: { assignedTasks: task._id } }
      );
    }

    res.status(200).json({ message: 'Task deleted successfully', id: task._id });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid task ID' });
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tasks/:id/assign ───────────────────────────────────────────────
// Assigns an available volunteer to a task.
// Body: { volunteerId: "<id>" }
router.post('/:id/assign', async (req, res) => {
  try {
    const { volunteerId } = req.body;
    if (!volunteerId) return res.status(422).json({ error: 'volunteerId is required' });

    const [task, volunteer] = await Promise.all([
      Task.findById(req.params.id),
      Volunteer.findById(volunteerId),
    ]);

    if (!task)      return res.status(404).json({ error: 'Task not found' });
    if (!volunteer) return res.status(404).json({ error: 'Volunteer not found' });

    if (task.status === 'completed') {
      return res.status(409).json({ error: 'Cannot assign to a completed task' });
    }

    if (volunteer.availability !== 'available') {
      return res.status(409).json({ error: 'Volunteer is not available' });
    }

    if (task.assignedVolunteers.includes(volunteer._id)) {
      return res.status(409).json({ error: 'Volunteer is already assigned to this task' });
    }

    // Persist assignment
    task.assignedVolunteers.push(volunteer._id);
    volunteer.availability = 'on_task';
    volunteer.assignedTasks.push(task._id);

    await Promise.all([task.save(), volunteer.save()]);

    await task.populate('assignedVolunteers', 'name email availability');

    res.status(200).json({ task, volunteer });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid ID format' });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
