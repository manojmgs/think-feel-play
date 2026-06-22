/**
 * Module Loader — Central registration entrypoint.
 *
 * Import this file once at app startup to register ALL game modules
 * with the ModuleRegistry. Each manifest self-registers on import.
 *
 * Usage (in app entry point):
 *   import '@/components/game/_platform/registry/loadAllModules';
 *
 * After this runs, ModuleRegistry.getAll() returns all available modules
 * for the GameModeSelect screen.
 */

// ── Self-registering module manifests ───────────────────────────────────────
// Each import triggers the module's `ModuleRegistry.register(manifest)` call.

import '../../clock-master/manifest';  // Unified clock module (merged hora-espanola + clock-quest)
import '../../time-quest/manifest';    // TIME QUEST: The Chrono World — narrative parallel track
import '../../tower-hanoi/manifest';
import '../../santa-delivery/manifest';
import '../../lego/manifest';
import '../../languagebee/manifest';
import '../../think-feel/manifest';
import '../../sudoku/manifest';
import '../../yoga/manifest';
import '../../logic-detectives/manifest'; // Logic Detectives — LOGIC pillar (ages 3-17)

