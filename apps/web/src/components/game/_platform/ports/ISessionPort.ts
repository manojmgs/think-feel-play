import type { UnifiedSession } from '../types/unifiedSession';

/**
 * Port: Unified Session Persistence
 *
 * Every module saves sessions through this port.
 * The concrete adapter (UnifiedSessionAdapter) normalises and stores them.
 */
export interface ISessionPort {
  saveSession(session: UnifiedSession): void;
  getSessionsForProfile(profileId: string): UnifiedSession[];
}

