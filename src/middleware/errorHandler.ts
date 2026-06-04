import { Request, Response, NextFunction } from 'express';
import { ApiError } from '@utils/apiError';
import logger from '@utils/logger';
import config from '@config/index';

const PRISMA_ERROR_CODES = new Set([
  'P2000', 'P2001', 'P2002', 'P2003', 'P2004', 'P2005', 'P2006',
  'P2007', 'P2008', 'P2009', 'P2010', 'P2011', 'P2012', 'P2013',
  'P2014', 'P2015', 'P2016', 'P2017', 'P2018', 'P2019', 'P2020',
  'P2021', 'P2022', 'P2023', 'P2024', 'P2025', 'P2026', 'P2027',
  'P2028', 'P2030', 'P2033', 'P2034',
]);

function isPrismaError(err: Error): boolean {
  const prismaError = err as any;
  return (
    prismaError?.constructor?.name?.startsWith('Prisma') ||
    (typeof prismaError?.code === 'string' && PRISMA_ERROR_CODES.has(prismaError.code))
  );
}

function sanitizePrismaMessage(code: string): string {
  switch (code) {
    case 'P2002': return 'A record with this value already exists';
    case 'P2025': return 'The requested record was not found';
    case 'P2003': return 'Referenced record does not exist';
    case 'P2014': return 'Invalid relationship constraint';
    default: return 'Database operation failed';
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    logger.warn('Operational error', {
      message: err.message,
      statusCode: err.statusCode,
      errors: err.errors,
    });

    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.message,
      errors: err.errors,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (isPrismaError(err)) {
    const prismaErr = err as any;
    const message = config.nodeEnv === 'production'
      ? sanitizePrismaMessage(prismaErr.code)
      : prismaErr.message;
    logger.error('Database error', {
      code: prismaErr.code,
      message: prismaErr.message,
      meta: config.nodeEnv === 'development' ? prismaErr.meta : undefined,
    });
    res.status(409).json({
      success: false,
      message,
      error: 'Database error',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  logger.error('Unexpected error', {
    message: err.message,
    stack: config.nodeEnv === 'development' ? err.stack : undefined,
    name: err.name,
  });

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: 'Internal server error',
    timestamp: new Date().toISOString(),
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    error: 'Not Found',
    timestamp: new Date().toISOString(),
  });
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
