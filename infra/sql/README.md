# SQL Architecture

This directory contains all SQL files for the PequeMente database (MariaDB).

## Directory Structure

```
infra/sql/
├── init/           # Docker init scripts (run on first container startup)
│   ├── 001_schema.sql              # Base schema (tables, indexes)
│   ├── 002_seed_data.sql           # Test/demo data
│   └── 003_languagebee_phase2.sql  # LanguageBee tables
│
└── migrations/     # Post-deployment migrations (run manually via app)
    ├── 20260207_add_normalized_fields_to_users.sql
    ├── 20260207_add_role_scoped_indexes.sql
    └── 20260207_make_firebase_uid_nullable.sql
```

## File Conventions

### Init Scripts (`init/`)

- **Purpose**: Create initial database schema and seed data
- **When they run**: Automatically by MariaDB Docker entrypoint on **first startup only** (when data directory is empty)
- **Naming**: `###_descriptive_name.sql` (3-digit prefix for ordering)
- **Requirements**:
  - Must be idempotent (`CREATE TABLE IF NOT EXISTS`, `INSERT IGNORE`, etc.)
  - Must not depend on existing data
  - Keep them immutable after initial deployment

### Migrations (`migrations/`)

- **Purpose**: Schema changes after initial deployment
- **When they run**: Manually via application migration runner or direct SQL execution
- **Naming**: `YYYYMMDD_descriptive_name.sql` (date prefix)
- **Requirements**:
  - Must be idempotent (safe to run multiple times)
  - Must include rollback strategy in comments
  - Test on staging before production

## Docker Compose Integration

The `docker-compose.yml` mounts `infra/sql/init/` into the MariaDB container:

```yaml
mariadb:
  volumes:
    - ./infra/sql/init:/docker-entrypoint-initdb.d:ro
```

This ensures the init scripts run automatically on first container startup.

## Workflow

### Local Development (Docker)

1. **Fresh DB**:
   ```powershell
   docker compose down -v
   docker compose up -d
   ```
   → Runs all `init/*.sql` files automatically

2. **Apply migrations** (if needed):
   ```powershell
   docker exec pequemente-db sh -c "MYSQL_PWD=pequemente_root_2026 mariadb -uroot pequemente < /path/to/migration.sql"
   ```

### VPS Deployment (No Docker)

1. **Initial setup**:
   ```bash
   mariadb -uroot -p pequemente < infra/sql/init/001_schema.sql
   mariadb -uroot -p pequemente < infra/sql/init/002_seed_data.sql
   mariadb -uroot -p pequemente < infra/sql/init/003_languagebee_phase2.sql
   ```

2. **Apply migrations**:
   ```bash
   mariadb -uroot -p pequemente < infra/sql/migrations/20260207_*.sql
   ```

## Best Practices

1. ✅ **Always use `IF NOT EXISTS`** for CREATE statements in init scripts
2. ✅ **Test locally** with `docker compose down -v` before committing
3. ✅ **Document breaking changes** in migration file headers
4. ✅ **Keep init scripts immutable** - use migrations for changes
5. ❌ **Never delete old migrations** - they're part of the database history

## Troubleshooting

### Init scripts not running

- Init scripts only run on **first container startup**
- If DB volume exists, scripts are skipped
- Force re-init: `docker compose down -v && docker compose up -d`

### Tables not created

1. Check logs: `docker logs pequemente-db | grep "docker-entrypoint-initdb.d"`
2. Verify mount: `docker exec pequemente-db ls -la /docker-entrypoint-initdb.d`
3. Check SQL syntax: Look for errors in container logs

### Schema out of sync

- Run migrations manually
- Or rebuild: `docker compose down -v && docker compose up -d`

