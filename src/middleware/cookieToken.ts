import { Request, Response, NextFunction } from 'express';
import config from '@config/index';

export function setTokenCookies(res: Response, accessToken: string, refreshToken: string): void {
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: config.nodeEnv === 'production',
    path: '/',
  };

  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearTokenCookies(res: Response): void {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/api/auth' });
}

export function cookieTokenParser(req: Request, _res: Response, next: NextFunction): void {
  const accessToken = req.cookies?.accessToken;
  if (accessToken && !req.headers.authorization) {
    req.headers.authorization = `Bearer ${accessToken}`;
  }
  next();
}
