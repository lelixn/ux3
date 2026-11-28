import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import sceneRoutes from './routes/scene.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

if (!process.env.GEMINI_API_KEY) {
  console.error('\x1b[31m[UX3 Backend Error]\x1b[0m GEMINI_API_KEY is missing from server/.env');
  process.exit(1);
}

// Configurable CORS
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '32kb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'UX3 AI Server is running.',
    provider: 'Gemini',
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Scene Routes
app.use('/api/scenes', sceneRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, _next) => {
  console.error('[UX3 Backend Global Error]:', err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error.',
  });
});

// Start Server with EADDRINUSE and Port Collision Detection
const server = app.listen(PORT, () => {
  console.log(`
  =========================================
               UX3 AI SERVER
  =========================================
  Provider : Google Gemini
  Model    : ${process.env.GEMINI_MODEL || 'gemini-3.8-flash'}
  Endpoint : http://localhost:${PORT}
  Health   : http://localhost:${PORT}/api/health
  Status   : Ready
  =========================================
  `);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\x1b[31m[UX3 Backend Error]\x1b[0m Port ${PORT} is already in use by another process.`);
    console.error(`Please stop the existing process or set a different PORT in server/.env (e.g. PORT=${PORT + 1}).`);
    process.exit(1);
  } else {
    console.error('[UX3 Backend Server Error]:', err);
    process.exit(1);
  }
});

// Graceful Shutdown Handler
function handleShutdown(signal) {
  console.log(`\n[UX3 Backend] Received ${signal}. Gracefully shutting down...`);
  server.close(() => {
    console.log('[UX3 Backend] Closed all active connections. Process terminated.');
    process.exit(0);
  });

  // Force close after 5 seconds if still pending
  setTimeout(() => {
    console.error('[UX3 Backend] Forcefully shutting down after timeout.');
    process.exit(1);
  }, 5000).unref();
}

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));
