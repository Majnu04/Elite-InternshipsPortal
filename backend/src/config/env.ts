import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const DEFAULT_PORTAL_URL = 'https://www.elitecareerhub.in';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri:
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/elite_intern_portal',
  mongodbDbName: process.env.MONGODB_DB_NAME || 'elite_intern_portal',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev-only-jwt-secret-change-in-production-32chars'),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev-only-refresh-secret-change-in-production-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  frontendUrl:
    process.env.FRONTEND_URL ||
    (process.env.VERCEL_ENV === 'production'
      ? DEFAULT_PORTAL_URL
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.NODE_ENV === 'production'
      ? DEFAULT_PORTAL_URL
      : 'http://localhost:5173'),
  appBaseUrl:
    process.env.APP_BASE_URL ||
    (process.env.VERCEL_ENV === 'production'
      ? DEFAULT_PORTAL_URL
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV === 'production'
      ? DEFAULT_PORTAL_URL
      : 'http://localhost:5000'),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@elitedigitalsolutions.co.in',
  adminInitialPassword: process.env.ADMIN_INITIAL_PASSWORD || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '',
  smtpFrom: process.env.SMTP_FROM || process.env.EMAIL_FROM || '',
  smtpFromName:
    process.env.EMAIL_FROM_NAME || process.env.SMTP_FROM_NAME || 'Elite Digital Solutions',
};

export function validateProdEnv(): void {
  if (env.nodeEnv === 'production') {
    const missing: string[] = [];
    if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      missing.push('JWT_SECRET (min 32 chars)');
    }
    if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.length < 32) {
      missing.push('JWT_REFRESH_SECRET (min 32 chars)');
    }
    if (!process.env.FRONTEND_URL && !process.env.VERCEL) missing.push('FRONTEND_URL');
    if (missing.length > 0) {
      throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
    }
  }
}
