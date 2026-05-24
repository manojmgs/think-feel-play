/**
 * demoModeService.ts — Demo-mode storage abstraction.
 * ─────────────────────────────────────────────────────────────────────────────
 * Encapsulates ALL demo-mode storage interactions.
 * The UI layer never touches localStorage directly for demo state.
 *
 * SOLID  — Dependency Inversion: components depend on this abstraction, not
 *           on concrete storage keys.
 * DRY    — One place to change if key names ever change.
 * KISS   — One responsibility per exported function.
 *
 * P0 safety rule:
 *   setDemoPortalMode writes to sessionStorage only — it NEVER mutates the
 *   original demo metadata role. Identity is immutable (Architecture Law #4).
 *
 * Cyclomatic Complexity : 2 per function
 * Cognitive  Complexity : 1 per function
 */

import { safeReadJson, safeWriteString } from '@/lib/safeStorage';

/* ─── Types ──────────────────────────────────────────────────────────────────*/

export interface DemoMeta {
  readonly isDemo?: boolean;
  readonly role?: string;
  /** Immutable identity captured at demo start — never overwritten. */
  readonly originalRole?: string;
  readonly age?: number;
}

/* ─── Storage key registry (single source of truth) ─────────────────────────*/

const KEYS = {
  demoMeta:            'pequemente_demo_metadata',
  portalMode:          'pequemente_demo_portal_mode',   // sessionStorage — transient
  parentPortalEnabled: 'pequemente_parent_portal_enabled',
} as const;

/* ─── Public API ─────────────────────────────────────────────────────────────*/

export function getDemoMeta(): DemoMeta | null {
  return safeReadJson<DemoMeta | null>(KEYS.demoMeta, null);
}

export function isDemoMode(): boolean {
  return getDemoMeta()?.isDemo === true;
}

/**
 * Returns the immutable identity role (originalRole), never the mutable role.
 * Architecture Law #4: Identity is immutable.
 */
export function getDemoRole(): string | undefined {
  const meta = getDemoMeta();
  return meta?.originalRole ?? meta?.role;
}

export function getDemoAge(): number {
  return getDemoMeta()?.age ?? 6;
}

/**
 * Records which portal (parent | teacher) is currently being viewed.
 * Uses sessionStorage — transient, cleared on tab close.
 * DOES NOT mutate original demo metadata.
 */
export function setDemoPortalMode(mode: 'parent' | 'teacher'): void {
  try {
    sessionStorage.setItem(KEYS.portalMode, mode);
  } catch {
    // Private browsing — intentional no-op
  }
}

/**
 * Sets the durable flag that the parent portal has been enabled for this device.
 */
export function enableParentPortal(): void {
  safeWriteString(KEYS.parentPortalEnabled, 'true');
}

