# SQL Architecture

This directory contains all SQL files for the PequeMente database (MariaDB).

## Directory Structure

```
infra/sql/
├── init/           # Docker init scripts (run on first container startup)
│   ├── 000_init.sql                # Create DB + schema_migrations ledger
│   ├── 001_schema.sql              # Base schema (tables, indexes)
│   ├── 002_seed_data.sql           # Local-only seed data (no emoji literals)
│   └── 003_languagebee_phase2.sql  # LanguageBee tables
│
└── migrations/     # Post-deployment migrations (run manually)
    ├── detect-db-root-password.ps1
    ├── load-env-and-show-tables.ps1
    ├── apply-migrations.ps1
    └── 20260211_add_parent_security_questions.sql
```

## Local Development (Docker)

### Strict env requirements (recommended)

`docker-compose.yml` is configured to **fail fast** if these aren't set (prevents accidental DB init with unexpected defaults):

- `DB_ROOT_PASSWORD`
- `DB_PASSWORD`

They live in `.env.local-docker` for local dev.

### Fresh DB (re-run init scripts)

```powershell
docker compose --profile emulators down -v
docker compose --profile emulators up -d --build
```

### Verify DB credentials + list tables

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\detect-db-root-password.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\load-env-and-show-tables.ps1
```

### Apply migrations

```powershell
# Uses DB_ROOT_PASSWORD from .env.local-docker
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\apply-migrations.ps1
```

## Troubleshooting

### Root password mismatch (Access denied)

MariaDB sets the root password **only on first initialization** (empty data dir). If the DB volume was created with a different password, reset it:

```powershell
docker compose --profile emulators down -v
docker compose --profile emulators up -d mariadb
```

## Adminer (optional DB UI)

Adminer is available under the `tools` compose profile and is meant for **local development only**.

### Start Adminer

```powershell
docker compose --profile tools up -d adminer
```

Open:
- http://localhost:8081

### Login (recommended: non-root)

Use the app user (this avoids root login spam in MariaDB logs):

- **System**: MySQL
- **Server**: `mariadb`
- **Username**: `pequemente_user` (or `$DB_USER`)
- **Password**: value of `DB_PASSWORD` in `.env.local-docker`
- **Database**: `pequemente` (or `$DB_NAME`)

> Root access is only needed for migrations/admin tasks. The app should always use the non-root user.
