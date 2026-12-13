const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
const authRoutes = require('./routes/auth');
const freelancerRoutes = require('./routes/freelancers');
const gigRoutes = require('./routes/gigs');
const applicationRoutes = require('./routes/applications');
const uploadRoutes = require('./routes/uploads');
const messageRoutes = require('./routes/messages');
const { notFound, errorHandler } = require('./middleware/errors');
const { authenticate } = require('./middleware/auth');
const os = require('os');
const fs = require('fs');
const { EventEmitter } = require('events');
const ejs = require('ejs');
const swaggerUi = require('swagger-ui-express');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map(x => x.trim()).filter(Boolean);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error('Origin is not allowed by CORS.')); }, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 250, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'paperplane-api', database: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/auth', authRoutes);
app.get('/api/categories', (_req, res) => res.json([
  { id: 'editing', label: 'Video Editing', icon: '🎬' },
  { id: 'thumbnails', label: 'Thumbnail Design', icon: '🖼️' },
  { id: 'graphics', label: 'Graphic Design', icon: '🎨' },
  { id: 'writing', label: 'Content Writing', icon: '✍️' },
  { id: 'sound', label: 'Sound Design', icon: '🎧' },
  { id: 'motion', label: 'Motion Graphics', icon: '🌀' },
]));
app.use('/api/freelancers', freelancerRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/messages', messageRoutes);

const openApi = {
  openapi: '3.0.3', info: { title: 'PaperPlane API', version: '2.0.0' },
  servers: [{ url: 'http://localhost:3000' }],
  components: { securitySchemes: { cookieAuth: { type: 'apiKey', in: 'cookie', name: 'pp_token' } } },
  paths: {
    '/api/health': { get: { summary: 'Health check', responses: { 200: { description: 'API status' } } } },
    '/api/auth/register': { post: { summary: 'Register account', responses: { 201: { description: 'Created' }, 400: { description: 'Validation error' } } } },
    '/api/auth/login': { post: { summary: 'Sign in', responses: { 200: { description: 'Signed in' }, 401: { description: 'Invalid credentials' } } } },
    '/api/freelancers': { get: { summary: 'List/filter freelancers', parameters: [{ name: 'category', in: 'query', schema: { type: 'string' } }, { name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'page', in: 'query', schema: { type: 'integer' } }], responses: { 200: { description: 'Freelancer list' } } } },
    '/api/gigs': { get: { summary: 'List/filter gigs', responses: { 200: { description: 'Gig list' } } }, post: { summary: 'Create gig (creator)', security: [{ cookieAuth: [] }], responses: { 201: { description: 'Created' }, 401: { description: 'Sign in required' }, 403: { description: 'Creator role required' } } } },
    '/api/applications': { get: { summary: 'List applications visible to current role', security: [{ cookieAuth: [] }], responses: { 200: { description: 'Authorized application list' } } }, post: { summary: 'Apply to gig (freelancer)', security: [{ cookieAuth: [] }], responses: { 201: { description: 'Created' }, 403: { description: 'Freelancer role required' } } } },
  },
};
app.get('/api/openapi.json', (_req, res) => res.json(openApi));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApi));

// Syllabus lab endpoint: Node core modules (os, fs, path, events) and Buffer basics.
app.get('/api/lab/runtime', authenticate, (_req, res) => {
  const emitter = new EventEmitter(); let observedEvent = false;
  emitter.once('lab:ready', () => { observedEvent = true; }); emitter.emit('lab:ready');
  res.json({ runtime: process.version, platform: os.platform(), arch: os.arch(), cpuCount: os.cpus().length, uploadsConfigured: Boolean(process.env.UPLOAD_DIR || 'uploads'), sampleBufferBytes: Buffer.from('PaperPlane').length, eventEmitterWorked: observedEvent, examplePath: path.join('backend', 'uploads'), fsModuleAvailable: typeof fs.existsSync === 'function' });
});

// EJS server-side templating syllabus demo; separate from the React product UI.
app.get('/lab/templating', (_req, res) => res.render('demo', { title: 'PaperPlane — EJS demo', generatedAt: new Date().toISOString() }));

// When the Vite app has been built into ../frontend/dist, Express can serve it
// on the same origin too. Development can still run Vite on port 5173.
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get(/^\/(?!api(?:\/|$)|lab(?:\/|$)).*/, (req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(frontendDist, 'index.html'), err => { if (err) next(err); });
  });
}

app.use('/api', notFound);
app.use(errorHandler);
module.exports = app;
