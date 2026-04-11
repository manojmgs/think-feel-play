# 🏗️ Platform Kernel (`_platform/`)

The shared architectural layer that all game modules depend on.

## Rules

1. **`ports/`** — Interface-only. Zero implementations. Zero runtime code.
2. **`interfaces/`** — Module contract interfaces (Strategy, Template Method). Interface-only.
3. **`types/`** — Shared value objects and enums. Minimal runtime helpers (pure functions only).
4. **`registry/`** — Module manifest type + `ModuleRegistry` singleton (Factory pattern).
5. **`infra/`** — Concrete adapters that implement ports. Modules should NOT import these directly; inject via dependency inversion.
6. **`__tests__/`** — Tests for registry, adapters, and type helpers.

## Design Patterns Applied

| Pattern | Where |
|---------|-------|
| **Strategy** | `IQuestionEngine`, `IEvaluator`, `IReflectionGate`, `IMasteryTracker` |
| **Factory** | `ModuleRegistry.create()` / lazy component loading |
| **Observer** | `IEventBusPort` → `InMemoryEventBus` |
| **Adapter** | `BrowserLocalStorageAdapter`, `SystemClockAdapter`, `AnalyticsAdapter` |
| **State** | `IReflectionGate.reduce()` — pure state machine |
| **Template Method** | `IGameModule` — every module implements the same lifecycle |

## How Modules Register

Each module folder has a `manifest.ts`:

```typescript
import type { ModuleManifest } from '../_platform/registry/ModuleManifest';
import { ModuleRegistry } from '../_platform/registry/ModuleRegistry';

export const myManifest: ModuleManifest = {
  id: 'my-module',
  name: 'My Module',
  // ...
  component: () => import('./ui/MyModule'),
};

ModuleRegistry.register(myManifest);
```

## Test Doubles

Import from `_platform/infra/testDoubles.ts`:

- `InMemoryStorageAdapter` — replaces `BrowserLocalStorageAdapter`
- `FakeClockAdapter` — replaces `SystemClockAdapter`
- `SpyAnalyticsAdapter` — records events for assertion

