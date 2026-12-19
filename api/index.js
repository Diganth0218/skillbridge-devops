// Vercel serverless entrypoint: reuses the existing Express app.
// vercel.json rewrites /api/* (and /metrics) to this function.
// Requires MONGO_URI (MongoDB Atlas mongodb+srv://...) and JWT_SECRET
// env vars; AUTO_SEED=true optionally seeds demo users on cold start.
// DB logic lives in backend/src/db.js so Node module resolution finds
// backend/node_modules from this root-level file.
const { createApp } = require('../backend/src/app');
const { connectDb } = require('../backend/src/db');

let app;

module.exports = async (req, res) => {
  try {
    await connectDb();
  } catch (err) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: 'Database unavailable', details: err.message })
    );
  }
  if (!app) {
    app = createApp();
  }
  return app(req, res);
};
