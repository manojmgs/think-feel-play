# Vercel Deployment Guide
## PequeMente — Thinking OS

> Stack: Vite + React + TypeScript + Supabase + Vercel Functions

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥20 | [nodejs.org](https://nodejs.org) |
| npm | ≥10 | bundled with Node 20 |
| Supabase CLI | latest | `npx supabase --version` (or `npm i -g supabase`) |
| Vercel CLI | latest | `npm i -g vercel` |

---

## 1. Environment Variables

Copy `.env.example` → `.env.production` and set:

```env
# Supabase
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon_key>
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>   # Vercel Functions only

# Stripe
STRIPE_SECRET_KEY=sk_live_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# PIN security
PARENT_PIN_PEPPER=<random 32-char string>

# App
VITE_APP_URL=https://app.pequemente.com
```

Set all variables in **Vercel Dashboard → Project → Settings → Environment Variables**.
`VITE_*` vars are exposed to the browser build. Non-`VITE_` vars are server-only (Vercel Functions).

---

## 2. Database — Apply Migrations

All migrations live in `supabase/migrations/` and are managed by the Supabase CLI.

```bash
# Login
npx supabase login

# Link to your remote project
npx supabase link --project-ref <project-ref>

# Verify critical migrations + canonical client usage
npm run db:verify

# Check linked migration status
npm run db:status

# Push all pending migrations to production
npm run db:push
```

> ⚠️ Never run old scripts in `db/` or `infra/` — those folders are deleted. Use Supabase CLI only.
> Start from `doc/SUPABASE_CLIENT_AND_MIGRATIONS.md` when FTUE, auth, consent, or parent security changes touch Supabase.

---

## 3. Deploy to Vercel

### First deploy (new project)

```bash
# Install dependencies
npm install

# Link to Vercel project (interactive)
vercel link

# Deploy to production
vercel --prod
```

### Subsequent deploys

```bash
# Preview deploy (staging)
vercel

# Production deploy
vercel --prod
```

### CI/CD (GitHub Actions — automatic)

Connect the GitHub repo to Vercel in the Vercel dashboard.  
Every push to `main` → auto-deploy to production.  
Every PR → preview deployment.

No extra configuration needed — `vercel.json` already handles:
- Build command: `node scripts/generate-skill-taxonomy-runtime.mjs && npm --prefix apps/web run build`
- Output directory: `apps/web/dist`
- SPA rewrite: all non-API routes → `index.html`
- API functions: `api/**/*.ts` → Node 20 serverless

---

## 4. Supabase Auth — Redirect URLs

In **Supabase Dashboard → Auth → URL Configuration**, add:

```
http://localhost:5173/auth/callback
https://app.pequemente.com/auth/callback
https://<preview-deployment>.vercel.app/auth/callback
```

Use `*` wildcard for Vercel preview URLs:
```
https://*.vercel.app/auth/callback
```

---

## 5. Stripe Webhook

```bash
# Register webhook endpoint in Stripe Dashboard (or stripe CLI)
stripe listen --forward-to https://app.pequemente.com/api/billing-webhook
```

Webhook endpoint: `POST /api/billing-webhook`  
Events to subscribe: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## 6. Local Development

```bash
# Install dependencies
npm install

# Start Vite dev server (hot-reload)
npm run dev

# Run unit tests (watch mode)
npm run test:watch

# Run E2E tests
npm run test:e2e
```

### Supabase local (optional)

```bash
supabase start     # starts local Postgres + Auth + Studio
supabase stop      # stop
supabase db reset  # wipe + re-seed with migrations
```

---

## 7. Project Structure After Cleanup

```
pequeMente/
├── api/                    ← Vercel Serverless Functions (Node 20)
│   ├── _lib/               ← shared auth + Supabase client
│   └── *.ts                ← individual endpoints
├── apps/
│   └── web/                ← Vite + React app (the only app)
│       └── src/
├── packages/               ← internal shared packages
│   ├── analytics/
│   ├── config/
│   ├── content/
│   ├── pedagogy/
│   └── shared/
├── scripts/                ← build-time Node.js scripts
├── supabase/
│   ├── functions/          ← Supabase Edge Functions
│   └── migrations/         ← SQL migrations (source of truth)
├── e2e/                    ← Playwright E2E tests
├── doc/                    ← Architecture docs
├── .github/                ← Copilot instructions, CI
├── package.json            ← root workspace + all deps
├── vercel.json             ← Vercel deployment config
└── playwright.config.ts    ← E2E test config
```

---

## 8. What Was Removed (Legacy)

| Removed | Was | Replaced By |
|---------|-----|-------------|
| `db/` | Custom PostgreSQL migration runner | `supabase db push` |
| `infra/` | MariaDB SQL init files, nginx/systemd configs | Supabase + Vercel |
| `netlify/` | Netlify serverless functions | `api/` Vercel Functions |
| `netlify.toml` | Netlify build config | `vercel.json` |
| `mock-server/` | json-server mock | Supabase local dev |
| `apps/worker/` | Empty Cloudflare Worker scaffold | Not needed |
| `pg` npm package | Direct PostgreSQL client | Supabase JS client |
| `package-lock.json` | npm lock (using pnpm) | `pnpm-lock.yaml` |
| `bun.lockb` | Bun lock file | `pnpm-lock.yaml` |

