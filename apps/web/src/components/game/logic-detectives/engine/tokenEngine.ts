/**
 * Logic Detectives — Planning Token Engine (ages 14-17 only)
 * Per SCENARIOQUESTIONS_TECHNICAL §3.4:
 *   - Session-scoped (resets each play session, never persisted)
 *   - Start: 5 tokens, Max: 10 tokens
 *   - Cost: retries after reflection gate cost 1 token
 *   - Multiplier rounding: Math.floor (SCENARIOQUESTIONS_TECHNICAL §3.5)
 */
import type { TokenBudget } from '../types/core';

export const TOKEN_START = 5;
export const TOKEN_MAX = 10 as const;
export const MULTIPLIER_ROUNDING = 'floor' as const;

export function createTokenBudget(): TokenBudget {
  return { remaining: TOKEN_START, spent: 0, max: TOKEN_MAX };
}

export function canSpend(budget: TokenBudget, amount = 1): boolean {
  return budget.remaining >= amount;
}

export function spendToken(budget: TokenBudget, amount = 1): TokenBudget {
  if (!canSpend(budget, amount)) return budget;
  return {
    ...budget,
    remaining: budget.remaining - amount,
    spent: budget.spent + amount,
  };
}

export function earnToken(budget: TokenBudget, earnPotential: number, domainMultiplier: number): TokenBudget {
  const earned = Math.floor(earnPotential * domainMultiplier); // §3.5 floor rounding
  const newRemaining = Math.min(budget.remaining + earned, TOKEN_MAX);
  return {
    ...budget,
    remaining: newRemaining,
  };
}

