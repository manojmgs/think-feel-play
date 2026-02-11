/**
 * PequeMente Backend - Express.js Application
 * Main entry point
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import profilesRouter from './routes/profiles';
import sessionsRouter from './routes/sessions';
import assignmentsRouter from './routes/assignments';
import analyticsRouter from './routes/analytics';
import usersRouter from './routes/users';
import questionsRouter from './routes/questions';
import notificationsRouter from './routes/notifications';
import devRouter from './routes/dev';
import languageBeeRouter from './routes/languagebee';
import parentRouter from './routes/parent';
import pendingRouter from './routes/pending';
import ftueRouter from './routes/ftue';
import parentPinRouter from './routes/parent-pin';

// Import middleware
import { authMiddleware, requireVerifiedEmail } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorHandler';

// Import database
import { sequelize, testConnection } from './config/database';

const app = express();
// Export app for tests (tests will set NODE_ENV='test')
export { app };
// Test-only auth helper: if running in test env, accept 'Bearer test-token' and populate req.user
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

const PORT = process.env.PORT || 3001;

// ============================================
// MIDDLEWARE
// ============================================

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGINS?.split(',') || [
  'http://localhost:8080',
  'http://localhost:3000',
  'http://localhost:8081', // Always allow 8081 for dev
  'https://pequemente.netlify.app'
]);
console.log('[CORS] Allowed origins:', allowedOrigins);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow non-browser requests
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-API-Version',
    'x-api-version',
    // Keep these for backwards compat; backend will ignore them but CORS must allow preflight.
    'x-dev-email',
    'x-dev-uid',
    'x-dev-role',
  ],
  optionsSuccessStatus: 204,
}));

// Ensure preflight requests are handled for all routes
app.options('*', cors());

// Debug middleware to log incoming Origin header
app.use((req, res, next) => {
  console.log('[CORS DEBUG] Incoming Origin:', req.headers.origin);
  next();
});

// Security headers
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// In dev, hot reload + FTUE can burst multiple calls (consent sync, ftue complete, profile hydrate)
// and trip the global limiter, breaking local QA. Keep limiter enforced in production.
if (process.env.NODE_ENV === 'production') {
  app.use('/api/', limiter);
}

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// ============================================
// HEALTH CHECK (no auth required)
// ============================================

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await sequelize.authenticate();
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      version: '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API version header
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-API-Version', '1.0.0');
  next();
});

// ============================================
// API ROUTES
// ============================================

// Public routes (no auth required)
app.use('/api/v1/public', usersRouter);
app.use('/api/v1/pending', pendingRouter);

// Parent routes:
// - public: /parent/check (enumeration-protected by rate limiter)
// - protected: /parent/consent, /parent/link-pending
app.use('/api/v1/parent', parentRouter);

// Protected routes (require Firebase auth)
app.use('/api/v1/users', authMiddleware, usersRouter);
app.use('/api/v1/ftue', authMiddleware, ftueRouter); // FTUE completion endpoint

// Parent PIN management
if (process.env.NODE_ENV === 'test') {
  // In tests, the test-only auth helper already injects req.user.
  // Avoid invoking Firebase token verification on the placeholder token.
  app.use('/api/v1/parent', parentPinRouter);
} else {
  app.use('/api/v1/parent', authMiddleware, parentPinRouter);
}

// Profiles should require verified email in production (parent/teacher operations).
// Emulator-only bypass: if FIREBASE_USE_EMULATOR=true we skip the verified-email gate.
app.use(
  '/api/v1/profiles',
  authMiddleware,
  process.env.FIREBASE_USE_EMULATOR === 'true' ? (req, _res, next) => next() : requireVerifiedEmail(),
  profilesRouter
);
app.use('/api/v1/sessions', authMiddleware, sessionsRouter);
// Protected routes that require a verified email for teacher/parent operations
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

// ============================================
// 404 HANDLER
// ============================================

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource does not exist',
    path: _req.path
  });
});

// ============================================
// ERROR HANDLER
// ============================================

app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

async function startServer() {
  try {
    // Test database connection
    await testConnection();
    console.log('✅ Database connection established');

    // Sync models (in development and test)
    // We rely on Sequelize sync (alter: false) to create missing tables in local/dev/test environments.
    if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
      await sequelize.sync({ alter: false }); // Don't alter in prod
      console.log('✅ Database models synchronized');
    }

    // Start listening
    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║   🚀 PequeMente API Server                           ║
║                                                      ║
║   Port: ${PORT}                                        ║
║   Environment: ${process.env.NODE_ENV || 'development'}                       ║
║   Database: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '3306'}                   ║
║                                                      ║
║   Health: http://localhost:${PORT}/health              ║
║   API:    http://localhost:${PORT}/api/v1              ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
      `);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start server only when not running tests to allow test harness to import app without starting listener
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

// No default export in strict mode.
