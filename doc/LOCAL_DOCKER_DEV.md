# Local Docker Dev (Always-on Firebase Emulators)

This repo’s production target is **VPS without Docker**.

However, we keep Docker Compose for **local development only**.

## Architecture (local dev)

- `apps/web` (Vite SPA) runs on your host machine (Node)
- `apps/api` (Express API) runs in a Node container
- `mariadb` runs in a container (data persisted via Docker volume)
- `firebase` runs Firebase Emulator Suite in a container (always-on)

For a full local guide (including **no Docker** setup), see `doc/LOCAL_RUN_GUIDE.md`.

## What you get

When you start compose, you get:

- MariaDB (local only) on `127.0.0.1:3306`
- API on `http://localhost:3001`
- Firebase Emulator UI on `http://localhost:4000`
  - Firestore: `localhost:8181`
  - Auth: `localhost:9099`
  - Storage: `localhost:9199`
  - PubSub: `localhost:8085`

## Standard workflow (2 terminals)

Terminal 1 (backend stack):

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente

docker compose up --build
```

Terminal 2 (frontend):

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente
npm run dev:web
```

> Web is served by Vite on http://localhost:8080 in this repo.
> If HMR websocket fails, double-check that you are not proxying the dev server through Docker.

## Safety rules

- Compose uses `.env.local-docker`.
- **Do not** use `.env.production` with Docker compose.
- **Never** commit production secrets in any `.env.*` file.

## 1) Start

From repo root:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente

docker compose up --build
```

## 2) Stop

```powershell
docker compose down
```

If you also want to remove database data:

```powershell
docker compose down -v
```

## 3) Common troubleshooting

### API can’t connect to emulators

Confirm firebase UI is up:

- http://localhost:4000

Backend uses these env vars from `.env.local-docker`:

- `FIRESTORE_EMULATOR_HOST=firebase:8181`
- `FIREBASE_AUTH_EMULATOR_HOST=firebase:9099`
- `STORAGE_EMULATOR_HOST=http://firebase:9199`
- `PUBSUB_EMULATOR_HOST=firebase:8085`

These resolve correctly **inside compose** because `firebase` is the service name.

### Web shows “Preparing your first-time setup…” forever

That screen comes from the host-run web app, not from Docker Compose itself. Usually it means one of these:

- the API container is down or restarting
- `http://localhost:3001/api/v1` is not reachable from the browser
- Firebase emulators are not running on `localhost:8181` / `localhost:9099`
- stale local profile / FTUE state is blocking the gate

Quick checks:

```powershell
docker compose ps
docker compose logs -f backend
docker compose logs -f firebase
```

Then hard-refresh the browser after the containers are healthy.

### MariaDB port conflict

If you already have MariaDB/MySQL installed locally, port `3306` may be in use.

Options:

- Stop local service, or
- change compose mapping to `127.0.0.1:3307:3306` and update backend `DB_PORT=3306` (container network) vs host tools.

---

## Notes for VPS (no Docker)

See:

- `doc/DEPLOYMENT_NO_DOCKER_EQUIVALENT.md`

## Firebase Emulator UI

Use:

- http://localhost:4000/

Not:

- `/console` (there is no `/console` route in the Emulator UI).
