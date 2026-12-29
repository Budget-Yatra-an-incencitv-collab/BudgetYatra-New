const express = require('express');
const cors = require('cors');
const tripRoutes = require('./routes/tripRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const parseAllowedOrigins = () => {
  const origins = [];
  const raw = [process.env.CLIENT_URL, process.env.ALLOWED_ORIGINS].filter(Boolean).join(',');
  for (const part of raw.split(',')) {
    const clean = part.trim().replace(/\/+$/, '');
    if (clean) origins.push(clean);
  }
  return origins;
};

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/+$/, '');
    const allowedOrigins = parseAllowedOrigins();
    const isLocalDev =
      process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin);

    if (allowedOrigins.includes(cleanOrigin) || isLocalDev) {
      return callback(null, true);
    }

    const corsErr = new Error('Origin not allowed by CORS policy');
    corsErr.statusCode = 403;
    return callback(corsErr, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Session-Id'],
  credentials: true
}));

app.use(express.json({ limit: '100kb' }));

app.get(['/', '/health', '/api/health'], (req, res) => {
  res.status(200).json({ status: 'ok', message: 'BudgetYatra API is running smoothly' });
});

app.use('/api/trips', tripRoutes);
app.use('/trips', tripRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

app.use(errorHandler);

module.exports = app;
