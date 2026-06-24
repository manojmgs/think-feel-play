# Storage Policy — PequeMente Platform

> **Last updated:** June 2026
> **Scope:** All client-side storage decisions across the platform
> **Audience:** Developers, Architects, QA, AI Agents (Copilot/GPT/Claude)

---

## 1. Core Principle

**One data item → One storage location → One source of truth.**

Never dual-write the same data to both localStorage and IndexedDB.
Never use IndexedDB as a fallback for localStorage flags.

---

## 2. Storage Comparison

| Attribute | localStorage | IndexedDB |
|---|---|---|
| **Size limit** | ~5–10 MB | Hundreds of MB+ |
| **API** | Synchronous | Asynchronous (Promise-based) |
| **Data type** | String only | Structured (objects, arrays, blobs) |
| **Main thread** | Blocks (but instant for small reads) | Non-blocking |
| **Cleared by** | Clear Site Data, user action, code | Clear Site Data, user action, code |
| **Private browsing** | Often restricted or ephemeral | Often restricted or ephemeral |
| **Best for** | Flags, tokens, small settings | Profiles, sessions, game state, large data |

---

## 3. What Goes Where

### 3.1 localStorage — Flags, Settings, Tiny State

Use localStorage for any value that:
- Is a **boolean flag** or **short string**
- Is read **before React renders** (route guards, redirects)
- Needs **synchronous** access (no loading state acceptable)
- Is **small** (under 1 KB)

#### Approved localStorage Keys

| Key | Type | Purpose |
|---|---|---|
| `pequemente_ftue_completed` | `"true"` / `null` | Whether FTUE has been completed |
| `pequemente_consent_accepted` | `"true"` / `null` | GDPR consent flag |
| `pequemente_language` | `"en"` / `"es"` | UI language preference |
| `pequemente_theme` | `"light"` / `"dark"` | Theme preference |
| `pequemente_last_profile_id` | UUID string | Last active child profile ID |
| `pequemente_parent_redirect` | URL string | Post-auth redirect target |
| `pequemente_active_view_context` | `"child-session"` / `"parent-dashboard"` / `"teacher-dashboard"` | Device UI/view preference only |
| `pequemente_dev_bypass` | `"true"` / `null` | Dev/test bypass flag |

#### Rules

- **Read is synchronous.** Safe to use in hooks, guards, and route decisions.
- **No loading state needed.** Value is available immediately.
- **null = not set = false.** Never treat null as "unknown" — treat it as the default/negative state.
- **Prefix all keys** with `pequemente_` to avoid collisions.

---

### 3.2 IndexedDB — Structured Data, Large Objects

Use IndexedDB for any value that:
- Is a **structured object** or **array**
- Is **large** (profiles, question sets, session state)
- Is read **after initial render** (loading/skeleton state is acceptable)
- Benefits from **indexed queries** or **transactions**

#### Approved IndexedDB Stores

| Store / Database | Purpose |
|---|---|
| `profiles` | Child player profiles (name, age, avatar, settings) |
| `demo-sessions` | Demo kid session state (answers, scores, progress) |
| `game-progress` | Per-profile, per-game progress and achievements |
| `offline-queue` | Answers and events waiting to sync to server |
| `content-cache` | Downloaded question sets and content packs |
| `session-state` | Active session metadata and timing |

#### Rules

- **Read is asynchronous.** Always show a loading/skeleton UI while reading.
- **Never use for route guards or redirects.** The async gap causes flicker and race conditions.
- **Transactions for multi-write.** When updating related data, use IndexedDB transactions.
- **Version your schema.** Use IndexedDB's built-in versioning for migrations.

---

## 4. Anti-Patterns — What NOT to Do

### ❌ 4.1 Dual-Write

```typescript
// BAD — same data in both stores
localStorage.setItem('ftue_completed', 'true');
await indexedDB.put('settings', { ftue_completed: true });
```

**Problem:** Two sources of truth. They will desync. Reads from one store
will contradict reads from the other.

**Fix:** Pick ONE store based on the rules above. Delete the other write.

---

### ❌ 4.2 IndexedDB Fallback for Flags

```typescript
// BAD — async fallback for a synchronous flag
function isFtueCompleted(): boolean {
  const local = localStorage.getItem('ftue_completed');
  if (local !== null) return local === 'true';
  // Fallback to IndexedDB — THIS IS THE BUG PATTERN
  return await indexedDB.get('settings', 'ftue_completed');
}
```

**Problem:** The IndexedDB fallback is async, so the function either:
- Blocks on await (breaks synchronous contract)
- Returns a Promise (breaks boolean consumers)
- Returns stale/wrong data from a previous session

**Fix:** localStorage is the single source of truth for flags. If localStorage
returns null, the answer is `false` (not completed). No fallback.

---

### ❌ 4.3 Large Objects in localStorage

```typescript
// BAD — structured data in localStorage
localStorage.setItem('profiles', JSON.stringify(profileArray));
```

**Problem:** Blocks the main thread during JSON.stringify/parse.
Hits the 5–10 MB limit with enough profiles. No indexing or querying.

**Fix:** Use IndexedDB for structured data.

---

### ❌ 4.4 Route Guards on Async Storage

```typescript
// BAD — route decision depends on async read
const Component = () => {
  const [profiles, setProfiles] = useState(null);
  useEffect(() => {
    indexedDB.getAll('profiles').then(setProfiles);
  }, []);

  if (profiles === null) return null; // BLANK SCREEN
  if (profiles.length === 0) return <Navigate to="/ftue" />;
  // ...
};
```

