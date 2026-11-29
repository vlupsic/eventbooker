import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { corsOptions } from './config/cors.js';
import { applySecurity } from './config/security.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const pairs = header.split(';').map(v => v.trim()).filter(Boolean);
  const out = {};
  for (const p of pairs) {
    const i = p.indexOf('=');
    if (i > -1) out[p.substring(0, i)] = decodeURIComponent(p.substring(i + 1));
  }
  return out;
}

const app = express();

app.use(express.json());
app.use(cors(corsOptions));
if (typeof applySecurity === 'function') {
  applySecurity(app);
}

app.use((req, _res, next) => {
  req.cookies = parseCookies(req);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/public', publicRoutes);

app.use((req, res, _next) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ error: message });
});

export default app;