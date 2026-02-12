const STORAGE_KEY = 'pequemente_hanoi_hint_gate_v1';

export type HanoiHintReason = 'idle' | 'invalid-streak' | 'moves-high';

export type HanoiHintGateState = {
  lastShownAtMs?: number;
  shownCountThisAttempt?: number;
};

export type HanoiHintGateContext = {
  profileId: string;
  disks: number;
  nowMs: number;
  moveCount: number;
  optimalMoves: number;
  msSinceLastValidMove: number;
  invalidMoveStreak: number;
};

function loadAll(): Record<string, HanoiHintGateState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, HanoiHintGateState>;
  } catch {
    return {};
  }
}

function saveAll(all: Record<string, HanoiHintGateState>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // non-blocking
  }
}

function keyFor(profileId: string, disks: number): string {
  return `${String(profileId)}::${String(disks)}`;
}

export function resetHanoiHintAttempt(profileId: string, disks: number): void {
  const all = loadAll();
  const k = keyFor(profileId, disks);
  delete all[k];
  saveAll(all);
}

export function shouldShowHanoiStuckHint(
  ctx: HanoiHintGateContext,
  opts?: { cooldownMs?: number; maxPerAttempt?: number }
): { show: boolean; reason?: HanoiHintReason; tier?: 'nudge' | 'show-targets' } {
  const cooldownMs = opts?.cooldownMs ?? 120_000;
  const maxPerAttempt = opts?.maxPerAttempt ?? 1;

  const all = loadAll();
  const k = keyFor(ctx.profileId, ctx.disks);
  const st = all[k] ?? {};

  const shownCount = st.shownCountThisAttempt ?? 0;
  if (shownCount >= maxPerAttempt) return { show: false };

  const lastShownAtMs = st.lastShownAtMs ?? 0;
  if (lastShownAtMs && ctx.nowMs - lastShownAtMs < cooldownMs) return { show: false };

  // Strong signals first
  if (ctx.invalidMoveStreak >= 3) {
    return { show: true, reason: 'invalid-streak', tier: 'nudge' };
  }

  if (ctx.msSinceLastValidMove >= 45_000) {
    return { show: true, reason: 'idle', tier: 'nudge' };
  }

  const ratio = ctx.optimalMoves > 0 ? ctx.moveCount / ctx.optimalMoves : 0;
  if (ratio >= 1.8 && ctx.moveCount >= 8) {
    return { show: true, reason: 'moves-high', tier: 'show-targets' };
  }

  return { show: false };
}

export function markHanoiHintShown(profileId: string, disks: number, shownAtMs: number): void {
  const all = loadAll();
  const k = keyFor(profileId, disks);
  const prev = all[k] ?? {};
  all[k] = {
    lastShownAtMs: shownAtMs,
    shownCountThisAttempt: (prev.shownCountThisAttempt ?? 0) + 1,
  };
  saveAll(all);
}
