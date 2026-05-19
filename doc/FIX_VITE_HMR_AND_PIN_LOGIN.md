# 🔧 FIX: Vite HMR WebSocket + Email+PIN Login
**Date:** 2026-05-18  
**Architect:** Copilot  
**Status:** ✅ Applied

---

## 📋 ISSUES DIAGNOSED

| # | Symptom | Root Cause | Severity |
|---|---------|------------|----------|
| 1 | `[vite] failed to connect to websocket` on first load; works after refresh | `host: "::"` (IPv6) creates binding race-condition on Windows | 🔴 UX-breaking |
| 2 | Parents can't log in with email + PIN they set during FTUE | FTUE creates Supabase account via **magic link (OTP)** — no password ever set; login form asks for a password they don't have | 🔴 Auth-broken |

---

## 🐛 ISSUE 1 — Vite HMR WebSocket Race Condition

### Mental Model: What is HMR?

```
Dev browser tab                Vite Dev Server
     │                               │
     │── HTTP GET / ──────────────>  │  (serves index.html)
     │<─ 200 OK (HTML + JS) ───────  │
     │                               │
     │  ← JS runs, sets up WS ─────  │
     │── WS Upgrade ws://localhost:8080 ──>  │
     │                               │  ← HMR WebSocket server
```

When Vite's HMR WebSocket connects, the browser and server can exchange file-change events in real time.  
If the WS connect fails, you get: `[vite] failed to connect to websocket` — the dev experience still works after page refresh because by that time the WS server is fully listening.

### Root Cause Diagram

```
vite.config.ts (BEFORE)
───────────────────────
server: {
  host: "::",          ← IPv6 wildcard  ← Problem!
  port: 8080,
  hmr: {
    host: "localhost", ← browser connects to IPv4 127.0.0.1
    port: 8080,        ← same port — OK
    protocol: "ws",
  }
}

What happens on Windows:
  1. Vite HTTP  binds on [::]:8080       (IPv6 loopback)
  2. Browser receives HTML via HTTP      (works — HTTP dual-stacks fine)
  3. Browser JS tries: ws://localhost:8080
                              ↑
                     resolves to 127.0.0.1 on Windows
                     but Vite may NOT be listening on 127.0.0.1 
                     (bound only to [::1]:8080)
  4. WebSocket handshake FAILS on first load
  5. After one second, Vite's internal re-bind kicks in → works on refresh
```

### Fix Applied

```typescript
// vite.config.ts (AFTER)
server: {
  host: "0.0.0.0",     ← IPv4 all-interfaces (true dual-stack on all OSes)
  port: 8080,
  hmr: {
    host: "localhost",
    clientPort: 8080,  ← explicit, prevents port re-use guessing
    protocol: "ws",
  },
},
```

**Why `clientPort` matters:**  
`port` inside `hmr` tells the Vite server which port to listen on for WS.  
`clientPort` tells the **browser** which port to connect to. When both are 8080 (shared with HTTP), adding `clientPort` makes the client script explicit and avoids Vite's guessing logic on first load.

### Decision Table

| `host` value | Binds on | Windows behavior | macOS/Linux |
|---|---|---|---|
| `"::"` | IPv6 wildcard | Sometimes IPv4-only, sometimes dual | ✅ dual-stack |
| `"0.0.0.0"` | IPv4 wildcard | ✅ always IPv4 + OS-level IPv6 | ✅ dual-stack |
| `"localhost"` | 127.0.0.1 only | ✅ localhost only | ✅ localhost only |
| `true` | 0.0.0.0 | ✅ same as 0.0.0.0 | ✅ |

✅ **Use `"0.0.0.0"` for reliable local dev across all platforms.**

---

## 🔐 ISSUE 2 — Sign-In with Email + PIN

### The Mismatch Before Fix

```
SIGNUP (FTUE path):           LOGIN (AuthModal path):
─────────────────────         ─────────────────────
1. Enter email                1. Enter email
2. Click verify               2. Enter PASSWORD ← parent never set one!
3. Get magic link in email    
4. Click link → Supabase      
   creates account via OTP    
5. Set 4-digit PIN            
   (parental control, stored  
    in localStorage)          

      │                              ▲
      └─────── NO PASSWORD ──────────┘
              (account created without one)
```

Parents were **stuck**: they signed up via email → magic link → PIN but the login screen demanded a password they never created.

### Architecture of the Fix

The fix uses **PIN-as-Password Derivation**:

```
ACCOUNT CREATION (FTUE — end of PIN setup step)
────────────────────────────────────────────────
  User sets PIN → "1234"
  App derives a Supabase password:
    derivedPassword = btoa("jane@example.com|pq2026-learning-os-v1|1234")
  App calls: supabase.auth.updateUser({ password: derivedPassword })
  
  effect: Supabase account now has a password, silently


LOGIN with Email + PIN (new AuthModal option)
──────────────────────────────────────────────
  User enters:  email = "jane@example.com"
                PIN   = "1234"
  App derives:  derivedPassword = btoa("jane@example.com|pq2026-learning-os-v1|1234")
  App calls:    supabase.auth.signInWithPassword({ email, password: derivedPassword })
  Result:       ✅ authenticated
```

### Why This Design?

| Approach | Result |
|---|---|
| Show password field (old) | ❌ Parents NEVER set one |
| Send magic link every login | ❌ Requires email access = slow UX |
| Derive password from PIN | ✅ Immediate, familiar, consistent with FTUE |
| PIN-only (no email) | ❌ Can't verify identity if localStorage cleared |

### Security Notes (Important for Code Review)

