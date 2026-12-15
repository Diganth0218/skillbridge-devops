const mongoose = require('mongoose');

const REQUEST_STATUSES = ['pending', 'accepted', 'rejected'];

const learningRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skillName: { type: String, required: true, trim: true },
    message: { type: String, trim: true, default: '' },
    status: { type: String, enum: REQUEST_STATUSES, default: 'pending' },
  },
  { timestamps: true }
);

module.exports = {
  LearningRequest:
    mongoose.models.LearningRequest || mongoose.model('LearningRequest', learningRequestSchema),
  REQUEST_STATUSES,
};
