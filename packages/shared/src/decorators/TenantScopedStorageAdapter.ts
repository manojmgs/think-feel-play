// packages/shared/src/decorators/TenantScopedStorageAdapter.ts
// Adapter + Decorator (GoF) — namespaces all storage keys by tenant ID
// Prevents cross-tenant data leakage in SaaS mode

import type { IStoragePort } from '../ports/IStoragePort';

export class TenantScopedStorageAdapter implements IStoragePort {
  constructor(
    private readonly inner: IStoragePort,
    private readonly tenantId: string,
  ) {}

  private scopedKey(key: string): string {
    return `${this.tenantId}::${key}`;
  }

  getItem(key: string): string | null {
    return this.inner.getItem(this.scopedKey(key));
  }

  setItem(key: string, value: string): void {
    this.inner.setItem(this.scopedKey(key), value);
  }

  removeItem(key: string): void {
    this.inner.removeItem(this.scopedKey(key));
  }
}

