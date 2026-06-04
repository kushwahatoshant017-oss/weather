import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import config from '@config/index';
import logger from '@utils/logger';

const CSRF_HEADER = 'X-CSRF-Token';
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.includes(req.method)) {
    next();
    return;
  }

  const token = req.headers[CSRF_HEADER.toLowerCase()] as string | undefined;
  const cookieToken = req.cookies?.csrfToken;

  if (!token || !cookieToken || token !== cookieToken) {
    logger.warn('CSRF validation failed', {
      method: req.method,
      path: req.path,
      ip: req.ip,
    });
    res.status(403).json({
      success: false,
      message: 'Invalid CSRF token',
      error: 'CSRF validation failed',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  next();
}

export function setCsrfCookie(_req: Request, res: Response): void {
  const token = generateCsrfToken();
  res.cookie('csrfToken', token, {
    httpOnly: false,
    sameSite: 'strict',
    secure: config.nodeEnv === 'production',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  });
}
