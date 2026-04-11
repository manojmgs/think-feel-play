/**
 * Logic Detectives — Reflection Gate State Machine
 *
 * 5-state FSM: idle → notice → explain → fix_attempt → transfer → complete
 * Canonical triggersAfter = 3 (gate opens on attempt 4+)
 * Per SCENARIOQUESTIONS_TECHNICAL §3.1 and MODULE_BIBLE §6
 *
 * Reflection never blocks session persistence (CANONICAL_SKILLS_ARCHITECTURE §5).
 */
import type { ReflectionGateState } from '../types/core';

export type ReflectionContext = {
  currentState: ReflectionGateState;
  attemptCount: number;
  playerAge: number;
};

const TRANSITION_MAP: Record<ReflectionGateState, ReflectionGateState> = {
  idle:        'notice',
  notice:      'explain',
  explain:     'fix_attempt',
  fix_attempt: 'transfer',
  transfer:    'complete',
  complete:    'complete',
};

export function shouldTriggerGate(attemptCount: number): boolean {
  return attemptCount >= 4; // triggersAfter = 3 → gate on 4th+ attempt
}

export function advanceReflection(state: ReflectionGateState): ReflectionGateState {
  return TRANSITION_MAP[state];
}

export function isGateComplete(state: ReflectionGateState): boolean {
  return state === 'complete';
}

/** Age-banded reflection prompts (MODULE_BIBLE §6 — different per age tier) */
export function getReflectionPrompt(
  state: ReflectionGateState,
  playerAge: number,
): { en: string; hi: string } {
  const band = playerAge < 8 ? 'young' : playerAge < 12 ? 'middle' : 'teen';

  const prompts: Record<ReflectionGateState, Record<'young' | 'middle' | 'teen', { en: string; hi: string }>> = {
    idle:        { young: { en: '', hi: '' }, middle: { en: '', hi: '' }, teen: { en: '', hi: '' } },
    notice:      {
      young:  { en: 'What happened when you chose that?', hi: 'जब तुमने वह चुना तो क्या हुआ?' },
      middle: { en: 'What pattern do you notice across your tries?', hi: 'तुम्हारी कोशिशों में तुम्हें क्या पैटर्न दिखता है?' },
      teen:   { en: 'What underlying assumption shaped your choices?', hi: 'किस मान्यता ने तुम्हारे विकल्पों को प्रभावित किया?' },
    },
    explain:     {
      young:  { en: 'Can you tell me in your own words what went wrong?', hi: 'क्या तुम अपने शब्दों में बता सकते हो क्या गलत हुआ?' },
      middle: { en: 'Why do you think that choice created that result?', hi: 'तुम्हें क्यों लगता है उस चुनाव से वह नतीजा आया?' },
      teen:   { en: 'Where exactly did your reasoning diverge from the optimal path?', hi: 'तुम्हारा तर्क सबसे अच्छे रास्ते से कहाँ अलग हुआ?' },
    },
    fix_attempt: {
      young:  { en: 'What would you try differently this time?', hi: 'इस बार तुम क्या अलग करोगे?' },
      middle: { en: 'What will you do differently on the next attempt?', hi: 'अगली बार तुम क्या अलग करोगे?' },
      teen:   { en: 'Revise your approach — what constraint are you now accounting for?', hi: 'अपना दृष्टिकोण बदलो — अब तुम किस शर्त का ध्यान रख रहे हो?' },
    },
    transfer:    {
      young:  { en: 'Where else could you use this thinking?', hi: 'तुम यह सोच और कहाँ इस्तेमाल कर सकते हो?' },
      middle: { en: 'Think of a real situation where this same thinking would help.', hi: 'एक असली स्थिति सोचो जहाँ यही सोच काम आएगी।' },
      teen:   { en: 'Name one domain outside this scenario where this reasoning pattern applies.', hi: 'इस परिदृश्य के बाहर एक क्षेत्र बताओ जहाँ यह तर्क पैटर्न लागू होता है।' },
    },
    complete:    {
      young:  { en: 'Well done! You thought it through.', hi: 'शाबाश! तुमने सोच-समझकर किया।' },
      middle: { en: 'Reflection complete — you are thinking like a detective.', hi: 'चिंतन पूरा — तुम जासूस की तरह सोच रहे हो।' },
      teen:   { en: 'Reflection complete — you identified the flaw and corrected course.', hi: 'चिंतन पूरा — तुमने दोष पहचाना और रास्ता सुधारा।' },
    },
  };

  return prompts[state][band];
}

export function createInitialReflectionState(): ReflectionGateState {
  return 'idle';
}

