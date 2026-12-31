import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { taskRouter } from './routes/tasks.js';
export function createApp({ serveClient = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? 'ok' : 'unavailable',
      database: connected ? 'connected' : 'disconnected',
    });
  });
  app.use(
    '/api/tasks',
    (_req, res, next) => {
      if (mongoose.connection.readyState !== 1)
        return res.status(503).json({
          error: {
            message: 'Database unavailable. Please try again shortly.',
          },
        });
      next();
    },
    taskRouter,
  );
  app.use('/api', (_req, res) =>
    res.status(404).json({ error: { message: 'API route not found' } }),
  );
  const clientDirectory = fileURLToPath(
    new URL('../../client/dist/', import.meta.url),
  );
  if (serveClient && existsSync(clientDirectory)) {
    app.use(express.static(clientDirectory));
    app.get('/{*path}', (_req, res) =>
      res.sendFile(`${clientDirectory}/index.html`),
    );
  }
  app.use((_req, res) =>
    res.status(404).json({ error: { message: 'Route not found' } }),
  );
  app.use((error, _req, res, _next) => {
    if (error instanceof ZodError)
      return res.status(400).json({
        error: {
          message: 'Please check your input.',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        },
      });
    if (error.type === 'entity.parse.failed')
      return res
        .status(400)
        .json({ error: { message: 'Request body must be valid JSON.' } });
    if (error.type === 'entity.too.large')
      return res
        .status(413)
        .json({ error: { message: 'Request body is too large.' } });
    if (error.name === 'ValidationError')
      return res.status(400).json({ error: { message: 'Invalid task data.' } });
    // Log only the error type; driver messages can contain connection details.
    console.error('Request failed:', error.name);
    res
      .status(500)
      .json({ error: { message: 'Something went wrong. Please try again.' } });
  });
  return app;
}
