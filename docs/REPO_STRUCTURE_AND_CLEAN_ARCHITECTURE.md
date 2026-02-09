# Repo Structure (Current → Target) + World-Class Cleanup Suggestions

This document has two parts:
1) **Current structure map** (what exists today)
2) **Target production-ready structure** (how to make it clean + scalable)

It is written for your deployment model:
- **Frontend:** Netlify (React + Vite)
- **Backend:** Hostinger Web Premium / VPS (Node API)
- **DB:** Hostinger MariaDB

---

## 1) Current repo structure (what we have today)

At repo root, we currently have:

- Frontend app (Vite/React) files mixed into root:
  - `src/` (React app code)
  - `index.html`
  - `vite.config.ts`
  - `tsconfig*.json`
  - `eslint.config.js`
  - `package.json`
  - `netlify.toml`

- Backend app is already separated (good):
  - `backend/`
    - `src/app.ts` (Express entry)
    - `src/routes/*`
    - `src/middleware/*`
    - `src/config/database.ts` (Sequelize MariaDB)
    - `sql/init/*` (schema / seed SQL)
    - `.env.example`
    - `package.json`

- Infrastructure and ops files mixed in root:
  - `docker-compose.yml`, etc.
  - `firebase.json`, `firestore.rules`

- Large amount of product/architecture documentation mixed in root:
  - lots of `*.md`, `.docx`, `.txt`

### What’s “messy” about it
- The root folder is doing too much:
  - App source
  - Deployment config
  - Huge docs library
  - Multiple environments
- There’s no strong “boundary” between deployables and shared code.
- Backend is separated, but naming is inconsistent (frontend is not under `apps/web`).

---

## 2) Target structure (world-class production-ready)

### 2.1 Target monorepo layout (recommended)

Even if you stay on plain `npm` (no pnpm), this structure is clean and scales well:

```
pequeMente/
  apps/
    web/                       # Netlify deploy target (React + Vite)
      src/
      public/
      index.html
      vite.config.ts
      tsconfig.json
      package.json
      netlify.toml             # (optional) or keep root netlify.toml

    api/                       # Hostinger deploy target (Node + Express)
      src/
      dist/                    # build output (generated)
      package.json
      tsconfig.json
      .env.example

  packages/
    shared-types/              # DTOs + enums shared by web/api
      src/
      package.json
      tsconfig.json

    shared-utils/              # pure utility code
      src/
      package.json
      tsconfig.json

  db/
    migrations/                # SQL migrations (ordered)
      001_init.sql
      002_...
    seeds/
    README.md

  infra/
    docker/
      docker-compose.yml
      docker-compose.override.yml
    nginx/
      api.conf

  docs/
    architecture/
    deploy/
    product/

  scripts/                     # repository automation (skill taxonomy generation, etc.)

  .github/
  README.md
  package.json                 # workspace orchestrator (root scripts only)
```

### Why this is “world-class”
- **Boundaries are explicit**:
  - Everything under `apps/web` is deployable to Netlify.
  - Everything under `apps/api` is deployable to Hostinger.
  - Shared code must go under `packages/*`.
- Easier CI/CD:
  - Build only what changed.
  - Clean environment variable scopes.
- Easier future growth:
  - You can add `apps/admin`, `apps/worker`, etc. without polluting root.

---

## 3) Concrete migration steps (safe, incremental)

### Phase 1 — Move frontend into `apps/web`
1) Create `apps/web/`.
2) Move into `apps/web/`:
   - `src/`, `index.html`, `vite.config.ts`
   - frontend-only configs (if any)
3) Keep root `netlify.toml`, but update it to point to:
   - base directory: `apps/web`
   - publish: `apps/web/dist`

### Phase 2 — Move backend to `apps/api` (rename only)
1) Rename folder:
   - `backend/` → `apps/api/`
2) Ensure `apps/api/package.json` remains unchanged scripts-wise:
   - build: `tsc`
   - start: `node dist/app.js`

### Phase 3 — Extract shared types
1) Create `packages/shared-types`.
2) Move shared request/response shapes and enums there.
3) Update imports:
   - web imports from `@pequemente/shared-types`
   - api imports from `@pequemente/shared-types`

### Phase 4 — DB folder normalization
Move:
- `apps/api/sql/init/*` → `db/migrations/*` and `db/seeds/*`

Keep a small note in `apps/api` pointing to `db/` during transition.

### Phase 5 — Docs cleanup
1) Keep root clean.
2) Move product docs into:
   - `docs/product/`
3) Move architecture docs into:
   - `docs/architecture/`
4) Move deployment docs into:
   - `docs/deploy/`

---

## 4) Deployment compatibility (Netlify + Hostinger)

### Netlify (apps/web)
- Build command: `npm run build`
- Publish directory: `apps/web/dist`
- Env:
  - `VITE_API_BASE_URL=https://api.yourdomain.com`

### Hostinger (apps/api)
- Build: `npm run build`
- Start: `npm run start`
- Env:
  - DB settings via `DB_*`
  - CORS via `CORS_ORIGINS`

---

## 5) Rules to keep it clean (non-negotiables)

1) **No new app code at repo root.**
2) **All deployables live under `apps/`.**
3) **Cross-app sharing only via `packages/`.**
4) **DB scripts only in `db/`.**
5) **Docs only in `docs/`.** (root may keep a small `README.md` and maybe 2–3 top-level guides max)

---

## 6) Future enhancements (designed-in)

- `apps/admin/` (internal admin tools)
- `apps/worker/` (background jobs e.g., scheduled reports)
- `packages/ui/` (shared design system)
- `packages/rules/` (teacher/parent rules engine shared by web+api)
- `db/migrations` versioning strategy + automated migration runner

---

## 7) Minimal next step (what I recommend you do first)

Create a short-lived branch and do **Phase 1 only**:
- move frontend into `apps/web`
- update Netlify base directory
- confirm `npm run build` still works

Then proceed to backend rename.

