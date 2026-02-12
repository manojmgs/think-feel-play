# Local Docker Compose & Firebase Emulator — Quick Runbook

Purpose: A concise, authoritative reference for running the full local stack (MariaDB + backend + Firebase Emulator) with Docker Compose on Windows (PowerShell). This file includes exact PowerShell commands for common developer workflows: start/stop the stack, rebuild/restart backend after code changes, inspect logs, seed data, and troubleshoot common problems.

High-level plan
- Start/stop the stack (with emulator profile)
- Rebuild and restart backend when source code changes
- Start single services (firebase, backend, mariadb)
- Inspect running services, logs, and health
- Seed DB and export/import emulator data
- Troubleshooting notes and dev-mode tips

Checklist (before you start)
- [ ] Docker Desktop (Compose v2+) installed and running
- [ ] Repo checked out at repository root (where `docker-compose.yml` lives)
- [ ] `.env.production` present or required env vars set in your environment
- [ ] Ports available: 3001, 3306, 4000, 9099, 9199, 8085

---

## 1. Prerequisites

From PowerShell verify your docker tooling:

```powershell
docker --version
docker compose version
```

Working directory: repository root (the directory that contains `docker-compose.yml`).

---

## 2. Quick notes about code changes and Docker

Important: the backend service in `docker-compose.yml` builds an image from `./backend` but also mounts `./backend/src:/app/src:ro` (read-only). Because of that:

- If you change code locally and the running container is based on an older **built image**, the container will not pick up the changes until you rebuild the backend image and restart the container. This is why you may see a 404 for a route that exists in your local repo.
- Two ways to reflect local changes quickly:
  1. Rebuild the backend image and restart the backend container (recommended if you keep the `:ro` mount). See commands in section 3.
  2. For active development, temporarily change the compose mount to writable (`:rw`) or remove the read-only mount so the container uses the host files directly (this has trade-offs — see section 10).

---

## 3. Start / Rebuild / Restart (PowerShell commands)

A) Start full stack (emulator profile) — recommended for a full local environment:

```powershell
# Start everything in detached mode (includes firebase emulator profile)
docker compose --profile emulators up -d
```

Alternative if your Docker CLI doesn't accept `--profile` (PowerShell environment fallback):

```powershell
$env:COMPOSE_PROFILES='emulators'; docker compose up -d; Remove-Item Env:COMPOSE_PROFILES
```

B) Rebuild backend image and restart backend only (use this after changing backend code and *when mounts are read-only*) — fast path:

```powershell
# From repo root
docker compose build backend
docker compose up -d backend
```

C) Rebuild backend and (re)start the full stack including emulators:

```powershell
# rebuild backend image and bring up emulators and all services
docker compose --profile emulators up -d --build
```

D) If emulators are already running and you just want to update backend without stopping anything else:

```powershell
docker compose build backend
docker compose up -d backend
```

E) Stop / teardown

```powershell
# Stop and remove containers started by this compose file
docker compose down

# Stop only specific services
docker compose stop backend
```

---

## 4. Status & Health

```powershell
# Show running compose services
docker compose ps

# Show containers and ports (Docker level)
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Health details for a container
docker inspect --format='{{json .State}}' pequemente-firebase | ConvertFrom-Json

# Backend health check endpoint (should return JSON)
Invoke-RestMethod -Uri 'http://localhost:3001/health' -Method GET
```

If `/health` is 503 or cannot connect, tail backend logs (next section) for errors.

---

## 5. Logs (follow in realtime)

```powershell
# All compose services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f firebase
docker compose logs -f mariadb

# Low-level docker logs
docker logs -f pequemente-api
```

Look for errors during startup: missing env values, DB connection errors, or Firebase admin initialization warnings.

---

## 6. Firebase Emulator UI & endpoints

- Emulator UI: http://127.0.0.1:4000/
- Auth emulator: http://127.0.0.1:9099 (Auth emulator endpoints are accessible there)
- Firestore emulator: usually on 8080 or as configured in `docker-compose.yml`

If emulator ports are not reachable, check `docker compose ps` for port mapping and container health.

---

## 7. Seeding & Export/Import emulator data

```powershell
# Run a seed script inside backend container (example)
docker compose exec backend sh -c "npm run seed:test-user"

# Export emulator state from firebase container to mounted folder (./firebase/.emulator-data)
docker compose exec firebase sh -c "firebase emulators:export /workspace/.emulator-data"
```

Note: The `firebase` service is configured to `--import=/workspace/.emulator-data --export-on-exit`, so exported data will be reused automatically on subsequent runs if present.

---

## 8. Exec into containers (interactive)

```powershell
# Backend shell
docker compose exec backend sh

# Firebase shell
docker compose exec firebase sh

# MariaDB client example
docker compose exec mariadb sh -c "mysql -u$env:DB_USER -p$env:DB_PASSWORD $env:DB_NAME"
```

---

## 9. Quick HTTP checks (PowerShell)

