/**
 * Route Registry — extracted from app.ts (Phase 2, Step 2.3)
 *
 * Single function that mounts all API routes.
 * Replaces the 50+ lines of app.use() calls scattered through app.ts.
 */

import type { Express, Request, Response, NextFunction } from 'express';

// Routes
import profilesRouter from './profiles';
import sessionsRouter from './sessions';
import assignmentsRouter from './assignments';
import analyticsRouter from './analytics';
import usersRouter from './users';
import questionsRouter from './questions';
import notificationsRouter from './notifications';
import devRouter from './dev';
import languageBeeRouter from './languagebee';
import parentRouter from './parent';
import pendingRouter from './pending';
import ftueRouter from './ftue';
import parentPinRouter from './parent-pin';

// Middleware
import { authMiddleware, requireVerifiedEmail } from '../middleware/authMiddleware';

export function registerRoutes(app: Express): void {
  // API version header
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-API-Version', '1.0.0');
    next();
  });

  // ── Public routes (no auth) ──
  app.use('/api/v1/public', usersRouter);
  app.use('/api/v1/pending', pendingRouter);
  app.use('/api/v1/parent', parentRouter);

  // ── Protected routes (Firebase auth required) ──
  app.use('/api/v1/users', authMiddleware, usersRouter);
  app.use('/api/v1/ftue', authMiddleware, ftueRouter);

  // Parent PIN management
  if (process.env.NODE_ENV === 'test') {
    app.use('/api/v1/parent', parentPinRouter);
  } else {
    app.use('/api/v1/parent', authMiddleware, parentPinRouter);
  }

  // Profiles — require verified email (bypass for emulator)
  app.use(
    '/api/v1/profiles',
    authMiddleware,
    process.env.FIREBASE_USE_EMULATOR === 'true'
      ? (_req: Request, _res: Response, next: NextFunction) => next()
      : requireVerifiedEmail(),
    profilesRouter,
  );

  app.use('/api/v1/sessions', authMiddleware, sessionsRouter);
  app.use('/api/v1/assignments', authMiddleware, requireVerifiedEmail(), assignmentsRouter);
  app.use('/api/v1/questions', authMiddleware, requireVerifiedEmail(), questionsRouter);
  app.use('/api/v1/analytics', authMiddleware, requireVerifiedEmail(), analyticsRouter);
  app.use('/api/v1/notifications', authMiddleware, requireVerifiedEmail(), notificationsRouter);
  app.use('/api/v1/languagebee', authMiddleware, languageBeeRouter);

  // Dev-only utilities
  if (
    process.env.NODE_ENV === 'development' ||
    process.env.FIREBASE_USE_EMULATOR === 'true' ||
    process.env.ALLOW_DEV_BYPASS === 'true'
  ) {
    app.use('/api/v1/dev', authMiddleware, devRouter);
  }

  // ── 404 handler ──
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found',
      message: 'The requested resource does not exist',
      path: req.path,
    });
  });
}