**Problem:** Between mount and IndexedDB resolution, the component
returns null → user sees a blank screen or flash of wrong content.

**Fix:** Use localStorage flags for route-level decisions (sync).
Use IndexedDB data only for content rendering (with loading state).

---

### ❌ 4.5 Inconsistent Clear Operations

```typescript
// BAD — clears one store but not the other
function logout() {
  localStorage.clear();
  // Forgot to clear IndexedDB → stale profiles remain
}
```

**Problem:** Orphan data in the uncleaned store causes ghost state
on next session.

**Fix:** All clear/reset operations must be atomic across both stores.

---

## 5. Correct Patterns

### ✅ 5.1 Flag Read (Synchronous)

```typescript
// GOOD — synchronous, single source, null = false
export function isFtueCompleted(): boolean {
  return localStorage.getItem('pequemente_ftue_completed') === 'true';
}

export function markFtueCompleted(): void {
  localStorage.setItem('pequemente_ftue_completed', 'true');
}

export function clearFtueCompleted(): void {
  localStorage.removeItem('pequemente_ftue_completed');
}
```

---

### ✅ 5.2 Data Read (Async with Loading State)

```typescript
// GOOD — async read with explicit loading state
const [profiles, setProfiles] = useState<Profile[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  profileStore.getAll()
    .then(setProfiles)
    .finally(() => setLoading(false));
}, []);

if (loading) return <LoadingSkeleton />;
if (profiles.length === 0) return <EmptyState />;
return <ProfileList profiles={profiles} />;
```

---

### ✅ 5.3 Route Guard (Synchronous Flag)

```typescript
// GOOD — route decision uses synchronous localStorage flag
const Index = () => {
  const ftueCompleted = isFtueCompleted();
  const profileCount = getProfileCount(); // also from localStorage

  if (!ftueCompleted && profileCount === 0) {
    return <Navigate to="/ftue" replace />;
  }

  // ... render normal content
};
```

---

### ✅ 5.4 Atomic Clear

```typescript
// GOOD — clears both stores atomically
export async function clearAllUserData(): Promise<void> {
  // 1. Clear all localStorage keys
  Object.keys(localStorage)
    .filter(key => key.startsWith('pequemente_'))
    .forEach(key => localStorage.removeItem(key));

  // 2. Clear all IndexedDB stores
  await profileStore.clear();
  await sessionStore.clear();
  await offlineQueue.clear();
  await gameProgressStore.clear();
}
```

---

### ✅ 5.5 Private Browsing Fallback

```typescript
// GOOD — in-memory fallback when localStorage is unavailable
const memoryFallback = new Map<string, string>();

function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    memoryFallback.set(key, value);
  }
}
```

**Never use IndexedDB as the fallback for localStorage.** Use an in-memory
Map instead. Data will not persist across tabs in private mode, but the app
will not crash or show wrong state.

---

## 6. Migration Checklist

When refactoring existing storage code to follow this policy:

- [ ] Identify every `localStorage.getItem` / `setItem` call
- [ ] Identify every IndexedDB read/write
- [ ] Check for dual-writes (same data in both stores)
- [ ] Check for async fallbacks on flag reads
- [ ] Check for large objects in localStorage
- [ ] Check for route guards depending on IndexedDB
- [ ] Check that clear/reset operations cover both stores
- [ ] Verify all localStorage keys use `pequemente_` prefix
- [ ] Verify all flag reads treat `null` as `false`/default
- [ ] Run full test suite after changes

---

## 7. AI Agent Instructions

When any AI agent (Copilot, GPT, Claude) works on storage-related code:

1. **Read this file first** before making any storage changes.
2. **Never introduce dual-writes** between localStorage and IndexedDB.
3. **Never add IndexedDB fallback** for boolean flags.
4. **Flags → localStorage. Data → IndexedDB.** No exceptions.
5. **Route guards must be synchronous.** If the guard needs data from
   IndexedDB, refactor to use a localStorage flag instead.
6. **All clear operations must be atomic** across both stores.
7. **Test with empty storage.** Always verify behavior after:
   ```javascript
   localStorage.clear();
   indexedDB.deleteDatabase('pequemente');
   ```

---

## 8. Decision Flowchart

```
Is the value a boolean flag or short string?
├── YES → Is it read before React renders or in a route guard?
│   ├── YES → localStorage (synchronous)
│   └── NO  → localStorage (still synchronous, simpler)
└── NO  → Is it a structured object, array, or large blob?
    ├── YES → IndexedDB (async, with loading state)
    └── NO  → localStorage (default for small values)

Is the value already in localStorage?
├── YES → Do NOT add an IndexedDB copy or fallback
└── NO  → Is it already in IndexedDB?
    ├── YES → Do NOT add a localStorage copy
    └── NO  → Choose ONE store using the rules above
```

---

## 9. Key Naming Convention

### localStorage
- Prefix: `pequemente_`
- Format: `pequemente_{domain}_{name}`
- Examples:
  - `pequemente_ftue_completed`
  - `pequemente_consent_accepted`
  - `pequemente_language`
  - `pequemente_last_profile_id`

### IndexedDB
- Database name: `pequemente`
- Store names: lowercase, hyphenated
- Examples:
  - `profiles`
  - `demo-sessions`
  - `game-progress`
  - `offline-queue`

---

## 10. Enforcement

- **Code review:** Any PR touching storage must reference this policy.
- **AI agents:** Must read this file before modifying storage code.
- **Tests:** Storage-dependent tests must clear both stores in `beforeEach`.
- **QA:** Fresh-user flow must be tested after full storage clear.
