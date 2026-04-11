/**
 * CORS Configuration — extracted from app.ts (Phase 2, Step 2.3)
 * Chain of Responsibility pattern — one link in the middleware chain.
 */

import cors from 'cors';
import type { Express } from 'express';

export function configureCors(app: Express): void {
  const allowedOrigins = process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:8080',
    'http://localhost:3000',
    'http://localhost:8081',
    'https://pequemente.netlify.app',
  ];

  console.log('[CORS] Allowed origins:', allowedOrigins);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'), false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-API-Version',
        'x-api-version',
        'x-dev-email',
        'x-dev-uid',
        'x-dev-role',
      ],
      optionsSuccessStatus: 204,
    }),
  );

  app.options('*', cors());
}

