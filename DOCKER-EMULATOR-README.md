# Local Docker Compose & Firebase Emulator — Quick Runbook

Purpose: A concise, authoritative reference for running the full local stack (MariaDB + backend + Firebase Emulator) with Docker Compose on Windows (PowerShell). Includes commands for starting the emulator profile, checking service status, logs, health, seeding, and troubleshooting.

Quick plan
- Start/stop the stack (with emulator profile)
- Start single services (firebase, backend, mariadb)
- Inspect running services, logs, and health
- Seed DB and export/import emulator data
- Troubleshooting notes ("unknown flag: --profile", ports, etc.)

Checklist
- [ ] Docker Desktop installed and running
- [ ] Project checked out at repository root
- [ ] `.env.production` present or environment vars set
- [ ] Ports 3001, 3306, 4000, 8080, 9099, 9199, 8085 are available

---

## 1. Prerequisites
- Docker Desktop (Windows) with Compose plugin (v2+). Confirm from PowerShell:

```powershell
docker --version
docker compose version
```

- Working directory: repository root (where `docker-compose.yml` lives)

---

## 2. Start the full local stack (preferred)
This starts all defined services including the Firebase emulator (profile `emulators`). Use one of the two equivalent approaches.

A) Global flag (recommended):

```powershell
# Use global option for compose (preferred)
docker compose --profile emulators up -d
```

B) Environment variable (works around shell/CLI quirks):

```powershell
$env:COMPOSE_PROFILES = 'emulators'
docker compose up -d
# unset if you want to clear it afterwards
Remove-Item Env:COMPOSE_PROFILES
```

C) Start only the `firebase` service quickly (if you only need emulator):

```powershell
docker compose up -d firebase
# or start firebase + backend + db
docker compose up -d firebase backend mariadb
```

Notes:
- The `firebase` service is configured in `docker-compose.yml` with `profiles: [emulators]` and runs `firebase emulators:start` inside the container.
- If you see `unknown flag: --profile`, prefer approach B (COMPOSE_PROFILES) or use the global placement as in A.

---

## 3. Stop / Tear down

```powershell
# Stop services started by compose in this folder
docker compose down

# Stop only specific services
docker compose stop firebase
```

---

## 4. Status & Health

- Show running services (compose aware):

```powershell
docker compose ps
```

- Show container health columns and ports:

```powershell
docker ps --format "table {{.Names}}	{{.Status}}	{{.Ports}}"
```

- Check container health details:

```powershell
docker inspect --format='{{json .State}}' pequemente-firebase | ConvertFrom-Json
```

---

## 5. Logs

- Follow combined logs for Compose:

```powershell
# All services
docker compose logs -f

# Specific service
docker compose logs -f firebase
docker compose logs -f backend
docker compose logs -f mariadb
```

- For low-level Docker logs:

```powershell
docker logs -f pequemente-firebase
```

---

## 6. Firebase Emulator UI & endpoints
- Emulator UI: http://127.0.0.1:4000/
- Auth: http://127.0.0.1:9099 (Emulator auth)
- Firestore: http://127.0.0.1:8080
- Storage UI: http://127.0.0.1:4000/storage
- Pub/Sub emulator: 8085 (no UI)

Note: The `firebase` container maps these ports in `docker-compose.yml`.

---

## 7. Seeding backend and emulator data
- Seed the backend (example test user seed exists in repo):

```powershell
# Run inside the backend container
docker compose exec backend sh -c "npm run seed:test-user"
```

- Manually export emulator data (inside the firebase container):

```powershell
# Export emulator state to the mounted folder (.emulator-data)
docker compose exec firebase sh -c "firebase emulators:export /workspace/.emulator-data"
```

- The `firebase` service command uses `--import=/workspace/.emulator-data --export-on-exit` so exported data will be reused on subsequent runs if present in `./firebase/.emulator-data`.

---

## 8. Exec into containers (run commands interactively)

```powershell
# Backend shell
docker compose exec backend sh

# Firebase container shell (if you need to run firebase CLI inside container)
docker compose exec firebase sh

# MariaDB client (example)
docker compose exec mariadb sh -c "mysql -u$MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE"
```

---

## 9. Useful troubleshooting steps

- "unknown flag: --profile" → try `docker compose --profile emulators up -d` (put flag before `up`) or use COMPOSE_PROFILES env var.
- Verify which binary is used:

```powershell
Get-Command docker
Get-Command docker-compose
where.exe docker
where.exe docker-compose
```

- If ports are in use, identify and free them:

```powershell
netstat -ano | findstr ":4000"  # example for port 4000
```

- If backend cannot reach emulator, confirm env vars in `docker-compose.yml` for `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`, etc. They default to container hostnames (e.g., `firebase:8080`). When you run the frontend on host, ensure frontend config uses `localhost` addresses for emulator endpoints.

---

## 10. Quick reference commands (PowerShell)

```powershell
# Start stack (recommended)
docker compose --profile emulators up -d

# Alternative: env-var approach
$env:COMPOSE_PROFILES='emulators'; docker compose up -d; Remove-Item Env:COMPOSE_PROFILES

# Start only firebase
docker compose up -d firebase

# Show running containers
docker compose ps

docker ps --format "table {{.Names}}	{{.Status}}	{{.Ports}}"

# Follow firebase logs
docker compose logs -f firebase

# Exec into backend
docker compose exec backend sh

# Seed backend test user
docker compose exec backend sh -c "npm run seed:test-user"

# Export emulator data explicitly
docker compose exec firebase sh -c "firebase emulators:export /workspace/.emulator-data"

# Stop and remove
docker compose down
```

---

## 11. Notes for CI / reproducible local dev
- You can add a small wrapper script (PowerShell) that sets `COMPOSE_PROFILES` and runs compose up so team members do not need to remember flags.
- Keep `./firebase/.emulator-data` in `.gitignore` but include an example seed in `./firebase/seed` if you want reproducible local state.

---

## 12. Contact / Next steps
If you'd like, I can:
- Add a PowerShell wrapper script `scripts/start-local.ps1` that tries the global flag and falls back to the env var approach automatically.
- Add a `scripts/seed-local.ps1` to run backend seeds and export emulator data.

---

End of runbook. Use this file as the canonical guide for starting and troubleshooting the local Docker + Firebase emulator stack.
