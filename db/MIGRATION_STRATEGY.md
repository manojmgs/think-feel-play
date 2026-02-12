# Database SQL Architecture & Clean Script Execution Plan (MariaDB)

This document defines a **single, predictable** way to bootstrap and evolve the database.

## Goals

- One canonical place for **bootstrap schema** (fresh DB)
- One canonical place for **migrations** (existing DB)
- Repeatable execution (idempotent and ordered)
- VPS-friendly (no Docker required)
- PowerShell-friendly (Windows) and bash-friendly (Linux)

---

## Canonical directories (recommended)

### 1) Bootstrap (fresh DB only)

**`backend/sql/init/`**

- Runs only when creating a brand-new database
- Must be **idempotent** and safe
- Must not assume data exists

Recommended files:
- `001_schema.sql` — baseline tables, foreign keys, indexes
- `002_seed_data.sql` — optional dev/demo seed (should be safe to skip)
- `003_languagebee_phase2.sql` — feature-specific tables

**Rules**
- `CREATE TABLE IF NOT EXISTS ...`
- Avoid irreversible changes here after production starts
- No destructive changes (DROP) in init scripts

### 2) Migrations (post-bootstrap)

**`db/migrations/`** (SQL-first)

- Runs on any existing DB to bring it forward
- Versioned by date prefix: `YYYYMMDD_description.sql`
- Must be **idempotent**

**Do NOT split migrations across multiple folders.** One folder is the source of truth.

> Note: you currently also have `infra/sql/migrations/` in some branches. For clean architecture, retire that and keep `db/migrations/` only.

---

## Clean execution model

### A) Fresh DB bootstrap

**When:** first install on VPS OR if you intentionally reset local dev DB.

Order:
1. Create empty DB/user
2. Run init scripts in numeric order
3. (Optional) Run migrations (should be no-ops if schema matches)

### B) Existing DB upgrade

**When:** deploying new version to VPS.

Order:
1. Back up DB
2. Run migrations in lexicographic order
3. Verify schema/app starts

---

## Idempotency rules (non-negotiable)

### For `ALTER TABLE`
Prefer:
- `ADD COLUMN IF NOT EXISTS ...`
- `ADD INDEX IF NOT EXISTS ...` (MariaDB supports `IF NOT EXISTS` for indexes in newer versions; if not, guard with `information_schema` check)

### For `CREATE TABLE`
Always:
- `CREATE TABLE IF NOT EXISTS ...`

### Seed data
Use one of:
- `INSERT IGNORE ...`
- `INSERT ... ON DUPLICATE KEY UPDATE ...`

### No implicit charset surprises
At the start of `001_schema.sql`, ensure session uses utf8mb4:

```sql
SET NAMES utf8mb4;
SET collation_connection = utf8mb4_unicode_ci;
```

And ensure tables declare:

```sql
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
```

---

## Recommended tooling

### 1) Migration runner (SQL-first)

You already have:
- `db/migrations/apply-migrations.ps1`

This is good for:
- Local (Windows)
- VPS (Windows Server)

**Add a bash runner** for Linux VPS:

- `db/migrations/apply-migrations.sh`

It should:
- execute migrations in order
- stop on first failure

### 2) Migration ledger (important)

Add a small table (SQL-first) so you never re-run applied migrations:

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL UNIQUE,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Then the runner should:
- check `schema_migrations` before executing a file
- insert row after success

This avoids accidental re-runs and makes production safer.

---

## Concrete plan for THIS repo

### Step 1 — Choose the single source of truth

✅ Keep:
- `backend/sql/init/*` for bootstrap
- `db/migrations/*` for migrations

🚫 Remove/stop using:
- `infra/sql/migrations/*` (move its contents into `db/migrations/`)

### Step 2 — Ensure init schema contains all required tables

Minimum security-critical tables:
- `users` includes parent PIN columns (or migrations create them)
- `parent_security_questions`
- `parent_pin_recovery_sessions`
- `parent_pin_recovery_proofs`
- `parent_consents`

### Step 3 — Standardize migration naming

Use:
- `YYYYMMDD_description.sql` for SQL-first

Keep Sequelize migrations only for legacy reference.

### Step 4 — Add ledger + update runners

- Update `apply-migrations.ps1` to use `schema_migrations`
- Add bash runner for Linux

### Step 5 — Deployment workflow

On VPS (no Docker):
1. Run bootstrap once (init scripts)
2. On every deploy: run migrations runner
3. App restarts

---

## Appendix: PowerShell usage examples

Apply migrations:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\db\migrations\apply-migrations.ps1 `
  -ContainerName pequemente-db `
  -Database pequemente `
  -RootPassword pequemente_root_2026
```

(For VPS without Docker, run via direct `mariadb.exe` client using `Get-Content` piping instead of `docker exec`.)
