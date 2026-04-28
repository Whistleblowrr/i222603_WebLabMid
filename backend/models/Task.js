const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      minlength: [5, 'Title must be at least 5 characters'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [200, 'Description must not exceed 200 characters'],
      trim: true,
    },
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'completed'],
      default: 'pending',
    },
    minVolunteers: {
      type: Number,
      default: 1,
      min: 1,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    assignedVolunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Volunteer',
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model('Task', TaskSchema);
