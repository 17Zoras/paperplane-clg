require('dotenv').config();
const http = require('http');
const jwt = require('jsonwebtoken');
const app = require('./app');
const connectDB = require('./config/db');
const cache = require('./services/cache');
const { Server } = require('socket.io');

async function start() {
  await connectDB();
  await cache.connectCache();
  const server = http.createServer(app);
  const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim());
  const io = new Server(server, { cors: { origin: origins, credentials: true } });
  io.use((socket, next) => {
    try {
      let token = socket.handshake.auth?.token;
      const cookieHeader = socket.handshake.headers.cookie || '';
      const cookie = cookieHeader.split(';').map(x => x.trim()).find(x => x.startsWith('pp_token='));
      if (!token && cookie) token = decodeURIComponent(cookie.slice('pp_token='.length));
      if (!token) return next(new Error('Authentication required'));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.sub;
      next();
    } catch (_err) { next(new Error('Invalid session')); }
  });
  io.on('connection', socket => {
    socket.join(`user:${socket.userId}`);
    socket.emit('session:ready', { userId: socket.userId });
  });
  app.set('io', io);
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, () => console.log(`PaperPlane API listening on http://localhost:${port}`));
  const shutdown = async () => { server.close(); await cache.closeCache(); process.exit(0); };
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
}

start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
