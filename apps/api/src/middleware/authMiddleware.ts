/**
 * Authentication Middleware
 * Verifies Firebase ID tokens and attaches user info to request
 */

import { Request, Response, NextFunction } from 'express';
import { verifyIdToken } from '../config/firebase-admin';
import type { DecodedIdToken } from 'firebase-admin/lib/auth/token-verifier';
import User from '../models/User';

// Extend Express Request to include user info

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      uid: string;
      email?: string;
      role?: string;
      name?: string;
      emailVerified?: boolean;
    };
  }
}

/**
 * Main authentication middleware
 * Requires valid Firebase ID token in Authorization header
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Test harness can pre-populate req.user (see app.ts). If present, trust it.
    if (process.env.NODE_ENV === 'test' && req.user?.uid) {
      return next();
    }

    const authHeader = req.headers.authorization as string | undefined;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or invalid Authorization header. Expected: Bearer <token>'
      });
      return;
    }

    const idToken = authHeader.split('Bearer ')[1];

    if (!idToken) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'No token provided'
      });
      return;
    }

    const decodedToken = (await verifyIdToken(idToken)) as DecodedIdToken | null;

    if (!decodedToken) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      });
      return;
    }

    const tokenRole = (decodedToken as DecodedIdToken & { role?: string }).role;
    const tokenEmailVerified = (decodedToken as DecodedIdToken & { email_verified?: boolean }).email_verified;

    // Attach user info to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
      role: tokenRole || 'parent',
      emailVerified: tokenEmailVerified || false
    };

    // Attach MariaDB user id if present (source of truth for persistence)
    try {
      const dbUser = await User.findOne({ where: { firebase_uid: decodedToken.uid } });
      if (dbUser) {
        (req.user as unknown as { id?: number }).id = dbUser.id as number;
      }
    } catch (e) {
      // Non-blocking: allow request to proceed; routes that need DB identity will reject.
      console.warn('[authMiddleware] Failed to resolve DB user id (non-blocking)', e);
    }

    next();
  } catch (e) {
    console.error('Auth middleware error:', e);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication failed'
    });
  }
}

/**
 * Role-based authorization middleware factory
 * Usage: router.get('/admin', requireRole('admin'), handler)
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
      return;
    }

    if (!roles.includes(req.user.role || '')) {
      res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
      return;
    }

    next();
  };
}

/**
 * requireVerifiedEmail middleware
 * Ensures the authenticated user's email is verified. In development with dev-bypass enabled,
 * the check is skipped to allow local testing.
 */
export function requireVerifiedEmail() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
      return;
    }

    // Local QA / emulator bypass (never for production)
    if (process.env.NODE_ENV !== 'production') {
      if (process.env.FIREBASE_USE_EMULATOR === 'true' || process.env.ALLOW_DEV_BYPASS === 'true') {
        return next();
      }
    }

    const emailVerified = req.user.emailVerified;
    if (emailVerified === true) {
      return next();
    }

    res.status(403).json({ error: 'Forbidden', message: 'Email verification required' });
  };
}
