require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');
const { seedDatabase } = require('./seed');

const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/skillbridge';

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    if (process.env.AUTO_SEED === 'true') {
      const seedResult = await seedDatabase();
      console.log('Auto-seed:', seedResult);
    }

    const app = createApp();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`SkillBridge server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start SkillBridge server:', err);
    process.exit(1);
  }
}

start();
