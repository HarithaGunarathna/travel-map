import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import mapsRoutes from './routes/maps';

// Builds the Express app (without starting a server) so it can be
// imported directly in tests via Supertest.
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/maps', mapsRoutes);

  return app;
}
