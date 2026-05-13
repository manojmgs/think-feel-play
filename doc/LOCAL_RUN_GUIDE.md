# Local Run Guide (Monorepo: web + api)

This guide explains how to run **frontend (web)** and **backend (api)** locally.

Repo structure (current):

- `apps/web` — Vite + React SPA
- `apps/api` — Express + TypeScript + Sequelize + MariaDB
- `packages/shared` — shared types/schemas

> Production target is VPS **without Docker**, but Docker Compose is supported for local dev.

---

## 0) Prerequisites

- Node.js **>= 20**
- npm (bundled)

Optional (recommended):

- Docker Desktop (for local DB + Firebase emulators)

---

## 1) Install dependencies

From repo root:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm install
```

---

## 2) Option A (recommended): Run everything with Docker (DB + Firebase emulators + API)

This is the most reliable local setup.

### Start

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente

docker compose up --build
```

This starts:

- MariaDB (host: `127.0.0.1:3306`) seeded from `infra/sql/init`
- Firebase Emulator UI: http://localhost:4000 (config/rules from `infra/firebase`)
- API: http://localhost:3001

### Run the Web app

In a second terminal:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run dev:web
```

Vite will print the web URL (typically http://localhost:5173).

> In this repo, Vite is configured for http://localhost:8080.

### Stop

```powershell
docker compose down
```

More details: see `doc/LOCAL_DOCKER_DEV.md`.

---

## 3) Option B (no Docker): Run services directly on your machine

This matches how VPS runs (system services), but takes more setup.

### 3.1 Start MariaDB locally

Install MariaDB (Windows) and ensure it’s running.

Create DB + user:

- DB: `pequemente`
- User: `pequemente_user`
- Password: `pequemente_pass_dev` (example)

### 3.2 Start Firebase emulators locally

If you want emulators without Docker, use the root script:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run firebase:emulators
```

> This requires `firebase-tools` (the script uses the dependency already present in the repo).

### 3.3 Configure and start API

Create `apps/api/.env` (local only) with:

- `NODE_ENV=development`
- `PORT=3001`
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_NAME=pequemente`
- `DB_USER=pequemente_user`
- `DB_PASSWORD=pequemente_pass_dev`
- `FIREBASE_USE_EMULATOR=true`
- `FIRESTORE_EMULATOR_HOST=127.0.0.1:8181`
- `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`
- `STORAGE_EMULATOR_HOST=http://127.0.0.1:9199`
- `PUBSUB_EMULATOR_HOST=127.0.0.1:8085`

Then run:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run dev:api
```

### 3.4 Start Web

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run dev:web
```

Open the URL Vite prints in the terminal; it should be http://localhost:8080 here.

---

## 4) “Clean architecture” map (how to reason about the code)

### Deployable units

- **Web (SPA)**: `apps/web`
- **API (server)**: `apps/api`
- **Shared types**: `packages/shared`

### Rule of thumb boundaries

- `apps/web` should not contain server secrets and should only talk to `apps/api` via HTTP.
- `apps/api` is the only place that talks to MariaDB and Firebase Admin.
- `packages/shared` holds shared DTOs/types/schemas.

### Suggested (gradual) internal structure

`apps/api/src`:

- `routes/` — request handlers (HTTP)
- `services/` — business logic (no Express)
- `models/` — Sequelize models
- `middleware/` — auth + error handling
- `config/` — env parsing + DB + Firebase admin initialization

`apps/web/src`:

- `services/api/` — typed API client
- `components/` — UI components
- `contexts/` — app state
- `rules/` — pure client-side rule evaluation (no secrets)

---

## 5) Common problems

### DB port already in use
If you have local MySQL/MariaDB installed and you also use Docker DB, port `3306` will conflict.

Fix: stop local DB or change docker mapping to `127.0.0.1:3307:3306`.

### API complains about Firebase emulator hosts
- Docker mode uses `firebase:8181` etc (service name)
- No-docker mode uses `127.0.0.1:8181` etc

---

## 6) References

- Docker-only local dev: `doc/LOCAL_DOCKER_DEV.md`
- VPS no-docker overview: `doc/VPS_MODULAR_ARCHITECTURE_AND_DEPLOYMENT.md`
- VPS no-docker equivalence notes: `doc/DEPLOYMENT_NO_DOCKER_EQUIVALENT.md`
