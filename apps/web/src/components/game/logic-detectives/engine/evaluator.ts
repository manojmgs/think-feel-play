/**
 * Logic Detectives — Answer Evaluator
 *
 * Maps choice outcomes to QualityRank (0-3).
 * NEVER returns isCorrect: boolean (MODULE_BIBLE Commandment #1).
 *
 * QualityRank scale:
 *   0 = optimal    (best strategic approach)
 *   1 = good/near-miss (valid, minor gaps — promotes like optimal, Decision D1)
 *   2 = suboptimal (partial, needs scaffolding)
 *   3 = risky      (creates new problems — reflection recommended)
 */
import type {
  ScenarioChoice,
  ScenarioChoiceOutcome,
  QualityRank,
  EvaluationResult,
  LogicAgeBand,
} from '../types/core';
import { REFLECTION_TRIGGER_THRESHOLD } from './reflectionGate';

// ── Outcome → QualityRank mapping ────────────────────────────────────────────
const OUTCOME_TO_RANK: Record<ScenarioChoiceOutcome, QualityRank> = {
  optimal:    0,
  good:       1,
  suboptimal: 2,
  risky:      3,
};

// ── QualityRank → outcomeTag ──────────────────────────────────────────────────
const RANK_TO_TAG: Record<QualityRank, EvaluationResult['outcomeTag']> = {
  0: 'optimal',
  1: 'near-optimal',
  2: 'suboptimal',
  3: 'risky',
};

// ── Age-banded scaffolding messages (MODULE_BIBLE §5 — NEVER say "Wrong") ────
const SUPPORT_MESSAGES: Record<
  QualityRank,
  Record<LogicAgeBand, { en: string; hi: string; es: string }>
> = {
  0: {
    '3-5':    { en: 'You found a great way!', hi: 'तुमने बढ़िया तरीका ढूंढा!', es: '¡Encontraste una forma excelente!' },
    '5-7':    { en: 'Excellent thinking!', hi: 'शानदार सोच!', es: '¡Excelente pensamiento!' },
    '8-10':   { en: 'Sharp reasoning — that was the most effective path.', hi: 'तेज़ सोच — यही सबसे असरदार रास्ता था।', es: 'Razonamiento agudo — ese era el camino más efectivo.' },
    '11-13':  { en: 'Strong logical move — you weighted the evidence well.', hi: 'मजबूत तर्क — तुमने सबूतों को अच्छे से परखा।', es: 'Movida lógica sólida — sopesaste bien la evidencia.' },
    '14-17':  { en: 'Precise and systematic — that approach held up under scrutiny.', hi: 'सटीक और व्यवस्थित — यह तरीका जांच में खरा उतरा।', es: 'Preciso y sistemático — ese enfoque resistió el escrutinio.' },
  },
  1: {
    '3-5':    { en: 'Good try! Another choice might work even better.', hi: 'अच्छी कोशिश! एक और विकल्प और भी बेहतर हो सकता है।', es: '¡Buen intento! Otra elección podría funcionar aún mejor.' },
    '5-7':    { en: 'That works! Notice what happened — could something work better?', hi: 'यह काम किया! देखो क्या हुआ — कुछ और बेहतर काम कर सकता है?', es: '¡Eso funciona! Observa lo que pasó — ¿podría funcionar algo mejor?' },
    '8-10':   { en: 'Solid move — explore whether there\'s an approach with fewer side effects.', hi: 'अच्छा कदम — देखो क्या कोई रास्ता कम साइड इफेक्ट के साथ है।', es: 'Movida sólida — explora si hay un enfoque con menos efectos secundarios.' },
    '11-13':  { en: 'Good reasoning — check if a small adjustment sharpens the outcome.', hi: 'अच्छा तर्क — देखो क्या एक छोटा बदलाव नतीजे को और बेहतर करता है।', es: 'Buen razonamiento — comprueba si un pequeño ajuste mejora el resultado.' },
    '14-17':  { en: 'Sound approach — examine whether the edge cases are handled.', hi: 'ठोस दृष्टिकोण — जांचो कि क्या किनारे के मामले संभाले गए हैं।', es: 'Enfoque sólido — examina si se han manejado los casos extremos.' },
  },
  2: {
    '3-5':    { en: 'Hmm, look what happened! Try a different path.', hi: 'देखो क्या हुआ! एक अलग रास्ता आज़माओ।', es: '¡Hmm, mira lo que pasó! Prueba un camino diferente.' },
    '5-7':    { en: 'Interesting choice! Notice the result and try again.', hi: 'दिलचस्प चुनाव! नतीजा देखो और फिर कोशिश करो।', es: '¡Elección interesante! Observa el resultado e inténtalo de nuevo.' },
    '8-10':   { en: 'This created a side effect — see if you can find an approach with fewer trade-offs.', hi: 'इससे एक साइड इफेक्ट हुआ — कोई ऐसा रास्ता ढूंढो जिसमें कम समझौते हों।', es: 'Esto creó un efecto secundario — ve si encuentras un enfoque con menos compromisos.' },
    '11-13':  { en: 'Partial — this misses a key constraint. What information are you not using?', hi: 'आंशिक — यह एक मुख्य शर्त से चूक गया। कौन सी जानकारी तुम इस्तेमाल नहीं कर रहे?', es: 'Parcial — esto pasa por alto una restricción clave. ¿Qué información no estás usando?' },
    '14-17':  { en: 'The logic holds but breaks under a realistic constraint — which one?', hi: 'तर्क ठीक है लेकिन एक वास्तविक शर्त में टूट जाता है — कौन सी?', es: 'La lógica se sostiene pero falla bajo una restricción realista — ¿cuál?' },
  },
  3: {
    '3-5':    { en: 'Oops! Let\'s try a different idea.', hi: 'अरे! एक अलग विचार आज़माते हैं।', es: '¡Vaya! Intentemos con una idea diferente.' },
    '5-7':    { en: 'That made things harder! What might work better?', hi: 'इससे चीजें मुश्किल हो गईं! क्या बेहतर काम कर सकता है?', es: '¡Eso hizo las cosas más difíciles! ¿Qué podría funcionar mejor?' },
    '8-10':   { en: 'This created a new problem — what\'s one thing you\'d change?', hi: 'इससे एक नई समस्या पैदा हुई — तुम क्या बदलोगे?', es: 'Esto creó un nuevo problema — ¿qué cambiarías?' },
    '11-13':  { en: 'Risky — this introduced a harder-to-fix issue. Trace back: where did the logic split?', hi: 'जोखिम भरा — इससे एक मुश्किल समस्या आई। वापस देखो: तर्क कहाँ टूटा?', es: 'Arriesgado — esto introdujo un problema difícil de solucionar. Rastrea: ¿dónde se dividió la lógica?' },
    '14-17':  { en: 'High risk — the premise held but the inference was invalid. Identify the flaw.', hi: 'उच्च जोखिम — आधार सही था लेकिन निष्कर्ष गलत था। दोष पहचानो।', es: 'Alto riesgo — la premisa se sostuvo pero la inferencia fue inválida. Identifica el error.' },
  },
};

