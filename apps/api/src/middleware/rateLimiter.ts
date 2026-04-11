/**
 * Rate Limiter — extracted from app.ts (Phase 2, Step 2.3)
 */

import rateLimit from 'express-rate-limit';
import type { Express, RequestHandler } from 'express';

export function configureRateLimiter(app: Express): void {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Only enforce in production — dev hot-reload can trip the limiter
  if (process.env.NODE_ENV === 'production') {
    app.use('/api/', limiter as unknown as RequestHandler);
  }
}

