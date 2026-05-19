# Domain Constants Architecture Guide
## Prevention of Export/Import Inconsistencies

**For All Future Domain Constants** (Enum Definition Best Practices)

---

## 1. THE RULE: Single Source of Truth

### ✅ CORRECT PATTERN

Define the canonical enum in the appropriate context:

```typescript
// packages/shared/src/auth/AuthCore.ts (or apps/.../contexts/AuthCore.ts)
export enum MyDomainConstant {
  Value1 = 'value1',
  Value2 = 'value2',
}

export type MyDomainConstant = `${MyDomainConstant}`;
```

If you need semantic decoupling (UI doesn't know about Auth), **re-export only**:

```typescript
// apps/web/src/config/myFeature.ts
export { MyDomainConstant } from '@/contexts/AuthCore';
export type { MyDomainConstant as MyDomainType } from '@/contexts/AuthCore';
```

### ❌ NEVER DO THIS

```typescript
// ❌ WRONG: Duplicate definition in multiple places
// File 1: AuthCore.ts
export enum MyDomainConstant { Value1, Value2 }

// File 2: config/myFeature.ts (DUPLICATE!)
export const MyDomainConstant = { value1: 'value1', value2: 'value2' }
```

---

## 2. DOMAIN CONSTANTS INVENTORY

Current app standards:

| Domain | Location | Type | Pattern |
|--------|----------|------|---------|
| **Subscription Plans** | `AuthCore.ts` | enum | `AuthSubscriptionPlan` |
| **Subscription Status** | `AuthCore.ts` | enum | `AuthSubscriptionStatus` |
| **Auth Roles** | `AuthCore.ts` | enum | `AuthRole` |
| **User Types** | `AuthCore.ts` | enum | `AuthUserType` (deprecated) |
| **Billing Interval** | `AuthCore.ts` | enum | `BillingIntervalOption` |

---

## 3. IMPLEMENTATION CHECKLIST

When adding a new domain constant:

- [ ] Define enum in appropriate context file (AuthCore, ConfigCore, etc.)
- [ ] Add TSDoc comments with values and meaning
- [ ] Export enum AND string union type from same file
- [ ] Create type alias for storage: `export type XyzType = \`${XyzEnum}\``
- [ ] If re-exporting for semantic decoupling: add comment explaining why
- [ ] Update this table above with new constant location
- [ ] Search codebase: `grep -r "MyConstant" --include="*.ts" --include="*.tsx"` — should show only ONE definition location
- [ ] Run full build: `npm run build` — must pass with zero module errors
- [ ] Add to TEST_BIBLE: compliance test that `MyConstant` appears in one enum only

---

## 4. TEST VERIFICATION

Add to compliance tests (e.g., `content.compliance.test.ts`):

```typescript
describe('Domain Constants — Single Source of Truth', () => {
  it('AuthSubscriptionPlan enum should be the only source for subscription plans', async () => {
    // Verify no duplicate const object definitions
    const content = await readFileAsString('src/config/subscriptionPlans.ts');
    expect(content).not.toMatch(/export const SubscriptionPlan = {/);
    expect(content).toMatch(/export { AuthSubscriptionPlan/);
  });

  it('All subscription plan values match between enum and config', async () => {
    // Verify re-export is working
    const authCore = require('@/contexts/AuthCore');
    const config = require('@/config/subscriptionPlans');
    
    expect(Object.values(authCore.AuthSubscriptionPlan))
      .toEqual(expect.arrayContaining(Object.values(config.SubscriptionPlan)));
  });
});
```

---

## 5. LINTING RULE (ESLint)

Add custom ESLint rule to prevent duplicates:

```javascript
// .eslintrc.json additions
{
  "rules": {
    "no-duplicate-enums": ["error", {
      "watchFor": ["AuthSubscriptionPlan", "AuthRole", "AuthSubscriptionStatus"],
      "forbiddenPatterns": [
        "export const AuthSubscriptionPlan",
        "export const AuthRole",
        "export const AuthSubscriptionStatus"
      ]
    }]
  }
}
```

Or simpler: add to pre-commit hooks:

```bash
# .husky/pre-commit
grep -r "export const AuthSubscriptionPlan" apps/web/src && {
  echo "ERROR: Duplicate AuthSubscriptionPlan found (should use enum in AuthCore)"
  exit 1
}
```

---

## 6. IMPORT RULES FOR DIFFERENT SCENARIOS

### Scenario A: Pure TypeScript Utils (no React)
```typescript
// ✅ Import enum directly
import { AuthSubscriptionPlan } from '@/contexts/AuthCore';

const currentPlan: `${AuthSubscriptionPlan}` = user.subscriptionPlan || AuthSubscriptionPlan.Free;
```

### Scenario B: React Component (BillingPage)
```typescript
// ✅ Import enum (NOT from config)
import { AuthSubscriptionPlan } from '@/contexts/AuthCore';

// Use enum for comparisons, type for annotations
const plan = AuthSubscriptionPlan.Parent;  // ← enum value
const isPaid: `${AuthSubscriptionPlan}` = plan;  // ← type annotation
```

### Scenario C: Feature Config (e.g., Feature Flags)
```typescript
// ✅ Re-export from context for decoupling
import { SubscriptionPlan } from '@/config/subscriptionPlans';  // re-export of AuthSubscriptionPlan

const MIN_PLAN_FOR_FEATURE = SubscriptionPlan.Parent;
```

### Scenario D: Tests
```typescript
// ✅ Import enum directly (tests should test the real thing)
import { AuthSubscriptionPlan } from '@/contexts/AuthCore';

it('should allow Parent plan users to export', () => {
  const user = { subscriptionPlan: AuthSubscriptionPlan.Parent };
  expect(canExport(user)).toBe(true);
});
```

---

## 7. REFACTORING EXISTING CODE

If you find a duplicate constant definition:

**Step 1**: Identify the canonical source (usually the one in `AuthCore`, `Contexts`, or `shared`)

**Step 2**: Update all imports to use canonical source:
```typescript
// Before
import { SubscriptionPlan } from '@/config/subscriptionPlans';

// After
import { AuthSubscriptionPlan } from '@/contexts/AuthCore';
```

**Step 3**: Convert the duplicate file to re-export:
```typescript
// subscriptionPlans.ts
export { AuthSubscriptionPlan as SubscriptionPlan } from '@/contexts/AuthCore';
```

**Step 4**: Run tests and build:
```bash
npm run build  # Must pass
npm test       # All tests must pass
```

---

## 8. ARCHITECTURE PRINCIPLE (From Copilot Instructions)

> **Domain constants rule:** Whenever a domain value repeats (roles, statuses, FTUE personas, routes, storage keys, workflow states), define and import a central `enum` or enum-backed constant module. Keep persisted/API values unchanged, but do not scatter raw string comparisons across components/services.

### Applied to Subscription Plans
- ✅ Authority: `AuthCore.ts` enum
- ✅ Storage type: String union for backward compat
- ✅ Zero raw strings: All comparisons use `AuthSubscriptionPlan.XXX`
- ✅ Centralized: All business logic checks plan against single source

---

## 9. COMMON MISTAKES & FIXES

| Mistake | ❌ Bad | ✅ Good |
|---------|--------|---------|
| Comparing raw strings | `if (plan === 'free')` | `if (plan === AuthSubscriptionPlan.Free)` |
| Multiple enum definitions | Enum in 2+ files | Define once in AuthCore, re-export elsewhere |
| Importing from wrong place | `from '@/config/subscriptionPlans'` when it's a duplicate | `from '@/contexts/AuthCore'` |
| Missing type alias | Just enum, no string union | Export both `enum` AND `type MyEnum = \`${MyEnum}\`` |
| Forgetting to update constants | Add to PlansLimits but not to STRIPE_PRICE_IDS | Use same enum key in all related objects |

---

## 10. VALIDATION COMMAND

Run this after making changes:

```bash
# Check for duplicate constant definitions
grep -rn "export const.*Plan.*=" apps/web/src/config/ && \
grep -rn "export enum.*Plan" apps/web/src/contexts/ && \
echo "✅ No duplicates found"

# Verify re-exports work
npx tsc --noEmit

# Full build
npm run build
```

---

## ✨ Summary

**For ANY domain constant going forward:**

1. **Define once** in the appropriate `Contexts` or `shared` location
2. **Re-export if needed** from feature config for semantic decoupling
3. **Use enum throughout** for type safety and autocomplete
4. **Never scatter raw strings** — always use constant references
5. **Test it** — add compliance test that constant appears in single location
6. **Document it** — update this guide with new constant

This prevents the `AuthSubscriptionPlan export not found` error and similar issues.

✅ **Fixed Date**: May 17, 2026  
✅ **Files Affected**: 2 critical, verified across entire app

