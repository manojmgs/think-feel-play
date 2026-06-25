/**
 * Focus Arena — Response Evaluator.
 *
 * Scores executive-function decisions: what step chosen, decision speed, quality of reasoning.
 *
 * qualityRank scale (MODULE_BIBLE §7):
 *   0 = excellent  (fast decision + explained WHY well)
 *   1 = good       (reasonable decision + some reasoning)
 *   2 = developing (slow or weak reasoning — triggers reflection)
 *   3 = scaffolded (skipped or no reasoning — reflection + scaffold)
 *
 * @module focus-arena/engine/evaluator
 */

import type { AgeBand } from '@pequemente/pedagogy';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/* ── Types ────────────────────────────────────────────────────────────── */

export type QualityRank = 0 | 1 | 2 | 3;

export interface Decision {
  readonly label: string;
  readonly emoji: string;
  readonly reasoning: string;  // 'spoken' for < 8; text for 8+
  readonly decisionMs: number;
  readonly reasoningMs: number;
}

export interface ExecEvalInput {
  readonly challengeId: string;
  readonly subSkill: string;
  readonly ageBand: AgeBand;
  readonly decision: Decision | null;
  readonly skipped: boolean;
}

export interface ExecEvalResult {
  readonly qualityRank: QualityRank;
  readonly decisionSpeed: 'fast' | 'moderate' | 'slow';
  readonly reasoningDepth: 'deep' | 'surface' | 'none';
  readonly shouldReflect: boolean;
  readonly supportMessage: LocalizedString;
}

/* ── Constants ────────────────────────────────────────────────────────── */

/** Fast decision threshold per age band (ms). */
const FAST_THRESHOLD: Record<AgeBand, number> = {
  '3-5': 8_000, '6-7': 6_000, '8-10': 5_000, '11-13': 4_000, '14-18': 3_000,
};

/** Slow decision threshold per age band (ms). */
const SLOW_THRESHOLD: Record<AgeBand, number> = {
  '3-5': 30_000, '6-7': 25_000, '8-10': 20_000, '11-13': 15_000, '14-18': 12_000,
};

/* ── Evaluator ────────────────────────────────────────────────────────── */

/** Evaluate a single challenge response. Pure function. */
export function evaluateExecResponse(input: ExecEvalInput): ExecEvalResult {
  const { decision, skipped, ageBand } = input;

  if (skipped || !decision) {
    return {
      qualityRank: 3,
      decisionSpeed: 'slow',
      reasoningDepth: 'none',
      shouldReflect: true,
      supportMessage: SUPPORT[3][ageBand],
    };
  }

  const speed = classifySpeed(decision.decisionMs, ageBand);
  const depth = classifyReasoning(decision.reasoning, ageBand);
  const qualityRank = computeRank(speed, depth);

  return {
    qualityRank,
    decisionSpeed: speed,
    reasoningDepth: depth,
    shouldReflect: qualityRank >= 2,
    supportMessage: SUPPORT[qualityRank][ageBand],
  };
}

function classifySpeed(ms: number, band: AgeBand): 'fast' | 'moderate' | 'slow' {
  if (ms <= FAST_THRESHOLD[band]) return 'fast';
  if (ms <= SLOW_THRESHOLD[band]) return 'moderate';
  return 'slow';
}

function classifyReasoning(reasoning: string, _band: AgeBand): 'deep' | 'surface' | 'none' {
  if (reasoning === 'spoken') return 'surface'; // assume spoken = at least surface
  if (reasoning.length >= 20) return 'deep';
  if (reasoning.length >= 5) return 'surface';
  return 'none';
}

function computeRank(speed: 'fast' | 'moderate' | 'slow', depth: 'deep' | 'surface' | 'none'): QualityRank {
  if (speed === 'fast' && depth !== 'none') return 0;
  if (speed !== 'slow' && depth !== 'none') return 1;
  if (depth === 'none') return 3;
  return 2;
}

/* ── Age-banded support messages ──────────────────────────────────────── */

