require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User } = require('./models/User');
const { LearningRequest } = require('./models/LearningRequest');

async function seedDatabase() {
  const existingCount = await User.countDocuments();
  if (existingCount > 0) {
    return { seeded: false, reason: 'Database already contains users' };
  }

  const demoPasswordHash = await bcrypt.hash('Demo@123', 10);
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);

  await User.create({
    name: 'Platform Admin',
    email: 'admin@skillbridge.edu',
    passwordHash: adminPasswordHash,
    role: 'admin',
    major: 'Administration',
    year: 'Staff',
    bio: 'SkillBridge platform administrator overseeing student exchanges.',
  });

  const [alice, bob, charlie, diana] = await User.create([
    {
      name: 'Alice Johnson',
      email: 'alice@skillbridge.edu',
      passwordHash: demoPasswordHash,
      role: 'student',
      major: 'Computer Science',
      year: 'Junior',
      bio: 'Love building React apps and looking to strengthen my Python and Docker skills.',
      skillsOffered: [
        { name: 'React', proficiency: 'Advanced', description: 'Hooks, state management, Bootstrap UI' },
        { name: 'JavaScript', proficiency: 'Advanced', description: 'Modern ES6+, Node.js REST APIs' },
      ],
      skillsWanted: [
        { name: 'Python', priority: 'High' },
        { name: 'Docker', priority: 'Medium' },
      ],
    },
    {
      name: 'Bob Patel',
      email: 'bob@skillbridge.edu',
      passwordHash: demoPasswordHash,
      role: 'student',
      major: 'Data Science',
      year: 'Senior',
      bio: 'Python & ML enthusiast happy to teach data workflows in exchange for frontend skills.',
      skillsOffered: [
        { name: 'Python', proficiency: 'Advanced', description: 'Pandas, FastAPI, scripting' },
        { name: 'SQL', proficiency: 'Intermediate', description: 'Database queries and schema design' },
      ],
      skillsWanted: [
        { name: 'React', priority: 'High' },
        { name: 'UI Design', priority: 'Low' },
      ],
    },
    {
      name: 'Charlie Kim',
      email: 'charlie@skillbridge.edu',
      passwordHash: demoPasswordHash,
      role: 'student',
      major: 'Software Engineering',
      year: 'Senior',
      bio: 'DevOps club lead focusing on containers, Linux, and CI/CD.',
      skillsOffered: [
        { name: 'Docker', proficiency: 'Advanced', description: 'Multi-stage builds & Docker Compose' },
        { name: 'Linux', proficiency: 'Intermediate', description: 'Bash scripting & server basics' },
      ],
      skillsWanted: [
        { name: 'JavaScript', priority: 'Medium' },
        { name: 'SQL', priority: 'Medium' },
      ],
    },
    {
      name: 'Diana Lopez',
      email: 'diana@skillbridge.edu',
      passwordHash: demoPasswordHash,
      role: 'student',
      major: 'Human-Computer Interaction',
      year: 'Sophomore',
      bio: 'Design student learning web fundamentals and Python automation.',
      skillsOffered: [
        { name: 'UI Design', proficiency: 'Advanced', description: 'Wireframing, Figma, accessibility' },
        { name: 'Bootstrap', proficiency: 'Intermediate', description: 'Responsive layouts' },
      ],
      skillsWanted: [
        { name: 'Python', priority: 'High' },
        { name: 'React', priority: 'Medium' },
      ],
    },
  ]);

  await LearningRequest.create([
    {
      requester: alice._id,
      recipient: bob._id,
      skillName: 'Python',
      message: 'Hi Bob! Would love to trade React sessions for Python practice.',
      status: 'pending',
    },
    {
      requester: charlie._id,
      recipient: alice._id,
      skillName: 'JavaScript',
      message: 'Hey Alice, can we pair on async JS patterns this week?',
      status: 'accepted',
    },
    {
      requester: diana._id,
      recipient: charlie._id,
      skillName: 'Docker',
      message: 'Interested in learning basic Docker commands.',
      status: 'rejected',
    },
  ]);

  return { seeded: true, users: 5, requests: 3 };
}

if (require.main === module) {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/skillbridge';
  mongoose
    .connect(mongoUri)
    .then(async () => {
      const result = await seedDatabase();
      console.log('Seed result:', result);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
