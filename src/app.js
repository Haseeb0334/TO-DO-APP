// src/app.js
// Open/Closed: app factory accepts injected dependencies — easy to extend,
// no modification needed to swap storage or add routes.

const express        = require('express');
const cors           = require('cors');
const path           = require('path');
const promClient     = require('prom-client');
const TodoRepository = require('./todoRepository');
const TodoService    = require('./todoService');
const createTodoRouter = require('./todoRoutes');

function createApp(options = {}) {
  const app = express();

  // ── Middleware ──────────────────────────────────────────────────────────────
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // ── Prometheus metrics ──────────────────────────────────────────────────────
  const register = options.register || new promClient.Registry();
  promClient.collectDefaultMetrics({ register });

  const httpRequestCount = new promClient.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [register],
  });

  const httpRequestDuration = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route'],
    registers: [register],
  });

  // Metrics middleware
  app.use((req, res, next) => {
    const end = httpRequestDuration.startTimer({ method: req.method, route: req.path });
    res.on('finish', () => {
      httpRequestCount.inc({ method: req.method, route: req.path, status: res.statusCode });
      end();
    });
    next();
  });

  // ── Dependency injection ────────────────────────────────────────────────────
  const repo    = options.repository || new TodoRepository(options.dbPath);
  const service = options.service    || new TodoService(repo);
  const router  = createTodoRouter(service);

  // ── Routes ──────────────────────────────────────────────────────────────────
  app.use('/api/todos', router);

  // GET /health
  app.get('/health', (req, res) => {
    res.json({
      status:  'ok',
      uptime:  process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // GET /metrics  (Prometheus scrape endpoint)
  app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  });

  // Serve frontend
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  return app;
}

module.exports = createApp;
