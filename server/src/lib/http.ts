import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from './auth.js';

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}

// Wrap async handlers so thrown errors reach the error middleware.
export function asyncHandler(
  fn: (req: AuthedRequest, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ error: 'Missing or malformed Authorization header' });
    return;
  }
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Simple shared-secret guard for admin/content endpoints.
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const provided = req.header('x-admin-key');
  const expected = process.env.ADMIN_KEY ?? 'dev-admin-key';
  if (provided !== expected) {
    res.status(403).json({ error: 'Admin key required' });
    return;
  }
  next();
}
