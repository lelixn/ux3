
import 'dotenv/config';

import express from 'express';
import cors from 'cors';

import sceneRoutes from './routes/scene.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

if (!process.env.GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY is missing from server/.env');
  process.exit(1);
}

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
}));

app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'UX3 AI Server is running.',
    provider: 'Gemini',
  });
});

app.use('/api/scenes', sceneRoutes);

app.listen(PORT, () => {
  console.log(`
  ===========================
       UX3 AI SERVER
  ===========================

  Provider: Gemini
  Server: http://localhost:${PORT}
  Status: Running

  ===========================
  `);
});
