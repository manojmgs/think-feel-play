# Deployment Guide — Netlify (React/Vite) + Hostinger (Node + MariaDB)

This repo deploys as two separate services:
1) **Frontend** (React + Vite SPA) → **Netlify**
2) **Backend API** (Node.js + Express) + **MariaDB** → **Hostinger**

This guide takes you from **local → production**.

---

## A) Before you start (decide URLs)

Pick production URLs now:

- Frontend:
  - `https://<your-netlify-site>.netlify.app`
  - (optional) `https://app.yourdomain.com`
- Backend:
  - **Recommended:** `https://api.yourdomain.com`
  - **Alternative (shared hosting style):** `https://yourdomain.com/api/` (only if Hostinger supports Node routing there)

> Recommendation: use a dedicated API subdomain (`api.yourdomain.com`). It’s the cleanest setup for Netlify + separate backend.

---

## B) Deploy Frontend to Netlify (React + Vite)

### B1) Build settings (from this repo)

Frontend build script (repo root `package.json`):
- `npm run build`

This runs:
- `node scripts/generate-skill-taxonomy-runtime.mjs`
- `tsc -b`
- `vite build`

Publish directory (Vite default):
- `dist`

### B2) Netlify config

1) Netlify → **Add new site** → import from Git.
2) Set:
- Build command: `npm run build`
- Publish directory: `dist`

### B3) Required environment variables (Netlify)

Netlify → Site settings → Environment variables:

- `VITE_API_BASE_URL` = `https://api.yourdomain.com`

(If Firebase config is provided via env vars in your project, also set the `VITE_*` firebase variables. Otherwise skip.)

### B4) SPA routing (must-have)

React Router needs a rewrite so refresh works for `/ftue`, `/parent`, `/teacher`.

If `netlify.toml` already exists in the repo root, leave it (preferred).

Otherwise use this Netlify redirect rule:

```txt
/*  /index.html  200
```

---

## C) Deploy Backend to Hostinger (Node + Express)

Backend lives under `backend/`.

### C0) Hostinger hosting type (important decision)

There are two common Hostinger setups:

#### Option 1 (recommended): Hostinger VPS
- You control ports, Nginx/Apache reverse proxy, PM2, certbot.
- Best for a real API server.

#### Option 2 (possible but constrained): Hostinger shared hosting (`public_html`)
- Shared hosting is optimized for PHP.
- Running a long-lived Node process is **not always supported** unless your plan provides a Node runtime + process manager.
- Even when supported, you typically run Node behind an internal proxy and map it to a subdomain.

**If you truly mean:** `public_html/api/node/backend` on shared hosting,
- Verify first that your Hostinger plan supports a **Node.js app** for that domain/subdomain.
- If it does, prefer deploying the backend to a **subdomain** like `api.yourdomain.com` rather than a deep folder path.

### C1) Backend scripts (from `backend/package.json`)

- Dev: `npm run dev` (ts-node-dev)
- Build: `npm run build` (tsc)
- Start: `npm run start` (node dist/app.js)
- Migrations (sequelize-cli):
  - `npm run db:migrate`

### C2) Backend environment variables (Hostinger)

Use `backend/.env.example` as the template.

Production baseline:
- `NODE_ENV=production`
- `PORT=3001` (internal port; reverse proxy will expose 443)

Database:
- `DB_HOST=127.0.0.1` (if MariaDB is on same server)
- `DB_PORT=3306`
- `DB_NAME=pequemente`
- `DB_USER=...`
- `DB_PASSWORD=...`

CORS (IMPORTANT — match your Netlify and custom domains):
- `CORS_ORIGINS=https://<your-netlify-site>.netlify.app,https://app.yourdomain.com`

Firebase (server-side):
- `FIREBASE_PROJECT_ID=...`
- plus your Firebase Admin credential strategy:
  - recommended: env var for service account JSON (most secure), or
  - `GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account.json`

Security:
- `ALLOW_DEV_BYPASS` must be **unset** or **false** in production.

### C3) MariaDB setup (Hostinger)

Create:
- Database: `pequemente`
- User: least-privilege user for that DB

If MariaDB is on the same machine, bind to localhost (more secure).

### C4) Build & run backend on Hostinger (VPS workflow)

Recommended runtime:
- Node.js 20+
- Process manager: **PM2**
- Reverse proxy: **Nginx**

High-level steps on the server:
1) Upload or clone code (backend only or full repo)
2) `cd backend`
3) Install deps: `npm ci`
4) Build: `npm run build`
5) Run migrations: `npm run db:migrate`
6) Start server: `pm2 start dist/app.js --name pequemente-api` (or `npm run start`)

### C5) Reverse proxy (Nginx) template (recommended)

Goal:
- Public: `https://api.yourdomain.com`
- Internal: `http://127.0.0.1:3001`

Example Nginx server block:

```nginx
server {
  listen 80;
  server_name api.yourdomain.com;

  location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Then add TLS via Let’s Encrypt (Certbot) and redirect HTTP→HTTPS.

### C6) Shared hosting (`public_html`) folder layout (only if Node apps are supported)

If Hostinger gives you a “Node.js App” feature, the usual pattern is:
- Code lives in a folder under your account (not necessarily public)
- A subdomain maps/proxies to the Node process

If you insist on a folder-like URL, you’ll need one of:
- reverse proxy rules that mount the Node app at `/api`
- or the app itself must be aware of a base path

**Safer approach:** mount API on subdomain:
- `api.yourdomain.com` → Node app

And keep `public_html` only for static/PHP.

### C7) Health check

Backend exposes:
- `GET /health`

Once deployed, verify:
- `https://api.yourdomain.com/health` returns `status: healthy`.

---

## D) Firebase Auth production setup

In Firebase Console:
- Add authorized domains:
  - `your-netlify-site.netlify.app`
  - `app.yourdomain.com` (if used)

Backend token verification requires correct Firebase Admin configuration.

---

## E) Shipping workflow (local → prod)

### Option 1 (recommended): Git-based deployments

1) Commit + push to GitHub
2) Netlify auto-builds and deploys frontend
3) Hostinger backend deploy:
   - `git pull` on server
   - `cd backend`
   - `npm ci` (if lockfile changed)
   - `npm run build`
   - `npm run db:migrate`
   - restart backend process (PM2)

### Option 2: Manual deployments

Frontend:
- Build locally (`npm run build`) and upload `dist/` to Netlify (drag & drop deploy)

Backend:
- Upload `backend/` to server
- Install/build/start on server

---

## F) Common gotchas

- **Shared hosting limits**: if Node processes aren’t supported, you’ll need VPS (or a Node-friendly host).
- **Mixed content**: frontend (HTTPS) can’t call backend (HTTP). Use HTTPS everywhere.
- **CORS**: must include your Netlify origin exactly.
- **SPA refresh 404**: add Netlify rewrite.
- **ALLOW_DEV_BYPASS**: never enable in production.
- **DB permissions**: ensure the DB user can run migrations.

---

## G) Quick smoke tests

Frontend:
- `/`, `/ftue`, `/parent`, `/teacher` load on refresh.

Backend:
- `/health` works.
- Protected endpoints require a bearer token.

DB:
- migrations run clean.
