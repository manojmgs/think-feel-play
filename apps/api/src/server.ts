/**
 * Server startup — extracted from app.ts (Phase 2, Step 2.3)
 */

import { sequelize, testConnection, waitForDatabase } from './config/database';
import type { Express } from 'express';

const PORT = process.env.PORT || 3001;

/**
 * Start the Express server. Receives the app instance to avoid circular imports.
 */
export async function startServer(app: Express): Promise<void> {
  try {
    // Wait for DB with retries (helps when DB container is still initializing)
    await waitForDatabase();
    // final check
    await testConnection();
    console.log('✅ Database connection established');

    if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
      await sequelize.sync({ alter: false });
      console.log('✅ Database models synchronized');
    }

    app.listen(PORT, () => {
        console.log(`
============================================================
  PequeMente API Server

  Port: ${PORT}
  Environment: ${process.env.NODE_ENV || 'development'}
  Database: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '3306'}

  Health: http://localhost:${PORT}/health
  API:    http://localhost:${PORT}/api/v1
============================================================
        `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}
