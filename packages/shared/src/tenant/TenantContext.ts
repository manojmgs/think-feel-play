// packages/shared/src/tenant/TenantContext.ts
// Tenant isolation for SaaS readiness — Phase 4

export interface TenantContext {
  readonly tenantId: string;
  readonly plan: 'free' | 'premium' | 'school' | 'enterprise';
  readonly enabledModules: readonly string[];
  readonly featureOverrides: Readonly<Record<string, boolean>>;
  readonly maxProfiles: number;
  readonly maxStorageMb: number;
}

/**
 * Default single-tenant context.
 * Used when multi-tenancy is not active — all existing deployments.
 */
export const DEFAULT_TENANT: TenantContext = {
  tenantId: 'default',
  plan: 'free',
  enabledModules: ['think-feel', 'logic-detectives'],
  featureOverrides: {},
  maxProfiles: 3,
  maxStorageMb: 50,
};

