const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({
  register,
  prefix: 'skillbridge_',
});

const httpRequestsTotal = new client.Counter({
  name: 'skillbridge_http_requests_total',
  help: 'Total HTTP requests processed by SkillBridge API',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const httpRequestDuration = new client.Histogram({
  name: 'skillbridge_http_request_duration_seconds',
  help: 'HTTP request latency in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
  registers: [register],
});

const learningRequestsCreatedTotal = new client.Counter({
  name: 'skillbridge_learning_requests_created_total',
  help: 'Total learning requests sent on SkillBridge',
  registers: [register],
});

const userRegistrationsTotal = new client.Counter({
  name: 'skillbridge_user_registrations_total',
  help: 'Total student registrations on SkillBridge',
  registers: [register],
});

function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') {
    return next();
  }

  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationSec = Number(process.hrtime.bigint() - start) / 1e9;
    const route = req.route ? `${req.baseUrl}${req.route.path}` : req.path;
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };
    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, durationSec);
  });
  return next();
}

module.exports = {
  register,
  metricsMiddleware,
  learningRequestsCreatedTotal,
  userRegistrationsTotal,
};
