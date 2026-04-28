require('dotenv').config();
const mongoose  = require('mongoose');
const Task      = require('./models/Task');
const Volunteer = require('./models/Volunteer');

const SEED_TASKS = [
  {
    title: 'Medical Supply Distribution',
    description: 'Distribute emergency medical kits to affected zones in sectors 3 through 7. Prioritise trauma kits.',
    priority: 'critical',
    status: 'active',
    minVolunteers: 4,
    requiredSkills: ['Medical', 'Logistics'],
    assignedVolunteers: [],
  },
  {
    title: 'Search and Rescue Operations',
    description: 'Conduct systematic search in collapsed structures on North Avenue. Use thermal imaging equipment.',
    priority: 'critical',
    status: 'pending',
    minVolunteers: 6,
    requiredSkills: ['Search & Rescue', 'First Aid'],
    assignedVolunteers: [],
  },
  {
    title: 'Emergency Shelter Setup',
    description: 'Assemble temporary shelter units for displaced families at City Park. Target capacity: 200 people.',
    priority: 'high',
    status: 'pending',
    minVolunteers: 8,
    requiredSkills: ['Engineering', 'Logistics'],
    assignedVolunteers: [],
  },
];

const SEED_VOLUNTEERS = [
  {
    name: 'Elena Vasquez',
    email: 'elena.vasquez@relief.org',
    skills: ['Medical', 'First Aid'],
    availability: 'available',
    assignedTasks: [],
  },
  {
    name: 'Marcus Chen',
    email: 'marcus.chen@relief.org',
    skills: ['Engineering', 'Logistics'],
    availability: 'available',
    assignedTasks: [],
  },
  {
    name: 'Priya Patel',
    email: 'priya.patel@relief.org',
    skills: ['Search & Rescue', 'First Aid'],
    availability: 'on_task',
    assignedTasks: [],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB…');

    // ── Wipe existing data ────────────────────────────────────────────────────
    await Promise.all([Task.deleteMany(), Volunteer.deleteMany()]);
    console.log('Cleared existing documents from both collections.');

    // ── Insert fresh seed data ────────────────────────────────────────────────
    const [tasks, volunteers] = await Promise.all([
      Task.insertMany(SEED_TASKS),
      Volunteer.insertMany(SEED_VOLUNTEERS),
    ]);

    console.log(`Inserted ${tasks.length} tasks.`);
    console.log(`Inserted ${volunteers.length} volunteers.`);
    console.log('Seeded Successfully');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
