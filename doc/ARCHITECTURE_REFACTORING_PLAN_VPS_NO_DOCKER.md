# Architecture Refactoring Plan (VPS‑First, No Docker)

**Project:** PequeMente (Think‑Feel‑Play)

**Purpose:** Turn the current architecture into a cleaner, modular, VPS‑deployable system where each service can be deployed and operated independently (no Docker).

**Scope:** Architecture + repo structure + naming + deployment docs. This is a refactor plan, not a feature PRD.

---

## 1) Refactor contract (what success looks like)

### Inputs
- Current repo: Vite/React SPA at root, Express API in `backend/`, MariaDB, Firebase Auth, some Netlify artifacts.

### Outputs
- Clean modular boundaries: **web** vs **api** vs optional **worker**.
- Standard naming conventions applied consistently.
- A VPS deployment path using **nginx + systemd** (no Docker).
- Documentation that a new engineer can follow to deploy from scratch.

### Non-goals
- Rewriting core product logic.
- Switching databases, auth provider, or frontend framework.

---

## 2) Current state (what we have today)

### 2.1 Services
- **Web SPA (root)** → builds to `dist/`
- **API (`backend/`)** → builds to `backend/dist/`
- **Netlify functions** (configured in `netlify.toml`) → may contain production-critical endpoints (e.g., webhooks)

### 2.2 Key problems driving the refactor
1. **Mixed deployment assumptions** (Netlify + Docker references + VPS) → confusion and drift.
2. **Unclear domain boundaries** (frontend `src/services/*` may contain server-responsibility logic) → security and correctness risk.
3. **Inconsistent naming** (service names, env vars, route design) → slows down velocity and onboarding.
4. **Shared types drift** (frontend vs backend request/response shapes) → runtime bugs.

---

## 3) Target architecture (clean modular system)

### 3.1 Runtime services (deploy separately)

1. **`web`**
   - Static SPA (`dist/`)
   - Served by **nginx**
   - No secrets

2. **`api`**
   - Express + TypeScript + Sequelize
   - Own env + secrets
   - Private port (suggest: `3001`) behind nginx reverse proxy `/api/*`

3. **`worker`** (optional, recommended)
   - Background tasks: webhooks, cron jobs, heavy processing
   - Own env + secrets
   - No public ports by default

4. **`db`**
   - MariaDB (local on VPS or managed)

### 3.2 Production traffic

- `https://<domain>/` → nginx → static SPA
- `https://<domain>/api/*` → nginx → `api` on `127.0.0.1:3001`

---

## 4) Refactor strategy (minimize risk)

### Guiding rule
**Refactor in thin slices**: keep the system deployable at each milestone.

### Decision: repo structure
You have two valid options.

#### Option A — Minimal change (fastest)
Keep:
- Root = web
- `backend/` = api
Add only:
- `worker/` (optional)
- `infra/` for nginx + systemd templates

#### Option B — Monorepo structure (cleanest long-term)
Move to:

```
/apps/web
/apps/api
/apps/worker
/packages/shared
/packages/config
/infra/nginx
/infra/systemd
```

**Recommendation:** Start with Option A. Only move to Option B after VPS deployment is stable.

---

## 5) Naming conventions (standardize now)

### 5.1 Service names
- `pequemente-web`
- `pequemente-api`
- `pequemente-worker`

### 5.2 Env vars

**Web (Vite):** only `VITE_*`
- `VITE_API_BASE_URL=https://<domain>/api`

**Server (API/Worker):** prefer `PEQUEMENTE_*`
- `PEQUEMENTE_NODE_ENV=production`
- `PEQUEMENTE_PORT=3001`
- `PEQUEMENTE_DB_HOST=127.0.0.1`
- `PEQUEMENTE_DB_NAME=pequemente`
- `PEQUEMENTE_FIREBASE_PROJECT_ID=...`

**Rule:** parse env once at startup (typed config module). No scattered `process.env.*` usage.

