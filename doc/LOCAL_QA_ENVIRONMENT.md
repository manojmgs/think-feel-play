# Windows Developer & Manual QA Guide

Use this guide to run and manually test the real PequeMente stack locally:

```text
Rancher Desktop → official Supabase CLI
official Vercel CLI → real api/* functions → Vite React app
```

This setup uses real authentication, RLS, consent records, FTUE state, Parent
PIN verification, and cloud profile reads. It does not use production
credentials, fake-login switches, auth bypasses, or localStorage hacks.

## 1. What you need

1. **Rancher Desktop is running with Docker enabled.**
   - Why: `supabase start` runs the official local Supabase containers.
   - Check:

     ```powershell
     docker info
     ```

   - Expected: the command prints server information and exits without an
     engine/daemon connection error.

2. **Node.js, pnpm, Supabase CLI, and Vercel CLI are available.**
   - Why: the web app and official CLIs use the repository's Node toolchain.
   - Check:

     ```powershell
     node --version
     pnpm --version
     npx supabase --version
     npx vercel --version
     ```

3. **Windows file symlinks are permitted.**
   - Why: Vercel's builder cache creates package file symlinks during startup.
   - Open **Windows Settings > System > For developers**, enable
     **Developer Mode**, and open a new PowerShell window.
   - Verify before starting QA:

     ```powershell
     node -e "require('fs').symlinkSync('.env.example', process.env.TEMP + '/pequemente-link-test', 'file'); require('fs').rmSync(process.env.TEMP + '/pequemente-link-test')"
     ```

   - Expected: no output and exit code 0. If this reports `EPERM`, Vercel
     cannot work from the current terminal. Enable Developer Mode or run
     PowerShell as Administrator.

4. **Dependencies are installed.**
   - Why: the root script and Vercel functions use the checked-in lockfile.
   - Run once from the repository root:

     ```powershell
     corepack pnpm install --frozen-lockfile
     ```

## 2. First-time local environment setup

### Step 1 — Start Rancher Desktop

Start Rancher Desktop and wait until its container engine reports ready.

**Why:** Supabase's database, Auth, REST API, Studio, and Mailpit run through
the Rancher Docker engine.

### Step 2 — Start or reset local Supabase

For a clean first run or before a fresh QA round:

```powershell
pnpm local:db:reset
```

For a normal startup after the database already exists:

```powershell
pnpm local:db:start
```

**Why:**

- `start` starts the official local Supabase services.
- `reset` recreates the database, applies every migration, and runs
  `supabase/seed.sql`.
- Resetting gives each manual QA round the same parent, consent, PIN, and
  child profiles.

**Expected:** the command finishes successfully and prints local URLs for
Studio, Mailpit, the REST API, and the database.

### Step 3 — Start the real app and API functions

Desktop/laptop:

```powershell
pnpm local:qa
```

iPhone or another device on the same LAN:

```powershell
pnpm local:qa:lan
```

**Why:** this starts official `vercel dev --local`, Vite, and the real
`api/*` Vercel Functions. The launcher reads local Supabase values from
`npx supabase status -o env`; no `.env.local` copy is required.

**Expected:**

- Desktop: `http://127.0.0.1:3000`
- LAN: `http://<Windows-LAN-IP>:3000`

Keep this terminal open while testing.

## 3. Local QA account and fixtures

| Item | Value |
|---|---|
| Parent email | `qa-parent@pequemente.local` |
| Parent password | `PequeMenteLocalQA!2026` |
| Parent PIN | `1234` |
| Maya | Age 8; `8-10`; English preference; EN → ES testing |
| Leo | Age 9; `8-10`; Spanish preference; ES → EN and sibling isolation |
| Mailpit | `http://127.0.0.1:55424` |
| Supabase Studio | `http://127.0.0.1:55423` |

These values are local-only and are recreated after `pnpm local:db:reset`.
They do not exist in production.

## 4. Manual QA: core authentication and parent flow

Record **PASS**, **FAIL**, browser, device, and a screenshot/console error for
each failed step.

### Test A — Parent login with real Auth

1. Open `http://127.0.0.1:3000` in a private browser window.
2. Enter the QA parent email and password.
3. Complete sign-in.

**Why:** this verifies the browser talks to local Supabase Auth rather than a
mock account or localStorage identity.

**Expected:**

- Login succeeds without an auth-bypass warning.
- The authenticated parent context appears.
- Refreshing the page retains the authenticated session.

### Test B — Parent PIN protection

1. Navigate to a Parent Dashboard action protected by the Parent PIN.
2. Enter an intentionally incorrect PIN.
3. Confirm access remains blocked.
4. Enter `1234`.

**Why:** the PIN is checked through the real Parent PIN API and its production
PBKDF2 verification path.

**Expected:**

- The incorrect PIN does not unlock the dashboard.
- `1234` unlocks the parent-only surface.
- No raw PIN appears in browser storage, network responses, or the URL.

### Test C — Parent Dashboard profile isolation

1. Unlock the Parent Dashboard.
2. Confirm exactly two active child profiles are displayed: Maya and Leo.
3. Open Maya and note her language/profile state.
4. Return to the dashboard and open Leo.
5. Start an activity for Leo and then switch back to Maya.

**Why:** this checks real RLS ownership, sibling switching, and protection
against one child's state leaking into another child's session.

**Expected:**

