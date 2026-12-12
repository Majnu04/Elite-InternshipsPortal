import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { DEFAULT_PORTAL_URL, env } from './config/env';
import { connectDatabase } from './config/db';
import apiRoutes from './routes';
import { AppError, errorMiddleware } from './utils/errors';

export function createApp(): express.Application {
  const app = express();

  app.set('trust proxy', 1);
  app.set('etag', false);

  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    next();
  });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Domains that serve the portal. Kept here in addition to FRONTEND_URL so
  // custom-domain and legacy Vercel deployments keep working if env vars drift.
  const defaultPortalOrigins = [
    DEFAULT_PORTAL_URL,
    'https://elitecareerhub.in',
    'https://elite-internshipsportal.vercel.app',
  ];
  const allowedOrigins = new Set([
    ...defaultPortalOrigins,
    ...env.frontendUrl
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  ]);
  if (process.env.VERCEL_URL) {
    allowedOrigins.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_BRANCH_URL) {
    allowedOrigins.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowedOrigins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  app.use((req, res, next) => {
    const reqHost = req.get('host');
    const sameHostOrigin = reqHost ? `${req.protocol}://${reqHost}` : '';
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          allowedOrigins.has(origin) ||
          (sameHostOrigin && origin === sameHostOrigin) ||
          env.nodeEnv === 'test'
        ) {
          return callback(null, true);
        }
        return callback(new AppError(403, 'CORS origin not allowed', 'FORBIDDEN'));
      },
      credentials: true,
    })(req, res, next);
  });

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 600,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  const healthHandler: express.RequestHandler = async (_req, res) => {
    let dbError: string | undefined;
    if (mongoose.connection.readyState === 2) {
      try {
        await mongoose.connection.asPromise();
      } catch (err) {
        dbError = err instanceof Error ? err.message : 'Database connection failed';
      }
    }
    if (mongoose.connection.readyState !== 1) {
      if (process.env.MONGODB_URI || env.nodeEnv !== 'production') {
        try {
          await connectDatabase();
        } catch (err) {
          dbError = err instanceof Error ? err.message : 'Database connection failed';
        }
      } else {
        dbError = 'MONGODB_URI environment variable is not configured';
      }
    }
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? 'ok' : 'degraded',
      service: 'elite-intern-portal-api',
      database: dbConnected ? 'connected' : 'disconnected',
      ...(dbError ? { detail: dbError } : {}),
      timestamp: new Date().toISOString(),
    });
  };

  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  // Lazy DB connection middleware for serverless environments (e.g., Vercel)
  app.use(async (_req, _res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        await connectDatabase();
      }
      next();
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', apiRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: 'API endpoint not found',
      code: 'NOT_FOUND',
    });
  });

  app.use(errorMiddleware);

  return app;
}

const app = createApp();
export default app;
