/**
 * Tenant Middleware — Resolves tenant context from request
 *
 * Reads tenant identity from:
 *   1. x-tenant-id header (API clients / school dashboard)
 *   2. JWT custom claim (future: Firebase custom claims)
 *   3. Falls back to DEFAULT_TENANT (single-tenant mode)
 *
 * Stores the resolved TenantContext on req.tenant for downstream use.
 * Repositories can read req.tenant.tenantId to scope queries.
 */

import type { Request, Response, NextFunction } from 'express';
import { DEFAULT_TENANT, type TenantContext } from '@pequemente/shared/tenant/TenantContext';

// Extend Express Request to include tenant context
declare module 'express-serve-static-core' {
  interface Request {
    tenant?: TenantContext;
  }
}

/**
 * Middleware factory.
 * @param resolveTenant - Optional async resolver for custom logic (e.g., DB lookup by tenantId).
 *   If not provided, returns DEFAULT_TENANT with the header-derived tenantId.
 */
export function tenantMiddleware(
  resolveTenant?: (tenantId: string) => Promise<TenantContext | null>,
) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const headerTenantId = req.headers['x-tenant-id'] as string | undefined;

      if (!headerTenantId) {
        // Single-tenant mode — use default
        req.tenant = DEFAULT_TENANT;
        return next();
      }

      // If a custom resolver is provided, use it
      if (resolveTenant) {
        const resolved = await resolveTenant(headerTenantId);
        req.tenant = resolved ?? { ...DEFAULT_TENANT, tenantId: headerTenantId };
      } else {
        // Simple mode — trust the header, use default plan
        req.tenant = { ...DEFAULT_TENANT, tenantId: headerTenantId };
      }

      next();
    } catch (error) {
      // Non-blocking: fall back to default tenant on error
      console.warn('[TenantMiddleware] Failed to resolve tenant, using default:', error);
      req.tenant = DEFAULT_TENANT;
      next();
    }
  };
}

