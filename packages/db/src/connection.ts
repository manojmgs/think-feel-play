/**
 * @pequemente/db — Database Connection Factory
 *
 * Moved from apps/api/src/config/database.ts.
 * Single source of truth for Sequelize + MariaDB connection.
 *
 * Both apps/api and apps/worker import from here.
 */

import { Sequelize } from 'sequelize';

export interface DbConnectionOptions {
  readonly name: string;
  readonly user: string;
  readonly password: string;
  readonly host: string;
  readonly port: number;
  readonly logging: boolean | ((sql: string) => void);
}

function getOptionsFromEnv(): DbConnectionOptions {
  return {
    name: process.env.DB_NAME || 'pequemente',
    user: process.env.DB_USER || 'pequemente_user',
    password: process.env.DB_PASSWORD || 'pequemente_pass_2026',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    logging: process.env.NODE_ENV === 'development',
  };
}

/**
 * Factory: create a Sequelize instance from options or environment.
 * Factory pattern (GoF) — callers may provide custom options for testing.
 */
export function createSequelizeInstance(opts?: Partial<DbConnectionOptions>): Sequelize {
  const resolved = { ...getOptionsFromEnv(), ...opts };

  return new Sequelize(resolved.name, resolved.user, resolved.password, {
    host: resolved.host,
    port: resolved.port,
    dialect: 'mariadb',
    logging: typeof resolved.logging === 'function'
      ? resolved.logging
      : resolved.logging ? console.log : false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: { timestamps: true, underscored: true, freezeTableName: true },
    timezone: '+00:00',
  });
}

/** Default singleton instance — used by apps/api at startup. */
export const sequelize = createSequelizeInstance();

/** Test the active connection. Throws on failure. */
export async function testConnection(): Promise<boolean> {
  await sequelize.authenticate();
  return true;
}

