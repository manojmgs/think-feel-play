/**
 * PequeMente Backend - Express.js Application
 *
 * Refactored: middleware extracted into focused modules (Phase 2).
 * DI container bootstrapped before route registration (Phase 3).
 *
 * This file is now ~60 lines (was 280). Each concern lives in its own file:
 *   middleware/cors.ts        — CORS config
 *   middleware/rateLimiter.ts — rate limiting
 *   middleware/requestLogger.ts — morgan
 *   routes/registry.ts       — all route mounting
 *   server.ts                — DB connect + listen
 *   bootstrap.ts             — DI wiring
 */

import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';

dotenv.config();

// Extracted middleware (Phase 2)
import { configureCors } from './middleware/cors';
import { configureRateLimiter } from './middleware/rateLimiter';
import { configureLogger } from './middleware/requestLogger';
import { registerRoutes } from './routes/registry';
import { errorHandler } from './middleware/errorHandler';
import { tenantMiddleware } from './middleware/tenantMiddleware';

// DI bootstrap (Phase 3)
import { bootstrap } from './bootstrap';

// Database (for health check)
import { sequelize } from './config/database';

// ── Create app ──
const app = express();
export { app };

// Wire DI container
bootstrap();

// Test-only auth helper
if (process.env.NODE_ENV === 'test') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.slice(7);
      if (token === 'test-token') {
        const testDbIdUnknown = (globalThis as unknown as { __TEST_DB_USER_ID__?: unknown }).__TEST_DB_USER_ID__;
        const testDbId = typeof testDbIdUnknown === 'number' ? testDbIdUnknown : null;
        (req as unknown as { user?: { uid: string; email?: string | null; emailVerified?: boolean; id?: number } }).user = {
          uid: 'test-firebase-uid',
          email: 'linktest@example.com',
          emailVerified: true,
          id: testDbId ?? 1,
        };
      }
    }
    next();
  });
}

// ── Middleware chain (Chain of Responsibility) ──
configureCors(app);
app.use(helmet());
configureRateLimiter(app);

// Stripe webhook requires raw body — must be registered BEFORE express.json()
app.use(
  '/api/v1/billing/webhook',
  express.raw({ type: 'application/json' }),
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
configureLogger(app);

// Tenant context (single-tenant mode by default — no header needed)
app.use(tenantMiddleware());

// ── Health check (no auth) ──
app.get('/health', async (_req: Request, res: Response) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'healthy', timestamp: new Date().toISOString(), database: 'connected', version: '1.0.0' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', timestamp: new Date().toISOString(), database: 'disconnected', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// ── Routes ──
registerRoutes(app);

// ── Error handler ──
app.use(errorHandler);

// ── Start server (not in test mode) ──
import { startServer } from './server';

if (process.env.NODE_ENV !== 'test') {
  void startServer(app);
}
