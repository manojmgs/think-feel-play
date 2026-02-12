/**
 * TokenService (Blueprint v3.1 - Planning Tokens)
 *
 * - Scope: per-session (in-memory by default]
 * - Starting tokens: 5
 * - Max tokens: 10
 * - Domain multipliers applied with floor rounding
 * - Novel strategy reward ignores multipliers
 */

import { DOMAINS, applyMultiplierRounding, type DomainKey } from '@/constants/domains';

export type PlanningTokenSession = {
  sessionId: string;
  domain: DomainKey;
  available: number;
  earned: number;
  spent: number;
};

const STARTING_TOKENS = 5;
const MAX_TOKENS = 10;

const sessions = new Map<string, PlanningTokenSession>();

export const TokenService = {
  STARTING_TOKENS,
  MAX_TOKENS,

  initSession(sessionId: string, domain: DomainKey = 'critical-thinking'): PlanningTokenSession {
    const existing = sessions.get(sessionId);
    if (existing) return existing;

    const created: PlanningTokenSession = {
      sessionId,
      domain,
      available: STARTING_TOKENS,
      earned: 0,
      spent: 0,
    };
    sessions.set(sessionId, created);
    return created;
  },

  getSession(sessionId: string): PlanningTokenSession | undefined {
    return sessions.get(sessionId);
  },

  setDomain(sessionId: string, domain: DomainKey): PlanningTokenSession {
    const s = this.initSession(sessionId, domain);
    const updated: PlanningTokenSession = { ...s, domain };
    sessions.set(sessionId, updated);
    return updated;
  },

  /** Spend tokens; throws if insufficient. */
  spend(sessionId: string, amount: number): PlanningTokenSession {
    if (amount <= 0) return this.initSession(sessionId);

    const s = this.initSession(sessionId);
    if (s.available < amount) {
      throw new Error(`Not enough planning tokens. Have ${s.available}, need ${amount}.`);
    }

    const updated: PlanningTokenSession = {
      ...s,
      available: s.available - amount,
      spent: s.spent + amount,
    };
    sessions.set(sessionId, updated);
    return updated;
  },

  /**
   * Earn tokens.
   * - If applyMultiplier=true, reward = floor(baseReward * domainMultiplier * (1 + languageBonus)).
   * - Otherwise reward = baseReward.
   */
  earn(
    sessionId: string,
    baseReward: number,
    options?: {
      applyMultiplier?: boolean;
      domain?: DomainKey;
      languageBonus?: number;
    }
  ): PlanningTokenSession {
    if (baseReward <= 0) return this.initSession(sessionId);

    const s = this.initSession(sessionId, options?.domain ?? 'critical-thinking');
    const domain = options?.domain ?? s.domain;

    const domainMultiplier = DOMAINS[domain].tokenMultiplier;
    const languageBonus = options?.languageBonus ?? 0;

    const reward = options?.applyMultiplier
      ? applyMultiplierRounding(baseReward * domainMultiplier * (1 + languageBonus))
      : baseReward;

    if (reward <= 0) return s;

    const newAvailable = Math.min(MAX_TOKENS, s.available + reward);

    const updated: PlanningTokenSession = {
      ...s,
      domain,
      available: newAvailable,
      earned: s.earned + reward,
    };
    sessions.set(sessionId, updated);
    return updated;
  },

  resetSession(sessionId: string): void {
    sessions.delete(sessionId);
  },

  resetAll(): void {
    sessions.clear();
  },
} as const;

export default TokenService;
