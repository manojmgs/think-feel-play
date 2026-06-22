/**
 * Tenant-Scoped Repository Base
 *
 * Wraps any repository to automatically scope queries by tenant_id.
 * GoF Decorator pattern — the caller doesn't know tenant isolation is happening.
 *
 * Usage:
 *   const scopedUserRepo = new TenantScopedRepository(userRepo, tenant.tenantId);
 *   // All queries now include WHERE tenant_id = ?
 */

export interface TenantScopedQuery {
  tenant_id?: string;
}

/**
 * Generic tenant scoping wrapper.
 * Each concrete repository adapter handles tenant_id in its Sequelize queries.
 * This type provides the contract.
 */
export interface ITenantAware {
  /** Scope all subsequent operations to this tenant. */
  setTenantScope(tenantId: string): void;
  /** Get the current tenant scope. */
  getTenantScope(): string | null;
}

/**
 * Mixin that adds tenant scoping to any class.
 */
export class TenantScopeMixin implements ITenantAware {
  private tenantId: string | null = null;

  setTenantScope(tenantId: string): void {
    this.tenantId = tenantId;
  }

  getTenantScope(): string | null {
    return this.tenantId;
  }

  /**
   * Get the WHERE clause addition for tenant scoping.
   * Returns {} if no tenant is set (single-tenant mode).
   */
  protected tenantWhere(): Record<string, string> {
    return this.tenantId ? { tenant_id: this.tenantId } : {};
  }
}

