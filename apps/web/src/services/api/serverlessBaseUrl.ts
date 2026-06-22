/**
 * Resolve the base URL for serverless `/api/*` endpoints.
 *
 * Priority:
 * 1. `VITE_API_BASE_URL` when explicitly configured
 * 2. same-origin in production / preview
 * 3. common local backend candidates in dev (`localhost:3000`, `127.0.0.1:3000`)
 */

const DEFAULT_LOCAL_SERVERLESS_CANDIDATES = [
  'http://localhost:8080',
  'http://127.0.0.1:8080',
] as const;

/** Return a normalized explicit serverless base URL if configured. */
export function getConfiguredServerlessBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, '');
}

/** Build ordered candidate base URLs for `/api/*` calls. */
export function getServerlessBaseUrlCandidates(): string[] {
  const candidates = new Set<string>();
  const configured = getConfiguredServerlessBaseUrl();
  if (configured) {
    candidates.add(configured);
  }

  if (typeof window !== 'undefined' && window.location.origin) {
    candidates.add(window.location.origin.replace(/\/$/, ''));

    const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    if (isLocalHost) {
      DEFAULT_LOCAL_SERVERLESS_CANDIDATES.forEach((candidate) => {
        if (candidate !== window.location.origin) {
          candidates.add(candidate);
        }
      });
    }
  }

  return Array.from(candidates);
}

/** Resolve an absolute URL for a serverless path against a chosen base. */
export function buildServerlessUrl(baseUrl: string, path: string): string {
  return new URL(path, `${baseUrl}/`).toString();
}

