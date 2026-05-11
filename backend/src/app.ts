import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import aiRoutes from './routes/ai.js';
import messageRoutes from './routes/messages.js';
import moderationRoutes from './routes/moderation.js';
import roomRoutes from './routes/rooms.js';
import { env } from './config/env.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientOrigin === '*' ? true : env.clientOrigin }));
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/health', (_req, res) => res.json({ ok: true, service: 'crimsonlink-api' }));
  app.use('/rooms', roomRoutes);
  app.use('/messages', messageRoutes);
  app.use('/ai', aiRoutes);
  app.use('/moderation', moderationRoutes);

  return app;
}

