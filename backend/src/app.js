import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import competencyRoutes from './routes/competencyRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import schoolRoutes from './routes/schoolRoutes.js';
import studentRoutes from './routes/studentRoutes.js';

export function createApp() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: corsOrigin.split(',').map((origin) => origin.trim()),
    })
  );
  app.use(express.json());

  app.use('/api/health', healthRoutes);
  app.use('/api/schools', schoolRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/competencies', competencyRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
