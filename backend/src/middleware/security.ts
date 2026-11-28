import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { cryptoRandomString } from '../utils/cryptoUtils';

// Configurable CORS Allowlist supporting both CORS_ALLOWED_ORIGINS and CORS_ORIGINS
const corsEnv = process.env.CORS_ALLOWED_ORIGINS || process.env.CORS_ORIGINS;
const ALLOWED_ORIGINS = corsEnv
  ? corsEnv.split(',').map((o) => o.trim())
  : ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://10.0.2.2:3000', 'https://admin.railmate.in', 'https://railmate-admin.vercel.app'];

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('CORS policy restriction: Origin not allowed.'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'x-user-id', 'x-request-id'],
});

export const helmetMiddleware = helmet({
  contentSecurityPolicy: false, // Allowed for inline admin UI scripts
  crossOriginEmbedderPolicy: false,
});

// Attach unique Request ID to every request
export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const reqId = (req.headers['x-request-id'] as string) || `req_${Date.now()}_${cryptoRandomString(6)}`;
  req.headers['x-request-id'] = reqId;
  res.setHeader('x-request-id', reqId);
  next();
};

// Sanitize string inputs to prevent XSS & SQL Injection patterns
export const sanitizeInput = (str: string): string => {
  if (!str) return '';
  return str.replace(/[<>'";]/g, '').trim();
};