// ── Main evaluator ────────────────────────────────────────────────────────────

/**
 * Evaluate a scenario choice.
 * Reflection is triggered only for non-optimal attempts on attempt ≥ REFLECTION_TRIGGER_THRESHOLD.
 * qualityRank 1 (good/near-miss) promotes without reflection — Decision D1.
 */
export function evaluateScenarioChoice(
  choice: ScenarioChoice,
  ageBand: LogicAgeBand,
  attemptNumber: number,
): EvaluationResult {
  const qualityRank = OUTCOME_TO_RANK[choice.outcome] ?? 2;
  const isNonOptimal = qualityRank > 1;
  return {
    qualityRank,
    outcomeTag: RANK_TO_TAG[qualityRank],
    skillTag: 'LOGIC',
    supportMessage: SUPPORT_MESSAGES[qualityRank][ageBand],
    // Trigger reflection only for suboptimal/risky on 4th+ attempt (§3.1 + Decision D1)
    shouldTriggerReflection: isNonOptimal && attemptNumber >= REFLECTION_TRIGGER_THRESHOLD,
  };
}

/**
 * Evaluate a puzzle choice (ages 3-7).
 * Reflection gate never fires for ages 3-7 per AGE_COGNITIVE_PROFILES.
 * qualityRank 1 is tagged 'near-optimal' (promotes — Decision D1).
 */
export function evaluatePuzzleChoice(
  qualityRank: QualityRank,
  ageBand: '3-5' | '5-7',
  subSkill: string,
): EvaluationResult {
  return {
    qualityRank,
    outcomeTag: RANK_TO_TAG[qualityRank],
    skillTag: subSkill,
    supportMessage: SUPPORT_MESSAGES[qualityRank][ageBand],
    shouldTriggerReflection: false, // never for ages 3-7 (AGE_COGNITIVE_PROFILES)
  };
}

/** Derive a QualityRank from a ScenarioChoiceOutcome. */
export function deriveQualityRank(outcome: ScenarioChoiceOutcome): QualityRank {
  return OUTCOME_TO_RANK[outcome] ?? 2;
}



