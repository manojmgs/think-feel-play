/**
 * ageBandProgressionService
 *
 * SERVER-SIDE ONLY — Vercel Functions / Edge Functions.
 * Uses service_role key via createSupabaseAdminClient().
 * NEVER import this from browser code.
 *
 * Age band progression rules:
 *   PROMOTION: 80% or more of sub-skills reach 'proficient'  → band up
 *   DEMOTION:  2 or more sub-skills reach 'struggling'       → band down
 *
 * Every band change writes an age_band_history row (audit trail).
 *
 * BANNED language: "easier", "harder", "back to basics", "levelled up"
 * ALLOWED:        "exploring bigger challenges", "finding a new angle"
 *
 * Called from api/session-end.ts ONLY.
 *
 * Sprint K2 — Task 2
 */

import { createSupabaseAdminClient } from '../../../../../api/_lib/supabaseAdmin';

// ── Constants ─────────────────────────────────────────────────────────────────

const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
type AgeBand = typeof AGE_BANDS[number];

const PROMOTION_THRESHOLD = 0.8;  // 80% of sub-skills proficient → band up
const DEMOTION_MIN_STRUGGLING = 2; // 2+ sub-skills struggling → band down

// ── Helpers ───────────────────────────────────────────────────────────────────

function nextBand(current: AgeBand): AgeBand | null {
  const idx = AGE_BANDS.indexOf(current);
  return idx < AGE_BANDS.length - 1 ? AGE_BANDS[idx + 1] : null;
}

function prevBand(current: AgeBand): AgeBand | null {
  const idx = AGE_BANDS.indexOf(current);
  return idx > 0 ? AGE_BANDS[idx - 1] : null;
}

function isValidBand(band: string): band is AgeBand {
  return (AGE_BANDS as readonly string[]).includes(band);
}

// ── Progression decision ──────────────────────────────────────────────────────

interface MasterySnapshot {
  sub_skill: string;
  mastery_status: 'novice' | 'developing' | 'proficient' | 'struggling';
}

interface ProgressionDecision {
  shouldChange: boolean;
  direction: 'up' | 'down' | null;
  newBand: AgeBand | null;
  reason: string;
}

function decideProgression(
  currentBand: AgeBand,
  records: MasterySnapshot[],
): ProgressionDecision {
  if (records.length === 0) {
    return { shouldChange: false, direction: null, newBand: null, reason: 'no mastery records yet' };
  }

  const total      = records.length;
  const proficient = records.filter((r) => r.mastery_status === 'proficient').length;
  const struggling = records.filter((r) => r.mastery_status === 'struggling').length;

  const proficientRatio = proficient / total;

  if (proficientRatio >= PROMOTION_THRESHOLD) {
    const next = nextBand(currentBand);
    if (!next) {
      return {
        shouldChange: false,
        direction: null,
        newBand: null,
        reason: 'already at highest band',
      };
    }
    return {
      shouldChange: true,
      direction: 'up',
      newBand: next,
      // ALLOWED language only — never "levelled up", "harder"
      reason: `Exploring bigger challenges — ${Math.round(proficientRatio * 100)}% of topics proficient`,
    };
  }

  if (struggling >= DEMOTION_MIN_STRUGGLING) {
    const prev = prevBand(currentBand);
    if (!prev) {
      return {
        shouldChange: false,
        direction: null,
        newBand: null,
        reason: 'already at entry band — finding a new angle instead',
      };
    }
    return {
      shouldChange: true,
      direction: 'down',
      newBand: prev,
      // ALLOWED language only — never "easier", "back to basics"
      reason: `Finding a new angle — ${struggling} topics need more exploration`,
    };
  }

  return {
    shouldChange: false,
    direction: null,
    newBand: null,
    reason: 'within normal progress range',
  };
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Check mastery records and update the child's age band if warranted.
 * Writes age_band_history on every change.
 *
 * @param childProfileId - UUID of the child profile
 * @param currentAgeBand - Current band (passed from client session payload)
 */
export async function checkAndUpdateAgeBand(
  childProfileId: string,
  currentAgeBand: string,
): Promise<void> {
  if (!isValidBand(currentAgeBand)) {
    console.warn('[ageBandProgressionService] Invalid age band', { childProfileId, currentAgeBand });
    return;
  }

  const supabase = createSupabaseAdminClient();

  // 1. Read mastery_records for this child
  const { data: records, error: fetchError } = await supabase
    .from('mastery_records')
    .select('sub_skill, mastery_status')
    .eq('child_profile_id', childProfileId);

  if (fetchError) {
    console.error('[ageBandProgressionService] Failed to fetch mastery_records', {
      childProfileId, error: fetchError.message,
    });
    return;
  }

  const decision = decideProgression(
    currentAgeBand,
    (records ?? []) as MasterySnapshot[],
  );

  if (!decision.shouldChange || !decision.newBand) return;

  // 2. Update age_band on child_profiles
  const { error: updateError } = await supabase
    .from('child_profiles')
    .update({
      age_band: decision.newBand,
      updated_at: new Date().toISOString(),
    })
    .eq('id', childProfileId);

  if (updateError) {
    console.error('[ageBandProgressionService] Failed to update age_band', {
      childProfileId, error: updateError.message,
    });
    return;
  }

  // 3. Write audit row to age_band_history
  const { error: historyError } = await supabase
    .from('age_band_history')
    .insert({
      child_profile_id: childProfileId,
      previous_band:    currentAgeBand,
      new_band:         decision.newBand,
      direction:        decision.direction,
      reason:           decision.reason,
      changed_at:       new Date().toISOString(),
    });

  if (historyError) {
    // Non-fatal: band was updated, history write failed
    console.warn('[ageBandProgressionService] age_band_history write failed', {
      childProfileId, error: historyError.message,
    });
  }
}

