# PequeMente — Modular Monorepo Architecture

This document describes the proposed monorepo layout and the migration/DB initialization conventions for a clean, maintainable deployment (VPS without Docker) and local developer workflow.

Goals
- Move to a modular monorepo structure (long-term maintainability).
- Keep code modular, well-named, and testable.
- Provide deterministic DB initialization and ordered migrations (utf8mb4-safe).
- Provide clear local dev and VPS deployment instructions (systemd + nginx examples).

Recommended repository layout

- /apps
  - /web           # Frontend application (Next/Vite/CRA) — production build artifacts go here
  - /api           # Backend REST/GraphQL API (Node/TS)
  - /worker        # Background worker (queues, cron tasks)

- /packages
  - /shared        # Shared TypeScript code (models, utils)
  - /config        # Centralized config types and environment helpers

- /infra
  - /nginx         # nginx site configs, TLS, reverse-proxy examples
  - /systemd       # systemd unit file templates for VPS
  - /sql
    - /init        # Files executed on fresh DB init (alphabetical order)
      - 000_init.sql    # creates database and sets session charset
      - 001_schema.sql  # baseline schema (safe to re-run)
      - 003_* etc.
    - /migrations  # Ordered migrations applied by runner (timestamp- or seq-prefixed)
      - 20260207_...sql
      - ...
    - README.md     # Migration conventions and runner notes
  - /scripts       # infra helper scripts (e.g. run-migrations.js)

- /db
  - /migrations    # historical migration files (optional; prefer infra/sql/migrations)

Principles and conventions
- Only `apps/*` may depend on `packages/*` (no cross-dependencies between apps).
- Naming: use hyphenated-lowercase for folders and files; migration files MUST be prefixed with a sortable token: `YYYYMMDDHHmmss-brief.sql` or `NNN-brief.sql`.
- SQL charset: All SQL must use `utf8mb4` at database, table, and column level. No emoji literals in SQL defaults—seed emoji should come from application-level seeds.
- Migrations must be idempotent where possible and must not rely on non-deterministic state.
- Migrations runner records an applied migration ledger in `schema_migrations(filename, applied_at)`.

DB initialization & migration workflow (recommended)
1. `infra/sql/init/000_init.sql` is run first during a fresh DB setup — it creates the database with UTF8MB4 and sets the session charset.
2. `infra/sql/init/001_schema.sql` contains the baseline table DDL. It's safe to re-run; prefer small migrations for incremental changes.
3. Migrations in `infra/sql/migrations/` are applied in lexicographic order by the migration runner (`infra/scripts/run-migrations.js`).
4. Runner records applied files in `schema_migrations` and skips already-applied migrations.

Local development (no Docker)
Prereqs: Node 18+, MariaDB 10.5+, pnpm or npm

Quick start (copy `.env.example` to `.env` for each app and edit):

1. Start MariaDB locally (system-specific; e.g. `sudo service mariadb start`).
2. Initialize DB (one-time):

```powershell
mysql -u root -p < infra/sql/init/000_init.sql
mysql -u root -p pequemente < infra/sql/init/001_schema.sql
```

3. (Optional) Run migrations with the runner:

```powershell
node infra/scripts/run-migrations.js --url "mysql://root:pass@localhost:3306/pequemente"
```

4. Install dependencies and run apps:

```powershell
pnpm install
# Run API
cd apps/api
pnpm dev
# Run web
cd ../web
pnpm dev
# Run worker
cd ../worker
pnpm dev
```

VPS Deployment hints (systemd + nginx)
- Build production artifacts (`pnpm build` for apps) and place them under `/srv/pequemente/<app>`.
- Place env files in `/etc/pequemente/<app>.env` and reference them in systemd unit files.
- Example systemd units are under `infra/systemd/` (see templates). Use `Restart=always` and `RestartSec=5`.
- Use nginx as reverse proxy for the API and to serve the frontend (or serve static build via a CDN).

Migration safety and rollback
- Always take a DB dump before running migrations:

```powershell
mysqldump --single-transaction --routines --events --databases pequemente > backups/pequemente-pre-migrate-$(Get-Date -Format yyyyMMddHHmmss).sql
```

- If migrations can’t be reverted automatically, provide explicit rollback SQL files under `infra/sql/migrations/rollback/`.

Next steps
- Add `infra/scripts/run-migrations.js` (included in this patch) and adapt to your connection config.
- Ensure all seed SQLs remove emoji defaults or convert to application-level seeds.
- Optionally adopt a migration library (knex/migrate, Flyway) for production maturity.

References
- See `infra/sql/init/001_schema.sql` and `infra/sql/migrations/` for current SQL sources.

