/**
 * Tenant Config Service — Merges configuration layers
 *
 * Priority: tenantOverrides → planDefaults → systemDefaults → appDefaults (featureFlags)
 *
 * Each tenant can override:
 *   - Difficulty caps
 *   - Max questions per session
 *   - Enabled skill pillars
 *   - Feature flags
 *   - Branding (future)
 *
 * App bootstrap passes DEFAULT_FEATURE_FLAGS from @pequemente/config
 * via constructor, keeping this package decoupled from config.
 */

import type { TenantContext } from './TenantContext';

export interface TenantConfigOverrides {
  readonly maxQuestionsPerSession?: number;
  readonly maxDifficulty?: string;
  readonly enabledPillars?: readonly string[];
  readonly featureFlags?: Readonly<Record<string, boolean>>;
  readonly sessionTimeLimitMs?: number;
  readonly spacingMultiplier?: number;
  readonly customBranding?: {
    readonly logoUrl?: string;
    readonly primaryColor?: string;
    readonly appName?: string;
  };
}

const PLAN_DEFAULTS: Record<TenantContext['plan'], Partial<TenantConfigOverrides>> = {
  free: {
    maxQuestionsPerSession: 10,
    maxDifficulty: 'medium',
    enabledPillars: ['EQ', 'LOGIC'],
  },
  premium: {
    maxQuestionsPerSession: 20,
    maxDifficulty: 'expert',
    enabledPillars: ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'],
  },
  school: {
    maxQuestionsPerSession: 25,
    maxDifficulty: 'expert',
    enabledPillars: ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'],
  },
  enterprise: {
    maxQuestionsPerSession: 50,
    maxDifficulty: 'expert',
    enabledPillars: ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'],
  },
};

const SYSTEM_DEFAULTS: Required<TenantConfigOverrides> = {
  maxQuestionsPerSession: 10,
  maxDifficulty: 'medium',
  enabledPillars: ['EQ', 'LOGIC'],
  featureFlags: {},
  sessionTimeLimitMs: 0,
  spacingMultiplier: 2.0,
  customBranding: {},
};

export interface TenantConfigServiceOptions {
  /** App-level default feature flags (from @pequemente/config). */
  readonly defaultFeatureFlags?: Readonly<Record<string, boolean>>;
}

export class TenantConfigService {
  private readonly overrides: Map<string, TenantConfigOverrides> = new Map();
  private readonly defaultFeatureFlags: Readonly<Record<string, boolean>>;

  constructor(options: TenantConfigServiceOptions = {}) {
    this.defaultFeatureFlags = options.defaultFeatureFlags ?? {};
  }

  /**
   * Set overrides for a specific tenant.
   */
  setOverrides(tenantId: string, overrides: TenantConfigOverrides): void {
    this.overrides.set(tenantId, overrides);
  }

  /**
   * Resolve the final config for a tenant.
   * Merge order: system → app defaults → plan → tenant overrides → context overrides
   */
  resolve(tenant: TenantContext): Required<TenantConfigOverrides> {
    const planDefaults = PLAN_DEFAULTS[tenant.plan] ?? {};
    const tenantOverrides = this.overrides.get(tenant.tenantId) ?? {};

    return {
      ...SYSTEM_DEFAULTS,
      ...planDefaults,
      ...tenantOverrides,
      featureFlags: {
        ...SYSTEM_DEFAULTS.featureFlags,
        ...this.defaultFeatureFlags,
        ...(planDefaults.featureFlags ?? {}),
        ...(tenantOverrides.featureFlags ?? {}),
        ...tenant.featureOverrides,
      },
    } as Required<TenantConfigOverrides>;
  }

  /**
   * Check if a feature is enabled for a tenant.
   */
  isFeatureEnabled(tenant: TenantContext, flag: string): boolean {
    const config = this.resolve(tenant);
    return config.featureFlags[flag] ?? false;
  }

  /**
   * Check if a skill pillar is enabled for a tenant.
   */
  isPillarEnabled(tenant: TenantContext, pillar: string): boolean {
    const config = this.resolve(tenant);
    return config.enabledPillars.includes(pillar);
  }
}