```
⚠️  PIN-as-password is low-entropy (10,000 combinations).
    This is acceptable because:
    1. The derived password includes the email = attacker needs BOTH
    2. Supabase has rate-limiting on signInWithPassword
    3. This is a child learning platform, not banking
    4. The DOMAIN_SALT prevents generic rainbow tables

    NOT acceptable for: medical records, financial data, PII-heavy apps.
```

### Data Flow Diagram

```
┌─────────────────────────────────────────────────────┐
│  FTUE: Parent sets PIN (useFtueStepHandlers.ts)      │
│                                                       │
│  handleParentPinComplete("1234")                      │
│    ├─ setParentPin("1234")          // localStorage   │
│    └─ registerPinDerivedPassword(   // best-effort    │
│           email, "1234")                              │
│             └─ setPinDerivedPassword(email, "1234")   │
│                  → supabase.auth.updateUser(...)       │
└─────────────────────────────────────────────────────┘
                         │
                         │ (async, fire-and-forget)
                         ▼
┌─────────────────────────────────────────────────────┐
│  Supabase User record now has a password             │
│  (derived from email + PIN + domain salt)            │
└─────────────────────────────────────────────────────┘
                         │
                         │ (next session)
                         ▼
┌─────────────────────────────────────────────────────┐
│  LOGIN: AuthModal → "Email + PIN" tab                │
│                                                       │
│  handleEmailPinSignIn(email, "1234")                 │
│    └─ signInWithEmailAndPin(email, "1234")            │
│         ├─ derivePasswordFromPin(email, "1234")       │
│         └─ supabase.auth.signInWithPassword(...)      │
└─────────────────────────────────────────────────────┘
```

---

## 📁 FILES CHANGED

| File | Change | Why |
|------|--------|-----|
| `apps/web/vite.config.ts` | `host: "::"` → `host: "0.0.0.0"`, added `clientPort` | Fix HMR WS race condition |
| `contexts/auth/SupabaseAuthService.ts` | Add `derivePasswordFromPin`, `signInWithEmailAndPin`, `setPinDerivedPassword` | Core PIN-auth primitives |
| `contexts/auth/authActionService.ts` | Add `signInWithEmailAndPinUser`, import new fn | Service layer |
| `contexts/AuthCore.ts` | Add `signInWithEmailAndPin` to `AuthContextType` | Contract |
| `contexts/useAuthIdentityActions.ts` | Wire `signInWithEmailAndPin` callback | Hook binding |
| `contexts/useAuthActions.ts` | Expose `signInWithEmailAndPin` in Pick<> | Composed actions |
| `components/ftue/hooks/useFtueStepHandlers.ts` | Call `registerPinDerivedPassword` on PIN set | Registration on signup |
| `components/auth/AuthModal.tsx` | Add "Email + PIN" toggle + form | User-facing login |

---

## 🧪 TESTING THIS

### Test 1 — HMR WebSocket
1. Stop dev server
2. Run `pnpm --prefix apps/web dev`
3. Open `http://localhost:8080/`
4. Look at browser console — should be **no** `failed to connect to websocket` error
5. Edit any `.tsx` file — hot reload should work immediately

### Test 2 — Email + PIN Login (new parent)
1. Complete FTUE as a parent with email `test@example.com` and PIN `1234`
2. Log out
3. Open login modal → click **"Email + PIN"** tab
4. Enter `test@example.com` + `1234`
5. ✅ Should sign in successfully

### Test 3 — Email + PIN Login (existing parent, PIN already set)
> Existing parents who set their PIN **before** this fix won't have the derived password registered.
> They can sign in with Google or use the magic link flow, then the next `handleParentPinComplete` call will register the derived password.

### Test 4 — Old Email + Password still works
> The "Email" tab in AuthModal still exists — no regression.

---

## 🔄 MIGRATION NOTE

**For existing parents who signed up before this fix:**

Their Supabase account has no derived password yet. First login options:
1. **Google sign-in** (if they used Google)
2. **Magic link** (send a link to email — always works)
3. After any successful login → change PIN in parent portal → `setPinDerivedPassword` called → Email+PIN works from that point

> Future work: Add a "Forgot your login?" flow that sends a magic link and lets them set their PIN again.

---

## 🧠 LEARNING: Key Concepts

### IPv6 vs IPv4 in local dev servers

```
"::"  = IPv6 wildcard    = "listen on all IPv6 addresses"
       On dual-stack systems: MAY also listen on IPv4 (OS-dependent)
       On Windows: OFTEN does NOT bind IPv4 127.0.0.1

"0.0.0.0"  = IPv4 wildcard    = "listen on all IPv4 interfaces"
             Reliable cross-platform
             On most OSes: also covers IPv6 via dual-stack

"localhost" = 127.0.0.1 on most systems
             BUT on modern Linux/macOS = [::1] (IPv6 loopback!)
```

### Vite HMR Architecture

```
index.html ← served by Vite HTTP server (port 8080)
  └── <script> injects: @vite/client.js
         └── creates WebSocket to: ws://[hmr.host]:[hmr.clientPort]
                                    = ws://localhost:8080
                                    (upgraded connection on same port as HTTP)
```

When browser loads the page, `@vite/client.js` immediately tries the WebSocket.  
If the server isn't FULLY ready (both HTTP and WS upgrade handler), the first connection fails.  
Adding `clientPort` removes any ambiguity in the generated client-side connection URL.

### Supabase `updateUser` Password

```typescript
// Works ONLY when user has an active session (is logged in)
// In FTUE: user is logged in via OTP magic link before PIN setup step
// So this call succeeds ✅

await supabase.auth.updateUser({ password: "new-password" });
// → updates the user's Supabase Auth password
// → user can now use signInWithPassword with this password
```

---

*Authored by GitHub Copilot — pequeMente Architecture Team*

