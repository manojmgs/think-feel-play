/**
 * Request Logger — extracted from app.ts (Phase 2, Step 2.3)
 */

import morgan from 'morgan';
import type { Express } from 'express';

export function configureLogger(app: Express): void {
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
  }
}

