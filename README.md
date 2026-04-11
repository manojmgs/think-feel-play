# Think-Feel-Play (pequeMente)

**Think-Feel-Play** is an interactive educational platform designed to help children develop emotional intelligence (EQ) and logical reasoning (IQ) through engaging gameplay.

> **"Little Mind, Big Potential"** — The world's first Thinking Operating System

## Documentation

| Document | Description |
|----------|-------------|
| [Local Run Guide](./doc/LOCAL_RUN_GUIDE.md) | **How to run web + api locally (Docker and no-Docker)** |
| [Local Docker Dev](./doc/LOCAL_DOCKER_DEV.md) | Local Docker Compose (DB + API + Firebase emulators) |
| [VPS Modular Architecture (No Docker)](./doc/VPS_MODULAR_ARCHITECTURE_AND_DEPLOYMENT.md) | VPS-first deployment approach |
| [Design System v2.1](./DESIGN_SYSTEM.md) | Colors, typography, motion, themes |
| [Master Design Framework v3.2](./MASTER_DESIGN_FRAMEWORK.md) | Product vision, age-specific design, implementation plan |
| [Deployment Checklist](./DEPLOYMENT_CHECKLIST.md) | Production readiness |

### Latest Updates (January 24, 2026)
- ✅ **Language Switcher**: Mid-game translation for 5 languages
- ✅ **Content Expansion**: 11 new questions for teens & preteens
- ✅ **Enhanced UI**: Better ConsequenceCard storytelling layout
- ✅ **Emotion System**: 18 emotion types (was 10)
- ✅ **Documentation**: Complete guides for team

## Quick Start (Local Dev)

### 1) Install

```powershell
npm install
```

### 2) Start backend dependencies + API (Docker Compose)

This runs **MariaDB + Firebase emulators + API** (always-on emulators).

```powershell
docker compose up --build
```

### 3) Start the Web app

In a second terminal:

```powershell
npm run dev:web
```

> Full details: `doc/LOCAL_RUN_GUIDE.md`

---

## Demo Pages

Start the dev server and visit these URLs:

| URL | Description |
|-----|-------------|
| `/ftue-demo` | First-Time User Experience (10-step onboarding) |
| `/app-demo` | Main App Architecture (Home, Games, Dashboards) |
| `/privacy-demo` | Privacy Compliance (COPPA/GDPR) |
| `/skill-tree-demo` | Skill Tree Component (4 age variants) |

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Shadcn UI
- Framer Motion
- Firebase (Auth, Firestore)

---

## Firestore health-check (Netlify serverless function)

If you want a server-side health check (recommended for verifying Firestore from the deployed site), use the Netlify function `netlify/functions/firestore-health` which performs a read of the `test/local-integration` document using the Firebase Admin SDK.

Prerequisites:
- Create a Firebase service account for your project (IAM > Service Accounts) and download the JSON key.
- Add the JSON content as a Netlify environment variable named `FIREBASE_SERVICE_ACCOUNT` (copy the entire JSON as a single value). On the Netlify dashboard: Site settings → Build & deploy → Environment → Environment variables.

Example (Netlify CLI set env locally before deploy):

```powershell
$env:FIREBASE_SERVICE_ACCOUNT=Get-Content -Raw ./service-account.json; netlify deploy --prod --dir=apps/web/dist
```

(Replace `./service-account.json` with your downloaded key file path; when setting via the Netlify UI paste the JSON into the env value field.)

How to call the function (after deploy):

- Once deployed, call: `https://<your-netlify-site>/.netlify/functions/firestore-health`
- A successful response will be JSON:

```json
{ "ok": true, "exists": true, "data": { "hello": "world" }, "timestamp": "2026-01-01T00:00:00.000Z" }
```

If `ok` is false, the function returns an error message.

---

*Built with ❤️ for growing minds.*
