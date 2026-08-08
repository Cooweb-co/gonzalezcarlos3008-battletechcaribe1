import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import { garmentsRouter } from './routes/garments.js';
import { outfitsRouter } from './routes/outfits.js';
import { uploadsDir } from './services/imageStorage.js';
import { supabaseConfigured } from './supabaseClient.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CLIENT_URL admite una lista separada por comas (útil si el front corre en
// varios orígenes: prod + preview + localhost). Se incluyen por defecto los
// orígenes conocidos de esta app para que el CORS funcione aunque la
// variable no esté configurada en el panel del hosting.
const DEFAULT_ALLOWED_ORIGINS = [
  'https://caribetech.gobeapp.com',
  'http://localhost:5173',
  'http://localhost:4173',
];
const normalize = (origin) => origin.trim().replace(/\/+$/, '');
const ALLOWED_ORIGINS = new Set(
  [...DEFAULT_ALLOWED_ORIGINS, ...(process.env.CLIENT_URL?.split(',') ?? [])]
    .filter(Boolean)
    .map(normalize)
);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      // Sin header Origin (curl, health checks, server-to-server) -> permitir.
      if (!origin || ALLOWED_ORIGINS.has(normalize(origin))) {
        callback(null, true);
      } else {
        callback(new Error(`Origen no permitido por CORS: ${origin}`));
      }
    },
  })
);
app.use(express.json({ limit: '1mb' }));

// Limita escrituras (subir prenda / guardar favorito) para mitigar abuso.
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/garments', (req, res, next) => (req.method === 'POST' ? writeLimiter(req, res, next) : next()));
app.use('/api/outfits/favorites', (req, res, next) => (req.method === 'POST' ? writeLimiter(req, res, next) : next()));

app.use('/uploads', express.static(uploadsDir, { maxAge: '1d' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: supabaseConfigured ? 'supabase' : 'unconfigured' }));

app.use('/api', (_req, res, next) => {
  if (!supabaseConfigured) {
    return res.status(503).json({
      error: 'La base de datos no está configurada. Completa SUPABASE_URL y SUPABASE_ANON_KEY en server/.env.',
    });
  }
  return next();
});
app.use('/api/garments', garmentsRouter);
app.use('/api/outfits', outfitsRouter);

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Closet Matcher API escuchando en http://localhost:${PORT}`);
});