const SUPPORT: Record<QualityRank, Record<AgeBand, LocalizedString>> = {
  0: {
    '3-5':   { en: 'You picked the first step right away AND explained why! You ARE a planner!', hi: 'Pehla qadam turant chuna AUR bataya kyun! Tum ek planner ho!', es: 'Elegiste el primer paso de inmediato Y explicaste por que! ERES un planificador!' },
    '6-7':   { en: 'Fast decision AND great reasoning! Your brain is learning to plan ahead.', hi: 'Turant faisla AUR acchhi soch! Tumhara dimaag plan karna seekh raha hai.', es: 'Decision rapida Y gran razonamiento! Tu cerebro esta aprendiendo a planificar.' },
    '8-10':  { en: 'Quick initiation with clear reasoning. That combination is rare — it shows executive function at work.', hi: 'Turant shuruat clear reasoning ke saath. Ye rare combination executive function dikhata hai.', es: 'Iniciacion rapida con razonamiento claro. Esa combinacion es rara — muestra la funcion ejecutiva en accion.' },
    '11-13': { en: 'You demonstrated decisive action with justified reasoning. That is strategic thinking.', hi: 'Tumne decisive action demonstrated ki justified reasoning ke saath. Yahi strategic thinking hai.', es: 'Demostraste accion decisiva con razonamiento justificado. Eso es pensamiento estrategico.' },
    '14-18': { en: 'Efficient prioritization with articulated rationale. You ARE someone who starts AND finishes.', hi: 'Efficient prioritization articulated rationale ke saath. Tum woh ho jo shuru bhi karta hai AUR finish bhi.', es: 'Priorizacion eficiente con justificacion articulada. ERES alguien que empieza Y termina.' },
  },
  1: {
    '3-5':   { en: 'You picked a step and thought about it! Good thinking!', hi: 'Tumne step chuna aur uske baare mein socha! Achhi soch!', es: 'Elegiste un paso y pensaste en el! Buen pensamiento!' },
    '6-7':   { en: 'Nice choice! Next time, try to tell me WHY even faster.', hi: 'Acchha choice! Agali baar aur jaldi batao KYUN.', es: 'Buena eleccion! La proxima vez intenta decirme POR QUE aun mas rapido.' },
    '8-10':  { en: 'Solid first step. To sharpen: can you think of WHY before you tap?', hi: 'Achha pehla qadam. Sharp karne ke liye: tap karne se pehle KYUN soch sakte ho?', es: 'Buen primer paso. Para afinar: puedes pensar en POR QUE antes de tocar?' },
    '11-13': { en: 'Good prioritization. Try articulating the trade-off: why THIS step before the others?', hi: 'Acchhi prioritization. Trade-off articulate karo: ye step pehle KYUN?', es: 'Buena priorizacion. Intenta articular: POR QUE este paso antes que los demas?' },
    '14-18': { en: 'Sound decision. Consider building a mental model: what is the dependency chain?', hi: 'Achha faisla. Mental model banao: dependency chain kya hai?', es: 'Decision solida. Considera construir un modelo mental: cual es la cadena de dependencias?' },
  },
  2: {
    '3-5':   { en: 'You chose a step — that is a start! Which one felt most important?', hi: 'Tumne step chuna — shuruat hai! Kaunsa sabse important laga?', es: 'Elegiste un paso — es un comienzo! Cual se sintio mas importante?' },
    '6-7':   { en: 'Good try! Think about what happens FIRST in real life.', hi: 'Acchhi koshish! Real life mein PEHLE kya hota hai socho.', es: 'Buen intento! Piensa en que pasa PRIMERO en la vida real.' },
    '8-10':  { en: 'You picked a step. Think about: what MUST happen before anything else?', hi: 'Step chuna. Socho: kisi bhi cheez se PEHLE kya hona zaroori hai?', es: 'Elegiste un paso. Piensa: que DEBE pasar antes que todo lo demas?' },
    '11-13': { en: 'Interesting choice. Try sequencing: if you skip this step, what breaks?', hi: 'Dilchasp choice. Sequencing try karo: agar ye skip karo toh kya tootega?', es: 'Eleccion interesante. Intenta secuenciar: si saltas este paso, que se rompe?' },
    '14-18': { en: 'Consider the prerequisite chain: which step has ZERO dependencies?', hi: 'Prerequisite chain consider karo: kaunse step ki ZERO dependencies hain?', es: 'Considera la cadena de prerequisitos: que paso tiene CERO dependencias?' },
  },
  3: {
    '3-5':   { en: 'No worries! Choosing what to do first is tricky. Want to try with help?', hi: 'Koi baat nahi! Pehle kya karein ye tricky hai. Help ke saath try karein?', es: 'No te preocupes! Elegir que hacer primero es complicado. Quieres intentar con ayuda?' },
    '6-7':   { en: 'Thinking about steps is hard! Let me help: what is the TINIEST thing you could do?', hi: 'Steps ke baare mein sochna hard hai! SABSE CHHOTII cheez kya kar sakte ho?', es: 'Pensar en pasos es dificil! Cual es la cosa MAS PEQUENA que podrias hacer?' },
    '8-10':  { en: 'Sometimes starting is the hardest part. Try: what is the ONE thing that takes under 30 seconds?', hi: 'Kabhi shuru karna sabse mushkil hota hai. Try: 30 seconds se kam mein kya ho sakta hai?', es: 'A veces empezar es lo mas dificil. Intenta: que cosa toma menos de 30 segundos?' },
    '11-13': { en: 'Initiation is an executive function skill. Strategy: make the first step SO small it feels effortless.', hi: 'Initiation ek executive function skill hai. Strategy: pehla step ITNA chhota banao ki effortless lage.', es: 'La iniciacion es una habilidad ejecutiva. Estrategia: haz el primer paso TAN pequeño que se sienta sin esfuerzo.' },
    '14-18': { en: 'Task initiation difficulty is well-researched. Proven strategy: 2-minute rule — if it takes under 2 minutes, start NOW.', hi: '2-minute rule: agar 2 minute se kam lagta hai, ABHI shuru karo.', es: 'Estrategia probada: regla de 2 minutos — si toma menos de 2 minutos, empieza AHORA.' },
  },
};