### 5.3 API routes
- Prefix everything with `/api/v1`
- Keep plural nouns:
  - `/api/v1/auth/*`
  - `/api/v1/profiles/*`
  - `/api/v1/sessions/*`

---

## 6) Milestones (with acceptance criteria)

### Milestone 0 — Baseline inventory (1–2 hours)
**Work**
- Identify any production endpoints in `netlify/functions/*`.
- Identify whether `backend` already has `GET /health`.
- Identify current web → api base URL behavior.

**Acceptance**
- A short inventory section is added to docs listing: endpoints, ports, and where they live.

---

### Milestone 1 — VPS-only deployment path (no Docker) (1 day)
**Work**
- Add `infra/nginx/` with a production-ready nginx site config.
- Add `infra/systemd/` with `pequemente-api.service` (and worker stub if desired).
- Add a real deployment guide `doc/DEPLOY_VPS_NO_DOCKER.md`.

**Acceptance**
- Fresh VPS can run:
  - web served over HTTPS
  - `/api/*` proxied to backend
  - backend survives restart (systemd)

---

### Milestone 2 — Extract Netlify functions into API/Worker (1–2 days)
**Work**
- For each Netlify function:
  - If it’s request/response (webhook, callback) → move into `api` route
  - If it’s scheduled / heavy processing → move into `worker`

**Acceptance**
- No production dependency remains on Netlify Functions.

---

### Milestone 3 — Shared types + validation (2–4 days, incremental)
**Work**
- Create `shared` types package or folder:
  - request/response DTOs
  - Zod schemas (validation)
- API validates inputs with shared schemas.
- Web uses same DTOs to type requests.

**Acceptance**
- At least 1 critical domain flow uses shared DTOs end-to-end.

---

### Milestone 4 — Clean module boundaries (ongoing)
**Work**
- Move server-only logic out of web (`src/services/*` audit).
- Ensure secrets are never referenced in web build.
- Ensure backend owns:
  - DB writes
  - AI/TTS proxy calls (if any)
  - payment/webhook verification

**Acceptance**
- Web can be hosted as static files with zero secrets.
- Server code is testable and isolated.

---

## 7) VPS deployment standards (implementation rules)

### 7.1 systemd
- Always run Node processes under an unprivileged user (e.g., `pequemente`).
- Use `Restart=on-failure`.
- Env files stored in `/etc/pequemente/*.env` with `chmod 600`.

### 7.2 nginx
- Terminate TLS at nginx.
- Proxy `/api/` to `127.0.0.1:3001`.
- SPA fallback: `try_files $uri /index.html`.

### 7.3 Secrets
- Firebase service account JSON stored outside the repo.
- DB password never committed.

---

## 8) Required documentation deliverables

Create these in `doc/`:

1. `DEPLOY_VPS_NO_DOCKER.md`
   - New VPS setup
   - Node install
   - MariaDB setup
   - nginx + TLS
   - systemd services
   - smoke tests

2. `MODULARIZATION_GUIDE.md`
   - boundaries
   - shared types
   - folder conventions

3. `OPERATIONS_RUNBOOK.md`
   - logs
   - backups
   - restore
   - common incidents

---

## 9) Operational checklists

### Release checklist (every deploy)
- [ ] Web build produced `dist/`
- [ ] API built to `backend/dist/`
- [ ] DB migrations applied
- [ ] `pequemente-api` restarted successfully
- [ ] nginx config test passed
- [ ] `/api/health` returns OK

### Security checklist
- [ ] No secrets in web bundle
- [ ] CORS restricted to prod domain(s)
- [ ] Rate limiting enabled on auth-sensitive endpoints

---

## 10) Next actions (recommended order)

1. Add `doc/DEPLOY_VPS_NO_DOCKER.md` with concrete templates (nginx + systemd).
2. Create `infra/nginx/` and `infra/systemd/` and store the templates there.
3. Move any production logic from `netlify/functions` into API/worker.
4. Introduce shared DTOs for the highest-traffic endpoints first.

