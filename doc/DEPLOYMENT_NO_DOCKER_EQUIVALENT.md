# Docker Compose Verification (current) + No‑Docker VPS Equivalent

This repo currently includes `docker-compose.yml`, but your target deployment is **VPS without Docker**. This document:

1. Verifies the current compose file (what it does, what’s missing).
2. Highlights issues/risks.
3. Provides a **world-standard VPS deployment equivalent** using **systemd + nginx** (no Docker).

> Status note: `docker-compose.yml` is still useful for **local development**, even if production runs without Docker.

---

## 1) What `docker-compose.yml` currently defines

Services:

- **`mariadb`** (MariaDB 10.11)
  - Exposes `127.0.0.1:3306:3306`
  - Uses a named volume `mariadb_data` for persistence
  - Seeds DB using `./infra/sql/init` mounted into `/docker-entrypoint-initdb.d`

- **`backend`** (Express API)
  - Runs from monorepo path `apps/api` (mounted into `/app`)
  - Exposes `3001:3001`
  - Uses `.env.local-docker` (safe local-only env)
  - Connects to DB via `DB_HOST=mariadb`
  - Uses Firebase emulators in local docker

- **`adminer`** (optional)
  - Exposes `8081:8080`

- **`firebase`** (Firebase Emulator Suite)
  - Exposes UI and emulators ports (`4000`, `8181`, `9099`, `9199`, `8085`)
  - Loads emulator config/rules from `./infra/firebase` (mounted to `/workspace`)

Networks/volumes:

- `pequemente-network` bridge network
- `mariadb_data` persistent volume

---

## 2) Compose file correctness (YAML/Semantics)

### ✅ Compose syntax
The file is structurally valid YAML for Docker Compose.

### ⚠️ Likely issues / mismatches (important)

#### A) Missing `version:` key
Modern Compose doesn’t require `version`, so this is **not a blocker**.

#### B) `services.backend.build.context` points to `./backend`
In your Option B monorepo refactor you moved backend code to **`apps/api`**.

- If `./backend` is deleted or stale, the compose config becomes incorrect.
- If you want compose for local dev, you should update it to use `./apps/api`.

#### C) Production file uses emulators by default
`backend` includes:

- `FIREBASE_USE_EMULATOR: 'true'`
- `FIRESTORE_EMULATOR_HOST: firebase:8181`
- `FIREBASE_AUTH_EMULATOR_HOST: firebase:9099`

This is good for local dev, but **not** for real production. For production you typically set:

- `FIREBASE_USE_EMULATOR=false`
- `GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json` (or workload identity equivalent)

#### D) Exposing MariaDB `3306` publicly
`ports: "3306:3306"` exposes the DB to the host network.

For VPS production, best practice is:

- **Do not expose DB publicly**. Bind to localhost or restrict firewall.
- In Docker, you’d typically remove `ports` entirely and only use internal networking.

#### E) Backend volume mounts are `:ro`
For production containers, you usually **don’t** mount source code. You run the built artifact.

Mounting `./backend/src:/app/src:ro` is dev-friendly, but production-unusual.

---

## 3) Recommended restructure for your target (VPS without Docker)

Your stated goal: **deploy all services separately on a VPS, no Docker**.

That means:

- MariaDB installed as a system service
- API as a systemd service
- Worker as a systemd service (if exists)
- Web served via nginx (static build) or Node server (if SSR)
- nginx for TLS + reverse proxy

Below is a clean, standard approach.

---

## 4) No‑Docker VPS equivalent (systemd + nginx)

### 4.1 MariaDB (system package)
Install MariaDB and create DB/user:

- DB: `pequemente`
- User: `pequemente_user`
- Password: strong secret

Harden:

- bind to `127.0.0.1`
- firewall blocks 3306 from the internet

---

### 4.2 API service (systemd)
Assumptions:

- API lives at: `/opt/pequemente/apps/api`
- Built output: `dist/`
- Entry: `dist/server.js` (or similar)

Create env file:

- `/etc/pequemente/api.env`

Example `api.env` keys:

- `NODE_ENV=production`
- `PORT=3001`
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_NAME=pequemente`
- `DB_USER=pequeno
