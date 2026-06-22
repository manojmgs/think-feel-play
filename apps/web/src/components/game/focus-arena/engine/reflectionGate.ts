/**
 * Focus Arena — Reflection Gate.
 *
 * Fires when qualityRank >= 2. Pattern mirrors Logic Detectives gate
 * but focused on EXECUTIVE FUNCTION (initiation, sequencing, planning).
 *
 * Gate language formula:
 *   Step 1  VALIDATE: honour the child's decision
 *   Step 2  REFRAME:  reframe through sequencing/planning lens
 *   Step 3  INVITE:   specific strategy to try
 *
 * Under-7: interactive only ('retry'). Ages 8+: 'retry', 'breakdown', 'easier'.
 *
 * @module focus-arena/engine/reflectionGate
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/pedagogy';
import type { QualityRank } from './evaluator';

/* ── Types ────────────────────────────────────────────────────────────── */

export type ExecGateExit = 'retry' | 'breakdown' | 'easier';

export interface ExecReflectionInput {
  readonly challengeId: string;
  readonly subSkill: string;
  readonly qualityRank: QualityRank;
  readonly ageBand: AgeBand;
  readonly decisionSpeed: 'fast' | 'moderate' | 'slow';
  readonly reasoningDepth: 'deep' | 'surface' | 'none';
  readonly profileId: string;
  readonly sessionId: string;
}

export interface ExecReflectionOutput {
  readonly shouldFire: boolean;
  readonly gateLanguage: {
    readonly validate: LocalizedString;
    readonly reframe: LocalizedString;
    readonly invite: LocalizedString;
  };
  readonly exits: readonly ExecGateExit[];
  readonly isInteractive: boolean;
  readonly breakdownHint: LocalizedString | null;
}

export interface ExecReflectionEvent {
  readonly profileId: string;
  readonly sessionId: string;
  readonly challengeId: string;
  readonly subSkill: string;
  readonly ageBand: AgeBand;
  readonly qualityRank: QualityRank;
  readonly exitChosen: ExecGateExit;
  readonly postRetryQualityRank: QualityRank | null;
  readonly timestamp: number;
}

/* ── Gate logic ───────────────────────────────────────────────────────── */

const EMPTY_LANG = { validate: { en: '', hi: '', es: '' }, reframe: { en: '', hi: '', es: '' }, invite: { en: '', hi: '', es: '' } };

export function evaluateExecReflection(input: ExecReflectionInput): ExecReflectionOutput {
  const { qualityRank, ageBand, reasoningDepth } = input;

  if (qualityRank < 2) {
    return { shouldFire: false, gateLanguage: EMPTY_LANG, exits: [], isInteractive: false, breakdownHint: null };
  }

  const isYoung = ageBand === '3-5' || ageBand === '5-7';
  const exits: ExecGateExit[] = isYoung ? ['retry'] : ['retry', 'breakdown', 'easier'];

  const scenario: 'skipped' | 'noReason' | 'slow' =
    qualityRank >= 3 ? 'skipped' :
    reasoningDepth === 'none' ? 'noReason' : 'slow';

  const lang = GATE_LANG[scenario][ageBand];
  const hint = scenario === 'skipped' ? BREAKDOWN_HINTS[ageBand] : null;

  return { shouldFire: true, gateLanguage: lang, exits, isInteractive: isYoung, breakdownHint: hint };
}

/* ── Gate language ────────────────────────────────────────────────────── */

type Scenario = 'skipped' | 'noReason' | 'slow';
type LangSet = { validate: LocalizedString; reframe: LocalizedString; invite: LocalizedString };

