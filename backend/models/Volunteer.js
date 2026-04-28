const mongoose = require('mongoose');

const VolunteerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Volunteer name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    skills: {
      type: [String],
      default: [],
    },
    availability: {
      type: String,
      enum: ['available', 'on_task'],
      default: 'available',
    },
    assignedTasks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
      },
    ],
  },
  { versionKey: false }
);

module.exports = mongoose.model('Volunteer', VolunteerSchema);
