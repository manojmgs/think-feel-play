/**
 * Logic Detectives — Answer Evaluator
 *
 * Maps choice outcomes to QualityRank (0-3).
 * NEVER returns isCorrect: boolean (MODULE_BIBLE Commandment #1).
 *
 * QualityRank scale:
 *   0 = optimal (best strategic approach)
 *   1 = good (valid, minor gaps)
 *   2 = suboptimal (partial, needs scaffolding)
 *   3 = risky (creates new problems — reflection recommended)
 */
import type {
  ScenarioChoice,
  ScenarioChoiceOutcome,
  QualityRank,
  EvaluationResult,
  LogicAgeBand,
} from '../types/core';

// ── Outcome → QualityRank mapping ────────────────────────────────────────────
const OUTCOME_TO_RANK: Record<ScenarioChoiceOutcome, QualityRank> = {
  optimal:    0,
  suboptimal: 2,
  risky:      3,
};

// ── Age-banded scaffolding messages (MODULE_BIBLE §5 — NEVER say "Wrong") ────
const SUPPORT_MESSAGES: Record<
  QualityRank,
  Record<LogicAgeBand, { en: string; hi: string }>
> = {
  0: {
    '3-5':    { en: 'You found a great way!', hi: 'तुमने बढ़िया तरीका ढूंढा!' },
    '5-7':    { en: 'Excellent thinking!', hi: 'शानदार सोच!' },
    '8-10':   { en: 'Sharp reasoning — that was the most effective path.', hi: 'तेज़ सोच — यही सबसे असरदार रास्ता था।' },
    '11-13':  { en: 'Strong logical move — you weighted the evidence well.', hi: 'मजबूत तर्क — तुमने सबूतों को अच्छे से परखा।' },
    '14-17':  { en: 'Precise and systematic — that approach held up under scrutiny.', hi: 'सटीक और व्यवस्थित — यह तरीका जांच में खरा उतरा।' },
  },
  1: {
    '3-5':    { en: 'Good try! Another choice might work even better.', hi: 'अच्छी कोशिश! एक और विकल्प और भी बेहतर हो सकता है।' },
    '5-7':    { en: 'That works! Notice what happened — could something work better?', hi: 'यह काम किया! देखो क्या हुआ — कुछ और बेहतर काम कर सकता है?' },
    '8-10':   { en: 'Solid move — explore whether there\'s an approach with fewer side effects.', hi: 'अच्छा कदम — देखो क्या कोई रास्ता कम साइड इफेक्ट के साथ है।' },
    '11-13':  { en: 'Good reasoning — check if a small adjustment sharpens the outcome.', hi: 'अच्छा तर्क — देखो क्या एक छोटा बदलाव नतीजे को और बेहतर करता है।' },
    '14-17':  { en: 'Sound approach — examine whether the edge cases are handled.', hi: 'ठोस दृष्टिकोण — जांचो कि क्या किनारे के मामले संभाले गए हैं।' },
  },
  2: {
    '3-5':    { en: 'Hmm, look what happened! Try a different path.', hi: 'देखो क्या हुआ! एक अलग रास्ता आज़माओ।' },
    '5-7':    { en: 'Interesting choice! Notice the result and try again.', hi: 'दिलचस्प चुनाव! नतीजा देखो और फिर कोशिश करो।' },
    '8-10':   { en: 'This created a side effect — see if you can find an approach with fewer trade-offs.', hi: 'इससे एक साइड इफेक्ट हुआ — कोई ऐसा रास्ता ढूंढो जिसमें कम समझौते हों।' },
    '11-13':  { en: 'Partial — this misses a key constraint. What information are you not using?', hi: 'आंशिक — यह एक मुख्य शर्त से चूक गया। कौन सी जानकारी तुम इस्तेमाल नहीं कर रहे?' },
    '14-17':  { en: 'The logic holds but breaks under a realistic constraint — which one?', hi: 'तर्क ठीक है लेकिन एक वास्तविक शर्त में टूट जाता है — कौन सी?' },
  },
  3: {
    '3-5':    { en: 'Oops! Let\'s try a different idea.', hi: 'अरे! एक अलग विचार आज़माते हैं।' },
    '5-7':    { en: 'That made things harder! What might work better?', hi: 'इससे चीजें मुश्किल हो गईं! क्या बेहतर काम कर सकता है?' },
    '8-10':   { en: 'This created a new problem — what\'s one thing you\'d change?', hi: 'इससे एक नई समस्या पैदा हुई — तुम क्या बदलोगे?' },
    '11-13':  { en: 'Risky — this introduced a harder-to-fix issue. Trace back: where did the logic split?', hi: 'जोखिम भरा — इससे एक मुश्किल समस्या आई। वापस देखो: तर्क कहाँ टूटा?' },
    '14-17':  { en: 'High risk — the premise held but the inference was invalid. Identify the flaw.', hi: 'उच्च जोखिम — आधार सही था लेकिन निष्कर्ष गलत था। दोष पहचानो।' },
  },
};

// ── Main evaluator ────────────────────────────────────────────────────────────

export function evaluateScenarioChoice(
  choice: ScenarioChoice,
  ageBand: LogicAgeBand,
  attemptNumber: number,
): EvaluationResult {
  const qualityRank = OUTCOME_TO_RANK[choice.outcome] ?? 2;
  return {
    qualityRank,
    outcomeTag: choice.outcome === 'optimal' ? 'optimal'
      : choice.outcome === 'risky' ? 'risky' : 'suboptimal',
    skillTag: 'LOGIC',
    supportMessage: SUPPORT_MESSAGES[qualityRank][ageBand],
    // Trigger reflection on 4th+ attempt (SCENARIOQUESTIONS_TECHNICAL §3.1)
    shouldTriggerReflection: attemptNumber >= 4,
  };
}

export function evaluatePuzzleChoice(
  qualityRank: QualityRank,
  ageBand: '3-5' | '5-7',
  subSkill: string,
): EvaluationResult {
  return {
    qualityRank,
    outcomeTag: qualityRank === 0 ? 'optimal' : qualityRank <= 1 ? 'suboptimal' : 'risky',
    skillTag: subSkill,
    supportMessage: SUPPORT_MESSAGES[qualityRank][ageBand],
    shouldTriggerReflection: false, // no reflection gate for 3-7 (per AGE_COGNITIVE_PROFILES)
  };
}

export function deriveQualityRank(outcome: ScenarioChoiceOutcome): QualityRank {
  return OUTCOME_TO_RANK[outcome] ?? 2;
}

