import { describe, it, expect, beforeEach } from 'vitest';
import { TenantConfigService } from '../TenantConfigService';
import type { TenantContext } from '../TenantContext';
import { DEFAULT_TENANT } from '../TenantContext';

function makeTenant(overrides: Partial<TenantContext> = {}): TenantContext {
  return { ...DEFAULT_TENANT, ...overrides };
}

describe('TenantConfigService', () => {
  let service: TenantConfigService;

  beforeEach(() => {
    service = new TenantConfigService();
  });

  it('resolve() returns system + plan defaults merged (free tier)', () => {
    const config = service.resolve(makeTenant({ plan: 'free' }));
    expect(config.maxQuestionsPerSession).toBe(10);
    expect(config.maxDifficulty).toBe('medium');
    expect(config.enabledPillars).toEqual(['EQ', 'LOGIC']);
  });

  it('plan-tier escalation: premium gets all pillars', () => {
    const config = service.resolve(makeTenant({ plan: 'premium' }));
    expect(config.maxQuestionsPerSession).toBe(20);
    expect(config.maxDifficulty).toBe('expert');
    expect(config.enabledPillars).toEqual(['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC']);
  });

  it('setOverrides() for tenant takes precedence over plan defaults', () => {
    service.setOverrides('tenant-x', { maxQuestionsPerSession: 99, maxDifficulty: 'hard' });
    const config = service.resolve(makeTenant({ tenantId: 'tenant-x', plan: 'free' }));
    expect(config.maxQuestionsPerSession).toBe(99);
    expect(config.maxDifficulty).toBe('hard');
    // Pillars still come from plan (free) since not overridden
    expect(config.enabledPillars).toEqual(['EQ', 'LOGIC']);
  });

  it('featureFlags 3-layer merge: system → plan → tenant → context overrides', () => {
    service.setOverrides('tenant-y', { featureFlags: { customFeature: true } });
    const tenant = makeTenant({
      tenantId: 'tenant-y',
      plan: 'premium',
      featureOverrides: { contextFlag: true },
    });
    const config = service.resolve(tenant);
    expect(config.featureFlags).toHaveProperty('customFeature', true);
    expect(config.featureFlags).toHaveProperty('contextFlag', true);
  });

  it('isFeatureEnabled() and isPillarEnabled() helpers', () => {
    service.setOverrides('t1', { featureFlags: { darkMode: true } });
    const tenant = makeTenant({ tenantId: 't1', plan: 'premium' });

    expect(service.isFeatureEnabled(tenant, 'darkMode')).toBe(true);
    expect(service.isFeatureEnabled(tenant, 'nonExistent')).toBe(false);
    expect(service.isPillarEnabled(tenant, 'TECH')).toBe(true);

    const freeTenant = makeTenant({ plan: 'free' });
    expect(service.isPillarEnabled(freeTenant, 'TECH')).toBe(false);
  });

  it('constructor defaultFeatureFlags are injected into resolve() output', () => {
    const serviceWithDefaults = new TenantConfigService({
      defaultFeatureFlags: { competitions: true, payments: true, betaTesting: false },
    });
    const config = serviceWithDefaults.resolve(makeTenant({ plan: 'free' }));
    expect(config.featureFlags).toHaveProperty('competitions', true);
    expect(config.featureFlags).toHaveProperty('payments', true);
    expect(config.featureFlags).toHaveProperty('betaTesting', false);
  });

  it('tenant overrides take priority over defaultFeatureFlags', () => {
    const serviceWithDefaults = new TenantConfigService({
      defaultFeatureFlags: { competitions: true },
    });
    serviceWithDefaults.setOverrides('t2', { featureFlags: { competitions: false } });
    const config = serviceWithDefaults.resolve(makeTenant({ tenantId: 't2' }));
    expect(config.featureFlags).toHaveProperty('competitions', false);
  });
});

