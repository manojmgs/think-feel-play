import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { runMigrations } from "./services/storage/migrations";
import { bootstrap } from "./bootstrap";
import { offlineSyncQueue } from "./services/storage/OfflineSyncQueue";
import { registerAllSyncHandlers } from "./services/storage/syncHandlers";

// Wire DI container (Phase 3 — composition root)
bootstrap();

// Run migrations on app startup
runMigrations();

// Register offline sync handlers (profile:create, session:save, ftue:complete, etc.)
registerAllSyncHandlers();

// Start offline sync queue (flushes on reconnect + periodic retry)
offlineSyncQueue.startAutoFlush();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
	navigator.serviceWorker.register('/sw.js').catch((error) => {
	  console.warn('[sw] registration failed', error);
	});
  });
}

createRoot(document.getElementById("root")!).render(<App />);
