/**
 * DevFtuePanel — Development-only toolbar for FTUE persona testing.
 *
 * Renders ONLY when `import.meta.env.DEV === true`.
 * Provides one-click reset + persona launch for all 3 FTUE flows:
 *   🧒 Kid demo  |  👨‍👩‍👧 Parent full FTUE  |  👩‍🏫 Teacher full FTUE
 *
 * Usage: rendered inside FTUEPage at /ftue — never in production.
 *
 * @module ftue/DevFtuePanel
 */

import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  resetFTUE,
  clearDemoSessionState,
  DEMO_SESSION_SCHEMA_VERSION,
  type DemoSessionMetadata,
} from './ftueState';
import { FTUE_STORAGE_KEYS, FtueRole, type FtueRoleValue } from './ftue.constants';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

type Persona = FtueRoleValue;

const DEMO_META_KEY = FTUE_STORAGE_KEYS.demoMetadata;
const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;
const PROFILES_KEY = FTUE_STORAGE_KEYS.profiles;
const CURRENT_PROFILE_KEY = FTUE_STORAGE_KEYS.currentProfileId;
const PARENT_PORTAL_KEY = FTUE_STORAGE_KEYS.parentPortalEnabled;
const PARENT_REDIRECT_KEY = FTUE_STORAGE_KEYS.parentRedirect;

function lsSet(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}

function lsRemove(...keys: string[]): void {
  try { keys.forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ }
}

function ssRemove(...keys: string[]): void {
  try { keys.forEach(k => sessionStorage.removeItem(k)); } catch { /* ignore */ }
}

/** Full state wipe — profiles, demo session, FTUE completion, and drafts. */
async function fullReset(): Promise<void> {
  resetFTUE();
  clearDemoSessionState();
  lsRemove(
    PROFILES_KEY,
    CURRENT_PROFILE_KEY,
    PARENT_PORTAL_KEY,
    PARENT_REDIRECT_KEY,
    FTUE_STORAGE_KEYS.ftueRequired,
    FTUE_STORAGE_KEYS.sessions,
    FTUE_STORAGE_KEYS.parentConsent,
  );
  ssRemove(FTUE_STORAGE_KEYS.demoSessionActive, FTUE_STORAGE_KEYS.demoLocalOnly);
  await Promise.all([ftueDraftStore.clear(), ftueCompletionStore.clear()]);
}

/** Set demo-mode metadata so GuestDemoFlow activates. */
function setDemoPersona(role: Persona, age = 7): void {
  const meta: DemoSessionMetadata = {
    schemaVersion: DEMO_SESSION_SCHEMA_VERSION,
    isDemo: true,
    role,
    // originalRole is immutable — never overwrite after creation
    originalRole: role,
    // currentView starts same as role; UI may update without corrupting routing
    currentView: role,
    localOnly: true,
    age,
    createdAt: new Date().toISOString(),
  };
  lsSet(DEMO_META_KEY, JSON.stringify(meta));
  lsRemove(COMPLETED_KEY);
  try { sessionStorage.setItem(FTUE_STORAGE_KEYS.demoSessionActive, 'true'); } catch { /* ignore */ }
}

/** Set real-FTUE draft so flow starts at the correct entry step for each role. */
async function setRealPersonaDraft(role: Persona): Promise<void> {
  const stepMap: Record<Persona, string> = {
    kid: 'language',
    parent: 'language',
    teacher: 'language',
  };
  const draft = {
    currentStep: stepMap[role],
    role,
    isDemoFlow: false,
    parentEmail: null,
    parentName: null,
    consentSettings: null,
    language: 'en',
    age: 0,
    ageGroup: '5-7',
    avatar: null,
    parentSettings: null,
    tutorialCompleted: false,
    parentPinSet: false,
  };
  lsSet(FTUE_STORAGE_KEYS.state, JSON.stringify(draft));
  lsRemove(COMPLETED_KEY);
  await ftueDraftStore.save(draft);
  await ftueCompletionStore.clear();
}

const PERSONA_CONFIG: {
  role: Persona;
  emoji: string;
  label: string;
  bg: string;
  hoverBg: string;
  age: number;
}[] = [
  { role: FtueRole.Kid,     emoji: '🧒', label: 'Kid Demo',     bg: 'bg-yellow-500', hoverBg: 'hover:bg-yellow-600', age: 7 },
  { role: FtueRole.Parent,  emoji: '👨‍👩‍👧', label: 'Parent FTUE',  bg: 'bg-blue-500',   hoverBg: 'hover:bg-blue-600',   age: 35 },
  { role: FtueRole.Teacher, emoji: '👩‍🏫', label: 'Teacher FTUE', bg: 'bg-purple-500', hoverBg: 'hover:bg-purple-600', age: 30 },
];

export function DevFtuePanel() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  /** Launch any persona as a DEMO (GuestDemoFlow). */
  const launchDemo = useCallback(async (role: Persona, age: number) => {
    setBusy(true);
    await fullReset();
    setDemoPersona(role, age);
    navigate('/ftue', { replace: true });
    // Give React router a tick before allowing another click
    setTimeout(() => setBusy(false), 500);
  }, [navigate]);

  /** Launch any persona as a REAL FTUE (full onboarding). */
  const launchReal = useCallback(async (role: Persona) => {
    setBusy(true);
    await fullReset();
    await setRealPersonaDraft(role);
    navigate('/ftue', { replace: true });
    setTimeout(() => setBusy(false), 500);
  }, [navigate]);

  const handleFullReset = useCallback(async () => {
    setBusy(true);
    await fullReset();
    navigate('/ftue', { replace: true });
    setTimeout(() => setBusy(false), 300);
  }, [navigate]);

  // Strip in production — no-op render
  if (!import.meta.env.DEV) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 rounded-xl border border-slate-300 bg-white/95 p-3 shadow-2xl backdrop-blur-sm"
      style={{ maxWidth: 260 }}
    >
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">🛠 Dev · FTUE Tester</span>
      </div>

      <div className="text-[10px] text-slate-500 font-medium mb-1">— Demo mode (local-only, no auth) —</div>
      <div className="flex flex-col gap-1">
        {PERSONA_CONFIG.map(({ role, emoji, label, bg, hoverBg, age }) => (
          <button
            key={`demo-${role}`}
            disabled={busy}
            onClick={() => void launchDemo(role, age)}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${bg} ${hoverBg} disabled:opacity-50`}
          >
            <span>{emoji}</span>
            <span>{label}</span>
            <span className="ml-auto text-[10px] opacity-70">demo</span>
          </button>
        ))}
      </div>

      <div className="text-[10px] text-slate-500 font-medium mt-1 mb-1">— Full FTUE (real onboarding flow) —</div>
      <div className="flex flex-col gap-1">
        {PERSONA_CONFIG.map(({ role, emoji, label }) => (
          <button
            key={`real-${role}`}
            disabled={busy}
            onClick={() => void launchReal(role)}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
          >
            <span>{emoji}</span>
            <span>{label}</span>
            <span className="ml-auto text-[10px] text-slate-400">full</span>
          </button>
        ))}
      </div>

      <button
        disabled={busy}
        onClick={() => void handleFullReset()}
        className="mt-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
      >
        🗑 Full Reset (clear all state)
      </button>
    </div>
  );
}

