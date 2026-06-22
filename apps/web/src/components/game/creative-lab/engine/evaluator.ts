/**
 * Creative Lab — Response Evaluator.
 *
 * Two-tier evaluation:
 *   Tier 1 (deterministic): local heuristics — fluency, flexibility, elaboration proxy
 *   Tier 2 (AI-assisted):   ICreativityEvaluator port → LLM originality scoring
 *
 * qualityRank scale (MODULE_BIBLE §7):
 *   0 = excellent  (5+ ideas, most original, elaborated)
 *   1 = good       (3-4 ideas, some variety — promotes like 0, Decision D1)
 *   2 = developing (1-2 ideas — triggers reflection gate)
 *   3 = scaffolded (0 ideas or skipped — reflection + scaffold)
 *
 * NEVER returns isCorrect. NEVER says "Wrong".
 *
 * @module creative-lab/engine/evaluator
 */

import type { AgeBand } from '@pequemente/pedagogy';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/* ── Types ────────────────────────────────────────────────────────────── */

export type QualityRank = 0 | 1 | 2 | 3;

export interface CapturedIdea {
  readonly source: 'chip' | 'own';
  readonly label: string;
  readonly explanation: string;   // 'spoken' for < 8; text for 8+
  readonly thinkTimeMs: number;
}

export interface CreativeEvalInput {
  readonly promptId: string;
  readonly subSkill: string;
  readonly ageBand: AgeBand;
  readonly ideas: readonly CapturedIdea[];
  readonly totalTimeMs: number;
  readonly skipped: boolean;
}

export interface CreativeEvalResult {
  readonly qualityRank: QualityRank;
  readonly fluency: number;
  readonly flexibility: number;
  readonly elaboration: number;
  readonly originality: number;        // 0 when AI unavailable
  readonly shouldReflect: boolean;
  readonly supportMessage: LocalizedString;
}

/* ── Constants ────────────────────────────────────────────────────────── */

/** Minimum ideas per age band to reach qualityRank 1. */
const MIN_IDEAS_BY_BAND: Record<AgeBand, number> = {
  '3-5': 2, '5-7': 2, '8-10': 3, '11-13': 4, '14-17': 4,
};

/* ── Deterministic evaluator (Tier 1) ─────────────────────────────────── */

/** Evaluate child response deterministically. Pure function, no I/O. */
export function evaluateCreativeResponse(input: CreativeEvalInput): CreativeEvalResult {
  const { ideas, skipped, ageBand } = input;
  const fluency = ideas.length;

  // Flexibility: distinct source labels (proxy for category variety)
  const flexibility = new Set(ideas.map((i) => i.label.toLowerCase())).size;

  // Elaboration proxy: ideas with 'own' source OR typed explanations > 10 chars
  const elaborated = ideas.filter(
    (i) => i.source === 'own' || (i.explanation !== 'spoken' && i.explanation.length > 10),
  ).length;
  const elaboration = Math.min(3, elaborated);

  // Think time quality: average think time per idea in seconds
  const avgThinkSec = fluency > 0
    ? ideas.reduce((s, i) => s + i.thinkTimeMs, 0) / fluency / 1000
    : 0;

  const qualityRank = computeRank(fluency, elaboration, skipped, ageBand);
  const shouldReflect = qualityRank >= 2;

  return {
    qualityRank,
    fluency,
    flexibility,
    elaboration,
    originality: 0,  // Tier 2 AI fills this
    shouldReflect,
    supportMessage: SUPPORT_MESSAGES[qualityRank][ageBand],
  };
}

/** Pure deterministic rank calculation. */
function computeRank(fluency: number, elaboration: number, skipped: boolean, band: AgeBand): QualityRank {
  if (skipped && fluency === 0) return 3;
  const minIdeas = MIN_IDEAS_BY_BAND[band];
  if (fluency >= minIdeas + 2 && elaboration >= 1) return 0;
  if (fluency >= minIdeas) return 1;
  if (fluency >= 1) return 2;
  return 3;
}

/* ── Age-banded support messages ──────────────────────────────────────── */

