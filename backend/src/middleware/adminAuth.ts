import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ResponseNormalizer } from '../core/ResponseNormalizer';

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'railmate_admin_super_secret_jwt_key_2026';

export interface AdminTokenPayload {
  username: string;
  role: string;
  iat?: number;
  exp?: number;
}

export const generateAdminToken = (username: string, role = 'SUPER_ADMIN'): string => {
  return jwt.sign({ username, role }, JWT_SECRET, { expiresIn: '8h' });
};

export const requireAdminAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(ResponseNormalizer.error('Unauthorized: Missing or invalid token format', 'AUTH_REQUIRED'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
    (req as any).adminUser = payload;
    next();
  } catch (err: any) {
    return res.status(403).json(ResponseNormalizer.error('Forbidden: Invalid or expired admin token', 'INVALID_TOKEN'));
  }
};

// Login Rate Limiter (Max 5 attempts per 15 minutes per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export const loginRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || '127.0.0.1';
  const now = Date.now();
  const record = loginAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };

  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + 15 * 60 * 1000;
  }

  if (record.count >= 5) {
    return res.status(429).json(ResponseNormalizer.error('Too many failed login attempts. Try again in 15 minutes.', 'LOGIN_THROTTLED'));
  }

  record.count++;
  loginAttempts.set(ip, record);
  next();
};