const GATE_LANG: Record<Scenario, Record<AgeBand, LangSet>> = {
  skipped: {
    '3-5': {
      validate: { en: 'Choosing is hard — that is okay!', hi: 'Chunna mushkil hai — koi baat nahi!', es: 'Elegir es dificil — esta bien!' },
      reframe: { en: 'Even picking up ONE thing is a great start.', hi: 'EK cheez uthana bhi acchhi shuruat hai.', es: 'Incluso tomar UNA cosa es un gran comienzo.' },
      invite: { en: 'What is the SMALLEST thing here? Tap it!', hi: 'Yahan SABSE CHHOTI cheez kya hai? Tap karo!', es: 'Cual es la cosa MAS PEQUENA aqui? Tocala!' },
    },
    '5-7': {
      validate: { en: 'Thinking about what to do first takes practice!', hi: 'Pehle kya karein ye sochna practice chahta hai!', es: 'Pensar en que hacer primero requiere practica!' },
      reframe: { en: 'Every helper starts with just one tiny step.', hi: 'Har helper ek chhote qadam se shuru karta hai.', es: 'Cada ayudante comienza con un paso pequenito.' },
      invite: { en: 'Help me: point to the EASIEST one to start with!', hi: 'Meri help karo: SABSE AASAAN cheez dikhao!', es: 'Ayudame: senala la MAS FACIL para empezar!' },
    },
    '8-10': {
      validate: { en: 'Recognizing that you are stuck is actually a smart move.', hi: 'Ye pehchanna ki stuck ho actually smart move hai.', es: 'Reconocer que estas atascado es en realidad una jugada inteligente.' },
      reframe: { en: 'Task paralysis happens when the task feels too big. The trick: make step 1 TINY.', hi: 'Task paralysis tab hota hai jab task bada lagta hai. Trick: step 1 CHHOTA banao.', es: 'La paralisis ocurre cuando la tarea parece grande. Truco: haz el paso 1 DIMINUTO.' },
      invite: { en: 'What takes the LEAST effort? Start there.', hi: 'SABSE KAM effort kya lagega? Wahan se shuru karo.', es: 'Que requiere MENOS esfuerzo? Empieza ahi.' },
    },
    '11-13': {
      validate: { en: 'Deciding not to decide is itself a decision — awareness is step one.', hi: 'Faisla na karna bhi ek faisla hai — awareness step one hai.', es: 'Decidir no decidir es en si una decision — la conciencia es el paso uno.' },
      reframe: { en: 'Executive function research: break the task into 3 steps and ONLY look at step 1.', hi: 'Research: task ko 3 steps mein todo aur SIRF step 1 dekho.', es: 'Investigacion: divide la tarea en 3 pasos y SOLO mira el paso 1.' },
      invite: { en: 'Name the 3 steps out loud. Now tap ONLY step 1.', hi: '3 steps bolke batao. Ab SIRF step 1 tap karo.', es: 'Nombra los 3 pasos en voz alta. Ahora toca SOLO el paso 1.' },
    },
    '14-17': {
      validate: { en: 'Task avoidance is a well-documented executive function challenge.', hi: 'Task avoidance ek well-documented executive function challenge hai.', es: 'Evitar tareas es un desafio ejecutivo bien documentado.' },
      reframe: { en: 'The 2-minute rule: if the first step takes under 2 minutes, do it NOW.', hi: '2-minute rule: agar pehla step 2 min se kam mein ho, ABHI karo.', es: 'Regla de 2 minutos: si el primer paso toma menos de 2 min, hazlo AHORA.' },
      invite: { en: 'What is the prerequisite with ZERO dependencies? That is your entry point.', hi: 'ZERO dependencies wala prerequisite kya hai? Wahi entry point hai.', es: 'Cual es el prerequisito con CERO dependencias? Ese es tu punto de entrada.' },
    },
  },
  noReason: {
    '3-5': {
      validate: { en: 'You picked one — nice!', hi: 'Tumne ek chuna — acchha!', es: 'Elegiste uno — bien!' },
      reframe: { en: 'Knowing WHY helps your brain remember next time.', hi: 'KYUN jaanna brain ko agali baar yaad rakhne mein help karta hai.', es: 'Saber POR QUE ayuda a tu cerebro recordar la proxima vez.' },
      invite: { en: 'Can you tell a grown-up WHY you picked that one?', hi: 'Kya kisi bade ko bata sakte ho ye KYUN chuna?', es: 'Puedes decirle a un mayor POR QUE elegiste ese?' },
    },
    '5-7': {
      validate: { en: 'Great — you made a choice!', hi: 'Acchha — tumne choice ki!', es: 'Genial — hiciste una eleccion!' },
      reframe: { en: 'When we say WHY, our brain gets stronger at making good choices.', hi: 'Jab hum KYUN bolte hain, brain better choices karna seekhta hai.', es: 'Cuando decimos POR QUE, nuestro cerebro se fortalece en tomar buenas decisiones.' },
      invite: { en: 'Try again and this time TELL someone why!', hi: 'Dubara try karo aur is baar kisi ko BATAO kyun!', es: 'Intenta de nuevo y esta vez DILE a alguien por que!' },
    },
    '8-10': {
      validate: { en: 'You chose a step — that shows decision-making.', hi: 'Tumne step chuna — ye decision-making dikhata hai.', es: 'Elegiste un paso — eso muestra toma de decisiones.' },
      reframe: { en: 'Adding reasoning to decisions builds metacognition — thinking ABOUT your thinking.', hi: 'Decisions mein reasoning add karna metacognition build karta hai.', es: 'Agregar razonamiento a las decisiones construye metacognicion — pensar SOBRE tu pensamiento.' },
      invite: { en: 'Finish this sentence: I chose this because ___', hi: 'Ye sentence complete karo: Maine ye isliye chuna kyunki ___', es: 'Completa esta oracion: Elegi esto porque ___' },
    },
    '11-13': {
      validate: { en: 'Quick decisions are good — but justification makes them GREAT.', hi: 'Quick decisions acchhe hain — par justification unhe GREAT banata hai.', es: 'Las decisiones rapidas son buenas — pero la justificacion las hace GENIALES.' },
      reframe: { en: 'Leaders explain their reasoning. It builds trust and catches errors early.', hi: 'Leaders apna reasoning explain karte hain. Trust build hota hai aur errors jaldi milte hain.', es: 'Los lideres explican su razonamiento. Construye confianza y detecta errores temprano.' },
      invite: { en: 'What would happen if you did a DIFFERENT step first? Compare.', hi: 'Agar DIFFERENT step pehle karte toh kya hota? Compare karo.', es: 'Que pasaria si hicieras un paso DIFERENTE primero? Compara.' },
    },
    '14-17': {
      validate: { en: 'You demonstrated decisiveness.', hi: 'Tumne decisiveness demonstrate ki.', es: 'Demostraste capacidad de decision.' },
      reframe: { en: 'Articulating rationale strengthens prefrontal cortex pathways. Written reasoning > unexamined instinct.', hi: 'Rationale articulate karna prefrontal cortex ko strong banata hai.', es: 'Articular la justificacion fortalece las vias del cortex prefrontal.' },
      invite: { en: 'Try: "I chose X because Y, and not Z because W."', hi: 'Try: "X isliye chuna kyunki Y, aur Z nahi kyunki W."', es: 'Intenta: "Elegi X porque Y, y no Z porque W."' },
    },
  },
  slow: {
    '3-5': {
      validate: { en: 'You thought carefully — that shows patience!', hi: 'Dhyan se socha — ye patience dikhata hai!', es: 'Pensaste con cuidado — eso muestra paciencia!' },
      reframe: { en: 'Next time, try to pick FAST — like a superhero!', hi: 'Agali baar JALDI chuno — superhero ki tarah!', es: 'La proxima vez elige RAPIDO — como un superheroe!' },
      invite: { en: 'Ready? Pick the first thing that feels right. GO!', hi: 'Ready? Jo sahi lage usse chuno. GO!', es: 'Listo? Elige lo primero que se sienta bien. YA!' },
    },
    '5-7': {
      validate: { en: 'Taking time to decide is thoughtful.', hi: 'Faisla karne mein waqt lena thoughtful hai.', es: 'Tomarse tiempo para decidir es reflexivo.' },
      reframe: { en: 'BUT — sometimes starting FAST is the most important skill.', hi: 'PAR — kabhi FAST start karna sabse important skill hai.', es: 'PERO — a veces empezar RAPIDO es la habilidad mas importante.' },
      invite: { en: 'Challenge: can you pick in 3 seconds? 3... 2... 1... GO!', hi: 'Challenge: 3 seconds mein chun sakte ho? 3... 2... 1... GO!', es: 'Reto: puedes elegir en 3 segundos? 3... 2... 1... YA!' },
    },
    '8-10': {
      validate: { en: 'Careful thinking has value.', hi: 'Dhyan se sochne ka value hai.', es: 'Pensar con cuidado tiene valor.' },
      reframe: { en: 'For INITIATION tasks, speed matters. The goal is not perfect — it is STARTED.', hi: 'INITIATION tasks mein speed matter karti hai. Goal perfect nahi — STARTED hai.', es: 'En tareas de INICIACION la velocidad importa. La meta no es perfecto — es EMPEZAR.' },
      invite: { en: 'Try the "just start" rule: pick anything and adjust after.', hi: '"Just start" rule try karo: kuch bhi chuno aur baad mein adjust karo.', es: 'Prueba la regla "solo empieza": elige cualquier cosa y ajusta despues.' },
    },
    '11-13': {
      validate: { en: 'Analysis is good, but analysis paralysis is real.', hi: 'Analysis acchha hai, par analysis paralysis real hai.', es: 'El analisis es bueno, pero la paralisis por analisis es real.' },
      reframe: { en: 'Research: 80% of "first step" decisions are reversible. Start, then iterate.', hi: 'Research: 80% "pehla step" decisions reversible hote hain. Shuru karo, phir iterate karo.', es: 'Investigacion: 80% de decisiones del "primer paso" son reversibles. Empieza, luego itera.' },
      invite: { en: 'Set a 5-second timer in your head. When it expires, TAP.', hi: '5-second timer set karo. Expire hone pe TAP karo.', es: 'Pon un temporizador de 5 segundos. Cuando expire, TOCA.' },
    },
    '14-17': {
      validate: { en: 'Thorough analysis demonstrated.', hi: 'Thorough analysis demonstrate ki.', es: 'Analisis exhaustivo demostrado.' },
      reframe: { en: 'Perfectionism in initiation is a known executive function trap. "Done > Perfect."', hi: 'Initiation mein perfectionism ek known EF trap hai. "Done > Perfect."', es: 'El perfeccionismo en la iniciacion es una trampa ejecutiva conocida. "Hecho > Perfecto."' },
      invite: { en: 'Commit to 60% confidence. If the step is "good enough," start. Refine in motion.', hi: '60% confidence pe commit karo. "Good enough" ho toh shuru karo. Motion mein refine karo.', es: 'Comprometete al 60% de confianza. Si el paso es "suficientemente bueno", empieza. Refina en movimiento.' },
    },
  },
};

