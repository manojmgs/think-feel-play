import { describe, it, expect } from 'vitest';
import { TenantScopeMixin } from '../TenantScopedRepository';

// Concrete class extending the mixin for testing
class TestRepo extends TenantScopeMixin {
  getWhere(): Record<string, string> {
    return this.tenantWhere();
  }
}

describe('TenantScopeMixin', () => {
  it('returns empty object when no tenant scope is set', () => {
    const repo = new TestRepo();
    expect(repo.getTenantScope()).toBeNull();
    expect(repo.getWhere()).toEqual({});
  });

  it('setTenantScope sets tenant and tenantWhere returns scoped query', () => {
    const repo = new TestRepo();
    repo.setTenantScope('school-42');
    expect(repo.getTenantScope()).toBe('school-42');
    expect(repo.getWhere()).toEqual({ tenant_id: 'school-42' });
  });

  it('tenant scope can be changed', () => {
    const repo = new TestRepo();
    repo.setTenantScope('tenant-a');
    expect(repo.getWhere()).toEqual({ tenant_id: 'tenant-a' });

    repo.setTenantScope('tenant-b');
    expect(repo.getWhere()).toEqual({ tenant_id: 'tenant-b' });
  });
});

