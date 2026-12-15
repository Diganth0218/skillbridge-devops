const mongoose = require('mongoose');

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const PRIORITY_LEVELS = ['Low', 'Medium', 'High'];

const offeredSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    proficiency: { type: String, enum: PROFICIENCY_LEVELS, default: 'Intermediate' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const wantedSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    priority: { type: String, enum: PRIORITY_LEVELS, default: 'Medium' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    major: { type: String, trim: true, default: '' },
    year: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    skillsOffered: { type: [offeredSkillSchema], default: [] },
    skillsWanted: { type: [wantedSkillSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    major: this.major,
    year: this.year,
    bio: this.bio,
    skillsOffered: this.skillsOffered,
    skillsWanted: this.skillsWanted,
    createdAt: this.createdAt,
  };
};

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  PROFICIENCY_LEVELS,
  PRIORITY_LEVELS,
};
