/**
 * Template Method: Base Game Module
 *
 * GoF Template Method — defines the lifecycle hooks every module may implement.
 * Modules extend this class instead of implementing the bare IGameModule interface.
 *
 * The platform's GameShell calls these hooks in order:
 *   onInit → onStart → (gameplay) → onComplete → onCleanup
 *
 * Not all hooks are required — only `manifest` is mandatory.
 */

import type { IGameModule } from './interfaces/IGameModule';
import type { ModuleManifest } from './registry/ModuleManifest';
import type { UnifiedSession, SessionOutcome } from './types/unifiedSession';

export interface GameContext {
  readonly profileId: string;
  readonly playerName: string;
  readonly playerAge: number;
  readonly ageGroup: string;
  readonly language: string;
}

export abstract class BaseGameModule implements IGameModule {
  abstract readonly manifest: ModuleManifest;

  /** Called when the module is first loaded. Set up resources here. */
  onInit?(context: GameContext): void;

  /** Called when a game round starts. */
  onStart?(session: Partial<UnifiedSession>): void;

  /** Called when the game is paused (e.g., app backgrounded). */
  onPause?(): void;

  /** Called when the game resumes from pause. */
  onResume?(): void;

  /** Called when a game round completes. Persist results here. */
  onComplete?(outcome: SessionOutcome): void;

  /** Called when the module is unloaded. Clean up subscriptions, timers, etc. */
  onCleanup?(): void;
}

