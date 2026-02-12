Migration conventions

- Naming: prefix files with an increasing, sortable token. Use either timestamp: `YYYYMMDDHHmmss-description.sql` or sequence numbers `NNN-description.sql`.
- Order: migrations run in lexicographic filename order.
- Each migration should be idempotent when possible (use `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` patterns where supported).
- All DDL must specify `CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci` at the table-level for new tables.
- Do NOT include emoji literals as column DEFAULT values in SQL files. If emoji seeds are necessary, run them from application-level seed scripts (Node) with a DB connection that uses `utf8mb4`.
- Record applied migrations: runner must insert the filename into `schema_migrations` after successful application. The table is created by `infra/sql/init/000_init.sql`.
- Rollbacks: if you need to support rollbacks, add a corresponding `rollback/` file or include `DOWN` SQL at the end of the migration and have the runner support it explicitly.

Runner behavior
- The runner executes files in order and skips entries already present in `schema_migrations`.
- If a migration fails, stop and do not apply later migrations.
- The runner should use a connection configured with `charset: 'utf8mb4'` and run `SET NAMES utf8mb4`.

Best practices
- Keep migration files small and focused.
- Prefer adding a `CHECK` or data normalization migration after adding columns.
- Test migrations on a local copy of production DB when possible.

