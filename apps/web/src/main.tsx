import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { runMigrations } from "./services/storage/migrations";
import { bootstrap } from "./bootstrap";

// Wire DI container (Phase 3 — composition root)
bootstrap();

// Run migrations on app startup
runMigrations();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
	navigator.serviceWorker.register('/sw.js').catch((error) => {
	  console.warn('[sw] registration failed', error);
	});
  });
}

createRoot(document.getElementById("root")!).render(<App />);
