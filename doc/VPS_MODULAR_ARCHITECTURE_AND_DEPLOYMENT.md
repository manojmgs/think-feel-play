# VPS-First Modular Architecture & Deployment (No Docker)

**Project:** PequeMente (Think‑Feel‑Play)

**Date:** 2026‑02‑11

**Status:** Proposed (review + migration guide)

---

## 0) What this document is

This is an architect review of the current repo setup (Vite/React frontend + Express/MariaDB backend + Firebase Auth + a few Netlify artifacts), and a cleaner **modular** target design that lets you deploy each service **separately** on a VPS **without Docker**.

---

## 1) Non‑negotiable constraints (from current system)

- **Frontend:** React 18 + TypeScript + Vite.
- **Backend API:** Express + TypeScript + Sequelize + MariaDB 10.11.
- **Auth:** Firebase Auth.
- **Hosting today:** Netlify (frontend) + VPS (backend). This doc adds a **VPS‑only** option.

---

## 2) Current architecture (as‑is, quick map)

### 2.1 Deployable units today

- **Web SPA (root)**
  - Build output: `dist/`
  - Scripts: `npm run dev`, `npm run build`, `npm run preview`
- **Backend API (`backend/`)**
  - Entry: `backend/src/app.ts` → build to `backend/dist/app.js`
  - Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run db:migrate`
- **Netlify functions (optional today)**
  - Defined by `netlify.toml` → `netlify/functions`
  - If you move to VPS-only, these must become API routes or a worker process.

### 2.2 Big architectural risks to fix

1. **Mixed deployment assumptions** (Netlify + Docker + VPS) → unclear “source of truth” for prod runtime.
2. **Backend logic split risk** (some logic may live in frontend `src/services/*` vs backend routes) → hard to reason about security boundaries.
3. **Shared types drift** (frontend types diverge from backend DTOs) → runtime bugs and inconsistent naming.

---

## 3) Target architecture (to‑be): clean, modular, VPS‑first

### 3.1 Goals

- Each service runs independently on a VPS via **systemd**.
- Frontend is served as static files by **nginx** (or optionally remains on Netlify).
- Backend API is the only public “server” that talks to MariaDB and secrets.
- Optional worker runs background jobs (webhooks, scheduled sync, heavy tasks).

### 3.2 Runtime services (process-level modules)

**Service A — `web` (static SPA)**
- Output: static `dist/`
- Served by: **nginx**
- No secrets.

**Service B — `api` (Express)**
- Port: `3001` (internal)
- Exposed via nginx reverse proxy at `/api/*`
- Own `.env` and secrets (Firebase admin credentials path, DB credentials, Stripe keys, etc.)

**Service C — `worker` (optional but recommended)**
- Runs scheduled / background tasks
- No inbound HTTP (or minimal admin-only endpoint)
- Reads same DB + secret store as API

**Service D — `db` (MariaDB)**
- Managed service or local MariaDB on the same VPS

### 3.3 Network layout

```
Internet
  │
  ▼
[ nginx :443 ]
  ├─ serves /       -> web (static dist)
  └─ proxies /api/  -> api service (localhost:3001)

api service
  ├─ MariaDB (localhost:3306 or managed endpoint)
  └─ Firebase Admin (service account)

worker service
  └─ MariaDB + Firebase Admin
```

---

## 4) Target repo structure (code-level modularization)

You can achieve VPS-first deployment **without** a big restructure. But if you want the cleanest modular boundaries, migrate to this (gradually).

### Option 1 (minimal change): keep current layout

- Root = `web`
- `backend/` = `api`
- Add `worker/` only if needed
- Add `shared/` package only when type drift becomes painful

### Option 2 (recommended): monorepo “apps + packages”

```
/pequeMente
  /apps
    /web            # Vite React SPA
    /api            # Express API
    /worker         # Background jobs (optional)
  /packages
    /shared         # shared TS types + zod schemas
    /config         # env parsing + typed config
    /pedagogy       # non-UI pedagogy/rule logic (pure)
  /infra
    /nginx
    /systemd
    /scripts
```

**Boundary rules**
- `apps/web` cannot import from `apps/api`.
- Both can import from `packages/shared`.
- Secrets only exist in `apps/api` and `apps/worker`.

---

## 5) Standard naming conventions (enforce everywhere)

### 5.1 Services and ports

- Service names: `pequemente-web`, `pequemente-api`, `pequemente-worker`
- Ports:
  - `web`: none (static)
  - `api`: `3001`
  - `worker`: none

### 5.2 Environment variables

Use a consistent prefix per runtime.

- Web (Vite): `VITE_*`
  - Example: `VITE_API_BASE_URL=https://yourdomain.com/api`
- API/Worker (Node): `PEQUEMENTE_*` (recommended) or keep current names but standardize.
  - Example: `PEQUEMENTE_DB_HOST`, `PEQUEMENTE_DB_NAME`, `PEQUEMENTE_FIREBASE_PROJECT_ID`

Rule: **Never** read unvalidated env variables directly. Parse once at startup.

### 5.3 Code naming

- Files/folders: `kebab-case` for folders, `PascalCase.tsx` for React components, `camelCase.ts` for hooks/util.
- React components: `PascalCase`.
- Backend routes: `/api/v1/<resource>` with consistent resources:
  - `/api/v1/auth/*`
  - `/api/v1/profiles/*`
  - `/api/v1/sessions/*`

### 5.4 Logging

- Prefix all server logs with `[api]` or `[worker]`.
- Use structured JSON logging later; for now keep consistent prefixes.

---

## 6) Deployment: VPS without Docker (step-by-step)

This describes a **single VPS** deployment. If you want “one VPS per service”, use the same steps per host.

### 6.1 Prerequisites

- Ubuntu 22.04/24.04 VPS (recommended)
- Node.js 20+ installed
- nginx installed
- MariaDB 10.11 installed or managed
- A domain pointed to the VPS

### 6.2 Build & upload artifacts

**Web**
1. Build locally or on VPS: `npm ci` → `npm run build`
2. Copy `dist/` to `/var/www/pequemente/web`

**API**
1. On VPS: `cd backend; npm ci; npm run build`
2. Run migrations: `npm run db:migrate`
3. Start with systemd

### 6.3 systemd units (API + Worker)

Create `/etc/systemd/system/pequemente-api.service`:

- Runs `node dist/app.js`
- WorkingDirectory: API folder
- Loads env from `/etc/pequemente/api.env`
- Restarts on failure

Create `/etc/systemd/system/pequemente-worker.service` (optional) similarly.

### 6.4 nginx config

- Serve web from `/var/www/pequemente/web`
- SPA fallback: `try_files $uri /index.html`
- Reverse proxy `/api/` to `http://127.0.0.1:3001/`
- Add gzip/brotli as needed

### 6.5 Secrets and configuration

- Web: no secrets.
- API/Worker:
  - Store env in `/etc/pequemente/*.env` readable only by the service user.
  - Store Firebase service account JSON in `/etc/pequemente/firebase-service-account.json`.

### 6.6 Release checklist

- [ ] `npm test` (web)
- [ ] API unit tests (if present)
- [ ] DB migrations applied
- [ ] nginx config syntax OK
- [ ] systemd services active
- [ ] Smoke test `/api/health`

---

## 7) Migration path (safe and incremental)

### Milestone 1 — clarify deployment mode

- Decide: **VPS-only** (recommended for your ask) vs **Netlify for web**.
- If VPS-only: stop relying on `netlify/functions` and move required logic into API/worker.

### Milestone 2 — shared types

- Extract shared DTOs into `packages/shared` (or `src/shared` if you stay single-package).
- Enforce single source-of-truth for request/response shapes.

### Milestone 3 — worker

- Move webhooks, scheduled tasks, and heavy processing into `worker`.

---

## 8) What I need to confirm in the codebase (to tailor this perfectly)

- Where Netlify functions are used (Stripe webhooks, etc.)
- Whether the API already exposes `/health` and `/api/v1/*`
- Where env variables are consumed (web + backend)
- Whether any backend-only secrets are currently referenced from frontend

---

## 9) Appendix: recommended docs to add

- `doc/DEPLOY_VPS_NO_DOCKER.md` (hands-on commands + systemd + nginx examples)
- `doc/MODULARIZATION_GUIDE.md` (boundaries + shared types + naming)
- `doc/OPERATIONS_RUNBOOK.md` (logs, backups, restore, incident steps)

