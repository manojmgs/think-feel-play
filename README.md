# PequeMente — Thinking OS

> **"Little Mind, Big Potential"** — A cognitive development platform for ages 3–17.
>
> Child psychologist + primary school teacher + brain trainer — built into every interaction.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vite + React 18 + TypeScript |
| Auth & Database | Supabase (Auth, PostgREST, Realtime, Edge Functions) |
| Serverless API | Vercel Functions (Node 20) — `api/` directory |
| Payments | Stripe |
| Testing | Vitest (unit) + Playwright (E2E) |
| Monorepo | npm workspaces |

## Quick Start

```bash
npm install
cp .env.example .env.local   # fill in Supabase keys
npm run dev                   # starts Vite at localhost:5173
```

## Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build → `apps/web/dist/` |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:packages` | Run all package unit tests |
| `npm run test:e2e` | Playwright E2E tests |
| `npm run lint` | ESLint |
| `npm run db:verify` | Verify critical Supabase migrations + canonical client usage |
| `npm run db:status` | `npx supabase migration list --linked` — show linked remote migration state |
| `npm run db:push` | `npx supabase db push` — apply pending migrations |

## Deploy to Vercel

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full guide.

One-liner for production:
```bash
vercel --prod
```

## Project Structure

```
pequeMente/
├── api/            ← Vercel Serverless Functions
├── apps/web/       ← Vite + React SPA (the product)
├── packages/       ← Shared internal packages (pedagogy, config, content, analytics, shared)
├── supabase/       ← Migrations + Edge Functions
├── e2e/            ← Playwright E2E tests
├── scripts/        ← Build-time scripts
└── doc/            ← Architecture & pedagogy documentation
```

## Documentation

| Document | Purpose |
|----------|---------|
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Deploy to Vercel + Supabase instructions |
| [doc/SUPABASE_CLIENT_AND_MIGRATIONS.md](./doc/SUPABASE_CLIENT_AND_MIGRATIONS.md) | Canonical Supabase clients, FTUE migration checks, remote apply steps |
| [doc/ARCHITECT.md](./doc/ARCHITECT.md) | Engineering architecture reference |
| [doc/INDEX.md](./doc/INDEX.md) | Full documentation index |
| [doc/ftue/README.md](./doc/ftue/README.md) | FTUE, onboarding & auth/session architecture (package) |
| [doc/compliance/README.md](./doc/compliance/README.md) | GDPR/COPPA compliance report (package) |
| [.github/MODULE_BIBLE.md](./.github/MODULE_BIBLE.md) | Module development standards |
| [.github/TEST_BIBLE.md](./.github/TEST_BIBLE.md) | Testing standards |
