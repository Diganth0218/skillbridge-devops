const mongoose = require('mongoose');
const { seedDatabase } = require('./seed');

let connectionPromise;

// Serverless-friendly connect: reuse the live connection / in-flight
// promise across invocations instead of reconnecting per request.
async function connectDb() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectionPromise) {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI environment variable is not set');
    }
    connectionPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .then(async () => {
        if (process.env.AUTO_SEED === 'true') {
          await seedDatabase();
        }
        return mongoose.connection;
      })
      .catch((err) => {
        connectionPromise = undefined;
        throw err;
      });
  }
  return connectionPromise;
}

module.exports = { connectDb, mongoose };