```powershell
# Check parent check endpoint
Invoke-RestMethod -Uri 'http://localhost:3001/api/v1/parent/check?email=you@example.com' -Method GET

# Or use curl.exe for raw output
curl.exe "http://localhost:3001/api/v1/parent/check?email=you%40example.com"
```

If you get `404` for `/api/v1/parent/check` but the file exists in the repo, you most likely need to rebuild the backend image and restart the container per Section 3.

---

## 10. Troubleshooting tips & common gotchas

1. `404 for route that exists` after local code change
   - Cause: running container image is older; the compose file uses a read-only mount of `./backend/src:/app/src:ro`, so edits on host are not reflected inside container image. Solution: rebuild backend image and restart backend:

```powershell
docker compose build backend
docker compose up -d backend
```

2. `unknown flag: --profile` on older Docker CLI
   - Use the `COMPOSE_PROFILES` environment fallback:

```powershell
$env:COMPOSE_PROFILES='emulators'; docker compose up -d; Remove-Item Env:COMPOSE_PROFILES
```

3. Ports in use (e.g., 4000, 9099)
   - Check with netstat and kill offending process, or change ports in `docker-compose.yml` temporarily.

4. Firebase Admin initialization errors
   - Ensure `FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS` is set for production-like runs, or enable emulator mode in env (`FIREBASE_USE_EMULATOR=true`) for local testing.

5. Account enumeration risk
   - When exposing `exists:true` from an existence-check endpoint, be mindful of rate limiting and throttling. Add rate limiting to `/parent/check` if you haven't already.

---

## 11. Dev-mode: faster iteration options (use with care)

If you want code changes in `backend/src` to apply instantly without rebuilds, temporarily modify `docker-compose.yml` to mount the backend directory as writable and run the server in watch mode (nodemon). Example suggestions:

- Change the backend volume mount from `:ro` to no mode (or `:rw`) during development.
- Start the backend container running `npm run dev:backend` (a script that runs `nodemon` or `ts-node`), not the production `node build` entrypoint.

Caveat: writable mounts and host-based process inside containers may alter the production parity; only use these changes in a local-only developer branch.

Example compose snippet for local dev (illustrative):

```yaml
# backend service overrides (dev use only)
volumes:
  - ./backend/src:/app/src:rw
command: sh -c "npm run dev:backend"
```

I can prepare a safe `docker-compose.override.yml` snippet for your team if you want this flow.

---

## 12. Wrapper scripts (recommended)

Create a small PowerShell helper `scripts/start-local.ps1` that sets `COMPOSE_PROFILES` when needed and runs compose. Example:

```powershell
# scripts/start-local.ps1
param([switch]$withEmulators)
if ($withEmulators) {
  $env:COMPOSE_PROFILES = 'emulators'
}
Write-Host "Starting compose... (emulators=$withEmulators)"
docker compose up -d --build
if ($withEmulators) { Remove-Item Env:COMPOSE_PROFILES }
```

This avoids remembering flags and works across team shells.

---

## 13. Quick checklist (run this after making backend code changes)
- [ ] Rebuild backend: `docker compose build backend`
- [ ] Restart backend: `docker compose up -d backend`
- [ ] Tail backend logs: `docker compose logs -f backend`
- [ ] Test the endpoint: `Invoke-RestMethod -Uri 'http://localhost:3001/api/v1/parent/check?email=you%40example.com'`

---

## 14. When in doubt — what to share when asking for help
- `docker compose ps` output
- `docker compose logs backend --since 5m` (or `-f` while reproducing)
- The exact `curl`/`Invoke-RestMethod` command and error (status code + body)
- Contents of `docker-compose.yml` lines for the `backend` and `firebase` services (if you changed them)

---

If you'd like, I can:
- Add the `scripts/start-local.ps1` helper and a `docker-compose.override.yml` dev-helper (safe, gated by a `dev` branch), or
- Prepare a short PR that updates `docker-compose.yml` to include an optional `dev` service config for easier local iteration.

Which one do you want me to add next? (I can implement the wrapper script and override compose file now.)

---

## Do I need to run any migrations after `docker compose ... up`?

### Fresh database (first time, or after `docker compose down -v`)

No.

On a fresh MariaDB volume, the Docker MariaDB entrypoint automatically runs our init scripts mounted at:

- `./infra/sql/init` → `/docker-entrypoint-initdb.d`

Those scripts create the schema.

### Existing database volume

Maybe.

MariaDB init scripts run **only once** (when the data directory is empty). If you already have a DB volume and you pulled new code that adds schema changes, you must apply migrations manually.

**How to reset locally (dev-only):**

```powershell
docker compose down -v
docker compose --profile emulators up -d --build
```

That forces a fresh init.

**Production/VPS rule:** never delete volumes; apply migrations instead.

> This repo is in transition to a SQL-first migration runner under `db/migrations/`.
> If `db/migrations/` exists, run its runner after deploy. If it doesn’t exist yet, your schema changes must be incorporated into `infra/sql/init/001_schema.sql` (fresh DB only) or added as a new migration file.
