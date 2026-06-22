/**
 * Platform-wide game phases.
 *
 * Every module routes through the GameShell which uses this union.
 * When a module registers, its route key is added here via the registry.
 *
 * Phases that are NOT module-specific (profile, mode-select, admin) live here.
 * Module-specific phases are mapped dynamically at runtime.
 */
export type CorePhase =
  | 'profile'
  | 'mode-select'
  | 'welcome'
  | 'difficulty'
  | 'leaderboard'
  | 'skills'
  | 'admin-login'
  | 'admin';

/**
 * Module phase — each registered module gets its own phase key
 * derived from its manifest id (e.g. 'tower-hanoi', 'hora-espanola').
 */
export type ModulePhase = string;

/** Full game phase union. */
export type GamePhase = CorePhase | ModulePhase;

