/**
 * @pequemente/firebase — Environment-aware re-export.
 *
 * - `@pequemente/firebase/admin` → server-side (apps/api, apps/worker)
 * - `@pequemente/firebase/client` → browser-side (apps/web)
 *
 * Never import both in the same bundle.
 */

// This barrel is intentionally thin.
// Import subpath directly: `@pequemente/firebase/admin` or `@pequemente/firebase/client`.
export {};

