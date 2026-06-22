import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { runMigrations } from "./services/storage/migrations";
import { bootstrap } from "./bootstrap";
import { offlineSyncQueue } from "./services/storage/OfflineSyncQueue";
import { registerAllSyncHandlers } from "./services/storage/syncHandlers";
import { hydrateRuntimeOfflineWrites } from './runtime/hydration/hydrateRuntimeOfflineWrites';

async function cleanupDevServiceWorkerState(): Promise<void> {
  if (!import.meta.env.DEV) return;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
    if ('caches' in window) {
      const cacheKeys = await caches.keys();
      await Promise.all(cacheKeys.map((key) => caches.delete(key)));
    }
    console.info('[bootstrap] Cleared dev service workers and caches');
  } catch (error) {
    console.warn('[bootstrap] Failed to clear dev service workers/caches', error);
  }
}

/**
 * Validate Supabase configuration at startup.
 * Fails fast if credentials are missing or placeholder.
 * This prevents silent failures during app usage.
 */
function validateSupabaseEnv(): void {
  const url = import.meta.env.VITE_SUPABASE_URL || '';
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  if (import.meta.env.DEV) {
    console.debug('[validateSupabaseEnv] URL:', url ? url.substring(0, 30) + '...' : 'EMPTY');
    console.debug('[validateSupabaseEnv] Key:', anonKey ? anonKey.substring(0, 20) + '...' : 'EMPTY');
  }

  const isUrlPlaceholder = !url || url === 'https://your-project.supabase.co' || url === 'placeholder.supabase.co';
  const isKeyPlaceholder = !anonKey || anonKey === 'your-anon-key' || anonKey === 'placeholder-key';

  if (isUrlPlaceholder || isKeyPlaceholder) {
    const errorMsg = `
CRITICAL: Supabase Configuration Missing

pequeMente requires Supabase credentials to function.

${isUrlPlaceholder ? '❌ VITE_SUPABASE_URL is not configured (placeholder or missing)' : '✓ VITE_SUPABASE_URL configured'}
${isKeyPlaceholder ? '❌ VITE_SUPABASE_ANON_KEY is not configured (placeholder or missing)' : '✓ VITE_SUPABASE_ANON_KEY configured'}

SOLUTION:
1. Go to: https://app.supabase.com/project/[your-project]/settings/api
2. Copy the Project URL and Anon Key
3. Update .env file:
   VITE_SUPABASE_URL=https://[project-id].supabase.co
   VITE_SUPABASE_ANON_KEY=[real-anon-key]
4. Restart dev server (npm run dev)

Documentation: docs/SUPABASE_SETUP.md
Support: https://supabase.com/docs/guides/getting-started
    `.trim();

    throw new Error(errorMsg);
  }
}

// Validate Supabase config FIRST (before bootstrap, before auth, before anything)
try {
  validateSupabaseEnv();
} catch (err) {
  // Display error in browser (user-friendly format)
  const errorElement = document.createElement('div');
  errorElement.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
    color: #f3f4f6;
    padding: 2rem;
    overflow-y: auto;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 13px;
    line-height: 1.6;
    z-index: 999999;
  `;

  const titleElement = document.createElement('h1');
  titleElement.style.cssText = 'color: #ef4444; font-size: 24px; margin: 0 0 1rem 0;';
  titleElement.textContent = '⚠️ STARTUP ERROR';

  const messageElement = document.createElement('pre');
  messageElement.style.cssText = 'white-space: pre-wrap; word-wrap: break-word; margin: 0; color: #d1d5db;';
  messageElement.textContent = (err as Error).message;

  errorElement.appendChild(titleElement);
  errorElement.appendChild(messageElement);

  document.body.innerHTML = '';
  document.body.appendChild(errorElement);

  console.error('[Bootstrap] Supabase env validation failed:', err);
  throw err;
}

// Wire DI container (Phase 3 — composition root)
bootstrap();

// In development, remove any stale service worker so Vite serves fresh modules.
void cleanupDevServiceWorkerState();

// Run migrations on app startup
runMigrations();

// Register offline sync handlers (profile:create, session:save, ftue:complete, etc.)
registerAllSyncHandlers();

// Apply any runtime durability records saved while offline (best-effort).
// Run hydration BEFORE starting the auto-flush so we rehydrate local state
// from queued runtime durability records prior to any background flush.
void hydrateRuntimeOfflineWrites();

// Start offline sync queue (flushes on reconnect + periodic retry)
offlineSyncQueue.startAutoFlush();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('[sw] registration failed', error);
  });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