const SUPPORT_MESSAGES: Record<QualityRank, Record<AgeBand, LocalizedString>> = {
  0: {
    '3-5':   { en: 'So many ideas! You ARE a creative thinker!', hi: 'Kitne saare ideas! Tum ek creative thinker ho!', es: 'Tantas ideas! ERES un pensador creativo!' },
    '5-7':   { en: 'Your brain made so many connections!', hi: 'Tumhare dimaag ne itne connections banaye!', es: 'Tu cerebro hizo tantas conexiones!' },
    '8-10':  { en: 'Impressive variety and depth in your ideas.', hi: 'Tumhare ideas mein variety aur depth hai.', es: 'Variedad y profundidad impresionante en tus ideas.' },
    '11-13': { en: 'You generated ideas across multiple categories. That is divergent thinking at work.', hi: 'Tumne multiple categories mein ideas generate kiye. Yahi divergent thinking hai.', es: 'Generaste ideas en multiples categorias. Asi funciona el pensamiento divergente.' },
    '14-17': { en: 'Strong fluency and flexibility. Your thinking spans domains.', hi: 'Acchhi fluency aur flexibility. Tumhari soch domains ke paar jaati hai.', es: 'Fuerte fluidez y flexibilidad. Tu pensamiento abarca dominios.' },
  },
  1: {
    '3-5':   { en: 'Nice ideas! Can you think of one more next time?', hi: 'Acchhe ideas! Agali baar ek aur soch sakte ho?', es: 'Buenas ideas! Puedes pensar en una mas la proxima vez?' },
    '5-7':   { en: 'Good thinking! Try making one idea really different from the rest.', hi: 'Acchhi soch! Ek idea ko baakiyon se bilkul alag banana try karo.', es: 'Buen pensamiento! Intenta que una idea sea muy diferente al resto.' },
    '8-10':  { en: 'Solid ideas. Challenge yourself: can one be from a totally different field?', hi: 'Achhe ideas. Challenge: kya ek bilkul alag field se ho sakta hai?', es: 'Ideas solidas. Reto: puede una ser de un campo totalmente diferente?' },
    '11-13': { en: 'Good foundation. Push for originality — what would surprise someone?', hi: 'Acchhi shuruaat. Originality ke liye push karo — kya kisi ko surprise karega?', es: 'Buena base. Busca originalidad — que sorprenderia a alguien?' },
    '14-17': { en: 'Competent thinking. Deliberately seek the non-obvious next time.', hi: 'Acchhi soch. Agali baar jaanbujhkar non-obvious cheezein dhundho.', es: 'Pensamiento competente. Busca deliberadamente lo no obvio la proxima vez.' },
  },
  2: {
    '3-5':   { en: 'You started thinking — that is how every big idea begins!', hi: 'Tumne sochna shuru kiya — har bada idea aise shuru hota hai!', es: 'Empezaste a pensar — asi comienzan todas las grandes ideas!' },
    '5-7':   { en: 'One idea is a great start! What if you tried a silly answer next?', hi: 'Ek idea acchhi shuruaat hai! Agali baar ek funny answer try karo?', es: 'Una idea es un gran comienzo! Y si intentas una respuesta tonta?' },
    '8-10':  { en: 'You got started. Try thinking in different categories: nature, tech, art...', hi: 'Tumne shuruaat ki. Alag categories mein socho: nature, tech, art...', es: 'Empezaste. Intenta pensar en diferentes categorias: naturaleza, tecnologia, arte...' },
    '11-13': { en: 'Interesting start. Divergent thinking means quantity first — go wild, filter later.', hi: 'Dilchasp shuruaat. Divergent thinking matlab pehle quantity — pagal ho jao, baad mein filter karo.', es: 'Comienzo interesante. Pensamiento divergente significa cantidad primero — enloquece, filtra despues.' },
    '14-17': { en: 'Solid start. Try SCAMPER: Substitute, Combine, Adapt, Modify, Put to other uses, Eliminate, Reverse.', hi: 'Achhi shuruaat. SCAMPER try karo: Substitute, Combine, Adapt, Modify, Other uses, Eliminate, Reverse.', es: 'Buen comienzo. Prueba SCAMPER: Sustituir, Combinar, Adaptar, Modificar, Otros usos, Eliminar, Invertir.' },
  },
  3: {
    '3-5':   { en: 'No worries! Thinking takes time. Next time, try just ONE silly idea.', hi: 'Koi baat nahi! Sochne mein waqt lagta hai. Agali baar ek funny idea try karo.', es: 'No te preocupes! Pensar lleva tiempo. La proxima vez intenta UNA idea tonta.' },
    '5-7':   { en: 'Every thinker needs time. What if I give you a hint to start?', hi: 'Har thinker ko waqt chahiye. Kya ek hint se shuru karein?', es: 'Cada pensador necesita tiempo. Y si te doy una pista para empezar?' },
    '8-10':  { en: 'Sometimes ideas need a runway. Try starting with what you already know about the topic.', hi: 'Kabhi ideas ko runway chahiye. Jo pehle se jaante ho wahan se shuru karo.', es: 'A veces las ideas necesitan pista. Empieza por lo que ya sabes del tema.' },
    '11-13': { en: 'Creative blocks happen. A proven strategy: write the most obvious answer first, then deliberately contradict it.', hi: 'Creative block hota hai. Strategy: pehle sabse obvious answer likho, phir usse deliberately contradict karo.', es: 'Los bloqueos creativos pasan. Estrategia: escribe la respuesta mas obvia, luego contradice deliberadamente.' },
    '14-17': { en: 'Blank page syndrome is real. Start with constraints: "What if I could only use X?" forces novel thinking.', hi: 'Blank page syndrome real hai. Constraints se shuru karo: "Agar sirf X use kar sakta?" novel thinking force karta hai.', es: 'El sindrome de pagina en blanco es real. Empieza con restricciones: "Y si solo pudiera usar X?" fuerza el pensamiento novedoso.' },
  },
};

