/**
 * Database Configuration - Sequelize + MariaDB
 */

import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const dbName = process.env.DB_NAME || 'pequemente';
const dbUser = process.env.DB_USER || 'pequemente_user';
const dbPassword = process.env.DB_PASSWORD || 'pequemente_pass_2026';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);

export const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'mariadb',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  // Increase connect timeout to tolerate busy container startups or slow IO
  dialectOptions: {
    // mariadb connector expects milliseconds
    connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT_MS || 10000)
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true, // Use snake_case for column names
    freezeTableName: true
  },
  timezone: '+00:00' // UTC
});

/**
 * Test database connection
 */
export async function testConnection(): Promise<boolean> {
  // Simple connect check (no retries) - preserved for direct programmatic checks
  await sequelize.authenticate();
  console.log('✅ Database connection has been established successfully.');
  return true;
}

/**
 * Wait for the database to become available with retries + exponential backoff.
 * Useful for containerized startup where DB may be initializing.
 *
 * Defaults: 10 attempts, baseDelay=2000ms (2s), multiplier=1.5
 */
export async function waitForDatabase(options?: { attempts?: number; baseDelayMs?: number; multiplier?: number; timeoutMs?: number }): Promise<void> {
  const attempts = options?.attempts ?? Number(process.env.DB_CONNECT_ATTEMPTS) ?? 10;
  const baseDelayMs = options?.baseDelayMs ?? Number(process.env.DB_CONNECT_BASE_DELAY_MS) ?? 2000;
  const multiplier = options?.multiplier ?? Number(process.env.DB_CONNECT_MULTIPLIER) ?? 1.5;
  const timeoutMs = options?.timeoutMs ?? Number(process.env.DB_CONNECT_TIMEOUT_MS) ?? 30000;

  let attempt = 0;
  let delay = baseDelayMs;

  while (attempt < attempts) {
    attempt += 1;
    try {
      // set a per-attempt timeout so we don't wait forever on a single attempt
      const timer = new Promise((_, reject) => setTimeout(() => reject(new Error('connect attempt timeout')), Math.min(delay, timeoutMs)));
      await Promise.race([sequelize.authenticate(), timer]);
      console.log(`✅ Database is ready (after ${attempt} attempt${attempt > 1 ? 's' : ''}).`);
      return;
    } catch (err) {
      console.warn(`⚠️ Database connect attempt ${attempt} failed: ${(err as Error).message}`);
      if (attempt >= attempts) {
        console.error('❌ Exhausted database connection attempts. Giving up.');
        throw err;
      }
      // exponential backoff with jitter
      const jitter = Math.floor(Math.random() * 300);
      const waitMs = Math.floor(delay + jitter);
      console.log(`⏳ Waiting ${waitMs}ms before next attempt...`);
      await new Promise((res) => setTimeout(res, waitMs));
      delay = Math.min(delay * multiplier, timeoutMs);
    }
  }
}

export default sequelize;
