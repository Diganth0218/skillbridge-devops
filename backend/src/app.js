const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const requestRoutes = require('./routes/requests');
const adminRoutes = require('./routes/admin');
const { register, metricsMiddleware } = require('./utils/metrics');

function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(cors());
  app.use(express.json());
  app.use(metricsMiddleware);

  app.get('/api/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    const payload = {
      status: dbReady ? 'ok' : 'degraded',
      service: 'skillbridge-api',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
    return res.status(dbReady ? 200 : 503).json(payload);
  });

  app.get('/metrics', async (_req, res) => {
    try {
      res.set('Content-Type', register.contentType);
      return res.end(await register.metrics());
    } catch (err) {
      return res.status(500).send(err.message);
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', studentRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/admin', adminRoutes);

  // Serve built React frontend in unified container / production.
  // On Vercel the frontend is served as static output and only /api hits
  // this app as a serverless function, so skip static serving there.
  const frontendDist =
    process.env.FRONTEND_DIST_PATH || path.resolve(__dirname, '../../frontend/dist');
  if (!process.env.VERCEL && fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api|\/metrics).*/, (_req, res) => {
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  return app;
}

module.exports = { createApp };