- Only Maya and Leo appear for this parent.
- Maya retains her English-oriented state.
- Leo retains his Spanish-oriented state.
- A language/session/progress action from Leo does not appear under Maya.

## 5. Manual QA: FTUE and signup email

### Test D — Completed seeded FTUE

1. Sign in with the QA parent in a fresh private window.
2. Verify the parent is not incorrectly sent backward to completed FTUE steps.

**Why:** the seed includes completed parent FTUE, accepted essential consent,
PIN state, and existing child profiles.

**Expected:**

- The app recognizes FTUE as complete.
- Consent does not become the localStorage source of truth.
- The normal authenticated parent destination is available.

### Test E — New signup and Mailpit

1. Start from a fresh private window.
2. Begin the normal FTUE/signup flow with a new, unique local email.
3. Open `http://127.0.0.1:55424`.
4. Complete any local confirmation link from Mailpit.
5. Continue the normal flow.

**Why:** Mailpit is Supabase Auth's official local email sink, so confirmation
and recovery can be tested without external email or production accounts.

**Expected:**

- The email arrives in Mailpit.
- The link points to the local app/Auth environment.
- No real external email is sent.
- The new flow still depends on cloud consent and the real auth session.

## 6. Manual QA: real `/api/*` functions

### Test F — Browser network check

1. Open browser Developer Tools and select **Network**.
2. Sign in and perform one protected action, such as verifying the Parent PIN
   or loading parent profile data.
3. Filter by `/api/`.
4. Confirm each relevant request includes the real user token.
5. Confirm unauthorized requests remain rejected when the token is removed or
   expired.

**Why:** this validates Vercel Functions, not only direct browser-to-Supabase
reads.

**Expected:**

- Authenticated requests return successful responses.
- Missing/invalid auth returns `401` or the documented authorization error.
- Responses are not served from an auth-bypass path.

## 7. Manual QA: iPhone Safari over LAN

### Step 1 — Put Windows and iPhone on the same trusted Wi-Fi

**Why:** LAN QA requires a direct route between the devices.

### Step 2 — Find the Windows Wi-Fi address

```powershell
Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
  Select-Object InterfaceAlias, IPAddress
```

**Why:** `127.0.0.1` always means the iPhone itself. Safari must use the
Windows machine's private LAN address.

### Step 3 — Allow the app and local Supabase API

Run in an **Administrator** PowerShell:

```powershell
New-NetFirewallRule -DisplayName 'PequeMente Local QA (TCP 3000,55421)' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3000,55421 -Profile Private
```

**Why:** the app uses port `3000`; the browser Supabase client uses port
`55421`.

### Step 4 — Start the LAN stack

```powershell
pnpm local:qa:lan
```

**Why:** the launcher binds Vercel/Vite to the LAN and gives the browser its
reachable local Supabase URL.

### Step 5 — Open and test on iPhone

Open:

```text
http://<Windows-LAN-IP>:3000
```

Run Tests A–F on the phone where applicable, especially:

- login and refresh;
- Parent PIN;
- Maya/Leo switching;
- portrait/landscape layout;
- touch targets and scrolling;
- HMR asset loading;
- page reload while the Windows stack is running.

**Why:** desktop Chromium cannot prove mobile Safari layout, touch behavior,
cookie handling, or LAN networking.

### Step 6 — Remove the temporary firewall rule

```powershell
Remove-NetFirewallRule -DisplayName 'PequeMente Local QA (TCP 3000,55421)'
```

**Why:** avoid leaving an inbound development rule after QA.

## 8. Reset, stop, and repeat

Reset to the deterministic fixtures:

```powershell
pnpm local:db:reset
```

Stop local Supabase when finished:

```powershell
pnpm local:db:stop
```

Stop `vercel dev` with `Ctrl+C` in its terminal.

Use a reset between QA rounds whenever previous consent, profile, progress, or
signup data could make the result ambiguous.

## 9. Troubleshooting

### Vercel reports `EPERM` while creating symlinks

This is a Windows permission failure, not an application or Supabase failure.
Run the file-symlink check in section 1. Enable **Windows Settings > System >
For developers > Developer Mode**, close and reopen PowerShell, and retry. If
organizational policy blocks Developer Mode, run PowerShell as Administrator.
Do not replace Vercel with a custom server.

### iPhone cannot load the app

1. Confirm both devices are on the same Wi-Fi.
2. Confirm the address is from the Wi-Fi adapter, not WSL/Hyper-V/`127.0.0.1`.
3. Confirm `pnpm local:qa:lan` is still running.
4. Confirm the Windows network profile is **Private**.
5. Re-add the firewall rule and retry the LAN IP.
6. Temporarily disconnect a VPN or third-party firewall for diagnosis.

### Login succeeds but profiles do not load

1. Keep browser Developer Tools open and inspect the failed response.
2. Confirm local Supabase is running with `npx supabase status`.
3. Confirm the user is the seeded `qa-parent@pequemente.local`.
4. Reset and retry:

   ```powershell
   pnpm local:db:reset
   ```

Do not work around this with service-role browser access, RLS disabling, or
manually seeded localStorage identities.

### PWA/offline behavior fails on iPhone

HTTP LAN mode is sufficient for normal Auth, API, FTUE, dashboard, and sibling
tests. True iOS Safari Service Worker registration and offline reload behavior
requires HTTPS. Perform that final test on a Vercel Preview deployment.
