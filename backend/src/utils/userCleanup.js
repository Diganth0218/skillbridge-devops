const { User } = require('../models/User');
const { LearningRequest } = require('../models/LearningRequest');

async function deleteUserWithRequests(userId) {
  await LearningRequest.deleteMany({
    $or: [{ requester: userId }, { recipient: userId }],
  });
  return User.findByIdAndDelete(userId);
}

module.exports = { deleteUserWithRequests };
