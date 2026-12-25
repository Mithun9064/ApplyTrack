import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import applicationRoutes from './routes/applicationRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { AppError } from './utils/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

function getAllowedOrigins() {
  return (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());

  // Cross-origin browser requests must match CLIENT_ORIGIN. Requests without an
  // Origin header (curl, health checks) and same-origin requests need no CORS
  // headers, so they work even when CLIENT_ORIGIN is not set.
  app.use(
    cors({
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'applytrack-api',
      time: new Date().toISOString(),
    });
  });

  app.use('/api/applications', applicationRoutes);

  // Unknown API routes always return JSON, never the React page.
  app.use('/api', (req, _res, next) => {
    next(new AppError(404, `API route not found: ${req.method} ${req.originalUrl}`));
  });

  // In production one Express service also serves the built React app.
  const indexFile = path.join(CLIENT_DIST, 'index.html');
  if (process.env.NODE_ENV !== 'test' && fs.existsSync(indexFile)) {
    app.use(express.static(CLIENT_DIST, { index: false }));
    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(indexFile);
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