const BREAKDOWN_HINTS: Record<AgeBand, LocalizedString> = {
  '3-5':   { en: 'Think: what is the TINIEST thing you can do?', hi: 'Socho: SABSE CHHOTI cheez kya kar sakte ho?', es: 'Piensa: cual es la cosa MAS DIMINUTA que puedes hacer?' },
  '5-7':   { en: 'Break it into 3 tiny pieces. Which piece is first?', hi: 'Ise 3 chhote tukdon mein todo. Pehla tukda kaunsa?', es: 'Dividelo en 3 pedacitos. Cual pedacito va primero?' },
  '8-10':  { en: 'Name 3 steps. Now forget steps 2 and 3. Only do step 1.', hi: '3 steps bolo. Ab steps 2 aur 3 bhool jao. SIRF step 1 karo.', es: 'Nombra 3 pasos. Ahora olvida pasos 2 y 3. SOLO haz el paso 1.' },
  '11-13': { en: 'David Allen approach: What is the very NEXT physical action?', hi: 'David Allen approach: Bilkul AGLA physical action kya hai?', es: 'Enfoque David Allen: Cual es la proxima accion FISICA?' },
  '14-17': { en: 'Prerequisites first. What has ZERO dependencies? Start there.', hi: 'Pehle prerequisites. ZERO dependencies wala kya hai? Wahan se shuru.', es: 'Prerequisitos primero. Que tiene CERO dependencias? Empieza ahi.' },
};

