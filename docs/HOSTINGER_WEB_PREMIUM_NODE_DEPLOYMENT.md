# Hostinger Web Premium (Shared Hosting) — Node API + MariaDB Deployment Guide

This guide is for **Hostinger Web Premium** (shared hosting / hPanel) where you have a `public_html` folder.

It explains what is and isn’t possible, and the cleanest way to deploy:
- Frontend on **Netlify**
- Backend Node API on **Hostinger**
- MariaDB on **Hostinger**

---

## 0) Reality check: can Web Premium run a Node.js API?

On shared hosting, Node typically works **only if Hostinger gives you a Node.js App feature** (sometimes via hPanel → Advanced → Node.js).

### What you must confirm in hPanel
Look for one of these:
- “Node.js” / “Node.js App”
- “Setup Node.js”
- Ability to choose a Node version, start/stop/restart app, set app root, set startup file

If you **don’t** see this feature:
- You can’t reliably run an always-on Node API from `public_html/`.
- In that case, use a **VPS** (recommended for APIs) or another Node-capable host.

---

## 1) Recommended URL layout (works best on shared hosting)

### ✅ Best practice
- Frontend: `https://<your-netlify-site>.netlify.app` (or `https://app.yourdomain.com`)
- API: `https://api.yourdomain.com` (subdomain)

Why subdomain?
- Shared hosting Node support is usually implemented as: **subdomain → Node process**
- Mounting Node at a deep path like `/api/node/backend` is typically not supported unless you control reverse proxy rules.

### ⚠️ Path-based API (`https://yourdomain.com/api/...`)
Only possible if your plan provides reverse-proxy/path mapping for Node apps.
Most shared hosting plans do not.

---

## 2) Setup MariaDB in Hostinger

In hPanel:
1) **Databases → MySQL Databases**
2) Create:
   - Database name (e.g. `pequemente`)
   - User + strong password
3) Note:
   - DB host (often `localhost` for same account, sometimes a host string shown in hPanel)
   - Port (usually `3306`)

You will use these values in the backend `.env` variables:
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

---

## 3) Deploy Node backend on Hostinger Web Premium (Node.js App feature)

Backend code in this repo is under `backend/` and uses:
- build: `npm run build` → `tsc`
- start: `npm run start` → `node dist/app.js`

### 3.1 Prepare backend for production

Locally (recommended), build once:

```bash
cd backend
npm ci
npm run build
```

This creates:
- `backend/dist/**`

### 3.2 Upload backend files

Upload to a folder under your hosting account.
Typical structure:

- `public_html/` (keep this for website/static, if any)
- `api/` (outside public_html if possible)
  - `dist/`
  - `package.json`
  - `package-lock.json`
  - `.env` (or env vars in hPanel)
  - `node_modules/` (installed on the server)

If Hostinger forces everything under `public_html`, use:
- `public_html/api/` as app root

### 3.3 Configure the Node app in hPanel

In Node.js App settings:
- Node version: **20+**
- Application root: folder where your backend lives (e.g. `api/` or `public_html/api/`)
- Application URL:
  - recommended: `api.yourdomain.com` (subdomain)
- Startup file: `dist/app.js`

### 3.4 Set environment variables

Use these (based on `backend/.env.example` and `backend/src/app.ts`):

- `NODE_ENV=production`
- `PORT=3001` (or whatever hPanel assigns; some panels set this automatically)

DB:
- `DB_HOST=...`
- `DB_PORT=3306`
- `DB_NAME=...`
- `DB_USER=...`
- `DB_PASSWORD=...`

CORS:
- `CORS_ORIGINS=https://<your-netlify-site>.netlify.app,https://app.yourdomain.com`

Firebase:
- `FIREBASE_PROJECT_ID=...`

Security:
- `ALLOW_DEV_BYPASS=false`

### 3.5 Install dependencies (on Hostinger)

If hPanel provides a terminal for the Node app root:

```bash
npm ci
```

If hPanel installs automatically, confirm it uses `npm install` and that `package-lock.json` is present.

### 3.6 Verify backend

Once running, test:
- `https://api.yourdomain.com/health`

Expected: JSON with `status: healthy`.

---

## 4) Deploy frontend on Netlify

Set in Netlify env vars:
- `VITE_API_BASE_URL=https://api.yourdomain.com`

Deploy with:
- build: `npm run build`
- publish: `dist`

---

## 5) Shipping updates (local → Hostinger)

### Recommended flow (fast + safe)
1) Make changes locally
2) Commit/push to GitHub
3) Netlify auto-deploys frontend
4) For backend:
   - rebuild locally: `cd backend && npm ci && npm run build`
   - upload:
     - `dist/`
     - `package.json`
     - `package-lock.json`
     - migrations/sql files (if any)
   - on Hostinger: run `npm ci`
   - restart Node app in hPanel

### If you change DB schema
This backend repo mentions schema SQL under:
- `backend/sql/init/001_schema.sql`

On shared hosting, you typically apply schema changes via:
- hPanel → phpMyAdmin → run SQL

---

## 6) Common problems

- **Node app not available in Web Premium**: move backend to VPS.
- **CORS errors**: set `CORS_ORIGINS` exactly to your Netlify URL(s).
- **HTTPS mismatch**: Netlify is HTTPS; API must be HTTPS too.
- **Firebase Admin credentials**: don’t commit secrets; use env vars or secure file storage.

---

## 7) What I recommend for your intended folder plan

You said: `public_html/api/node/backend`.

The stable version of that idea is:
- Put backend code at: `public_html/api/`
- Run the Node app at: `api.yourdomain.com` (subdomain)
- Keep Netlify as the only frontend

That gives you:
- Clean URLs
- Easy CORS configuration
- No reliance on brittle path-mounting

