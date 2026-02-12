#!/usr/bin/env node
/* Simple migration runner
   Usage:
     node infra/scripts/run-migrations.js --url "mysql://user:pass@host:3306/pequemente"

   Notes:
   - Requires `mysql2` package. Install: `pnpm add -w mysql2` or `npm install mysql2` in repo root.
*/

// This file is now moved to run-migrations.cjs for CommonJS compatibility with require().
// Please use infra/scripts/run-migrations.cjs instead.

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const argv = require('minimist')(process.argv.slice(2));
  const dbUrl = argv.url || process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('Missing --url or DATABASE_URL');
    process.exit(2);
  }

  const migrationsDir = path.resolve(__dirname, '..', 'sql', 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    console.error('Migrations directory not found:', migrationsDir);
    process.exit(1);
  }

  const conn = await mysql.createConnection({
    uri: dbUrl,
    multipleStatements: true,
    // ensure utf8mb4 usage by the client
    charset: 'utf8mb4'
  });

  try {
    console.log('Ensuring session charset is utf8mb4');
    await conn.query("SET NAMES utf8mb4");
    await conn.query("SET collation_connection = 'utf8mb4_unicode_ci'");

    // Ensure schema_migrations table exists (in case init wasn't run)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Read migrations
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

    for (const f of files) {
      const filepath = path.join(migrationsDir, f);
      const stat = fs.statSync(filepath);
      if (!stat.isFile()) continue;

      // Check if applied
      const [rows] = await conn.query('SELECT id FROM schema_migrations WHERE filename = ?', [f]);
      if (rows.length > 0) {
        console.log('Skipping already-applied migration:', f);
        continue;
      }

      console.log('Applying migration:', f);
      const sql = fs.readFileSync(filepath, 'utf8');
      try {
        await conn.beginTransaction();
        await conn.query(sql);
        await conn.query('INSERT INTO schema_migrations (filename) VALUES (?)', [f]);
        await conn.commit();
        console.log('Applied:', f);
      } catch (err) {
        await conn.rollback();
        console.error('Failed to apply migration:', f);
        console.error(err.message || err);
        process.exit(3);
      }
    }

    console.log('All migrations applied.');
  } finally {
    await conn.end();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
