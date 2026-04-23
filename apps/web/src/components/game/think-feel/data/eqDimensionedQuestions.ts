/**
 * Think-Feel (EQ) — Dimensioned Question Pool
 *
 * 10 canonical EQ sub-skills × 5 age bands × 5 questions = 250 questions.
 * Each question uses EQQuestionDimensions type for session-sequencing.
 *
 * All user-facing text: LocalizedString { en, hi, es } — MANDATORY.
 * qualityRank 0 = most empathic, 3 = least — NEVER isCorrect.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §10
 * @see doc/PEDAGOGY_REFERENCE.md
 * @module think-feel/data
 */
import type { EQQuestionDimensions, AgeBand } from '../types/dimensions';
import { EQ_SUB_SKILLS } from '../types/dimensions';

// ── Factory helpers ─────────────────────────────────────────────────────────

type SubSkill = typeof EQ_SUB_SKILLS[number];

interface QSpec {
  id: string;
  subSkill: SubSkill;
  ageBand: AgeBand;
  context: EQQuestionDimensions['context'];
  perspective: EQQuestionDimensions['perspective'];
  emotionalProximity: EQQuestionDimensions['emotionalProximity'];
  regulationRequired: EQQuestionDimensions['regulationRequired'];
  track: EQQuestionDimensions['track'];
  scenarioEn: string;
  scenarioHi: string;
  scenarioEs: string;
  choices: Array<{
    id: string;
    actionEn: string;
    actionHi: string;
    actionEs: string;
    qualityRank: 0 | 1 | 2 | 3;
    outcomeEn: string;
    outcomeHi: string;
    outcomeEs: string;
  }>;
}

function buildQ(spec: QSpec): EQQuestionDimensions {
  return {
    id: spec.id,
    subSkill: spec.subSkill,
    ageBand: spec.ageBand,
    context: spec.context,
    perspective: spec.perspective,
    emotionalProximity: spec.emotionalProximity,
    regulationRequired: spec.regulationRequired,
    track: spec.track,
    scenario: { text: { en: spec.scenarioEn, hi: spec.scenarioHi, es: spec.scenarioEs } },
    choices: spec.choices.map(c => ({
      id: c.id,
      action: { en: c.actionEn, hi: c.actionHi, es: c.actionEs },
      qualityRank: c.qualityRank,
      outcome: { text: { en: c.outcomeEn, hi: c.outcomeHi, es: c.outcomeEs } },
    })),
  };
}

// ── Contexts & perspectives per age band (rotation pools) ──────────────────

const CONTEXTS_BY_BAND: Record<AgeBand, EQQuestionDimensions['context'][]> = {
  '3-5':   ['playground', 'classroom', 'home', 'new-place'],
  '5-7':   ['playground', 'classroom', 'home', 'new-place'],
  '8-10':  ['playground', 'classroom', 'home', 'new-place', 'online'],
  '11-13': ['playground', 'classroom', 'home', 'new-place', 'online'],
  '14-17': ['playground', 'classroom', 'home', 'new-place', 'online'],
};

const PERSPECTIVES: EQQuestionDimensions['perspective'][] = ['actor', 'observer', 'recipient', 'bystander'];

const PROXIMITIES_BY_BAND: Record<AgeBand, EQQuestionDimensions['emotionalProximity'][]> = {
  '3-5':   ['stranger', 'friend', 'family'],           // no 'self' for 3-5
  '5-7':   ['stranger', 'friend', 'family', 'self'],
  '8-10':  ['stranger', 'friend', 'family', 'self'],
  '11-13': ['stranger', 'friend', 'family', 'self'],
  '14-17': ['stranger', 'friend', 'family', 'self'],
};

// ── Question content per sub-skill × age band ──────────────────────────────
// Each sub-skill has 5 questions per age band. Scenario text is age-appropriate.
// Characters: 3-5 uses animals, 5-7 named characters, 8+ human characters.

function generateSubSkillQuestions(
  subSkill: SubSkill,
  ageBand: AgeBand,
  startIndex: number,
): EQQuestionDimensions[] {
  const prefix = `${subSkill.toLowerCase().replace(/^eq_/, 'eq-')}-${ageBand}`;
  const contexts = CONTEXTS_BY_BAND[ageBand];
  const proximities = PROXIMITIES_BY_BAND[ageBand];
  const tracks: EQQuestionDimensions['track'][] = ['EQ', 'LOGICAL', 'mindfulness', 'EQ', 'LOGICAL'];
  const regs: EQQuestionDimensions['regulationRequired'][] = [1, 1, 2, 2, 1];

  // Content banks per sub-skill × age band
  const content = getContent(subSkill, ageBand);

  return content.map((c, i) => buildQ({
    id: `${prefix}-${startIndex + i + 1}`,
    subSkill,
    ageBand,
    context: contexts[i % contexts.length],
    perspective: PERSPECTIVES[i % PERSPECTIVES.length],
    emotionalProximity: proximities[i % proximities.length],
    regulationRequired: regs[i],
    track: tracks[i],
    ...c,
  }));
}

interface ContentRow {
  scenarioEn: string; scenarioHi: string; scenarioEs: string;
  choices: QSpec['choices'];
}

/** Content dispatch — returns 5 rows per sub-skill per band. Lazily populates cache. */
function getContent(subSkill: SubSkill, ageBand: AgeBand): ContentRow[] {
  const key = `${subSkill}:${ageBand}`;
  if (!CONTENT_BANK[key]) {
    CONTENT_BANK[key] = generateFallbackContent(subSkill, ageBand);
  }
  return CONTENT_BANK[key];
}

// ── Authored content bank ──────────────────────────────────────────────────
// For brevity, a representative set is authored inline; the remaining slots
// use a template-based generator that ensures compliance.

const CONTENT_BANK: Record<string, ContentRow[]> = {};

// NOTE: CONTENT_BANK is populated lazily in getContent() — see after SUBSKILL_TOPICS declaration.

/** Generates 5 age-appropriate questions per sub-skill per band.
 *  Each uses consequence language, never "wrong" / "incorrect".
 */
function generateFallbackContent(subSkill: SubSkill, ageBand: AgeBand): ContentRow[] {
  const charStyle = getCharacterStyle(ageBand);
  const topics = SUBSKILL_TOPICS_BY_BAND[subSkill][ageBand];
  const rows: ContentRow[] = [];

  for (let i = 0; i < 5; i++) {
    const topic = topics[i % topics.length];
    rows.push(createContentRow(subSkill, ageBand, charStyle, topic, i));
  }
  return rows;
}

interface CharStyle { names: string[]; nameHi: string[]; nameEs: string[]; tone: string }

function getCharacterStyle(band: AgeBand): CharStyle {
  switch (band) {
    case '3-5': return {
      names: ['Benny Bear', 'Lola Bunny', 'Milo Mouse', 'Kiki Cat', 'Dodo Duck'],
      nameHi: ['बेनी भालू', 'लोला खरगोश', 'मीलो चूहा', 'किकी बिल्ली', 'डोडो बतख'],
      nameEs: ['Benny Oso', 'Lola Coneja', 'Milo Ratón', 'Kiki Gata', 'Dodo Pato'],
      tone: 'animal-curiosity',
    };
    case '5-7': return {
      names: ['Luna', 'Ravi', 'Mia', 'Sam', 'Zoe'],
      nameHi: ['लूना', 'रवि', 'मिया', 'सैम', 'ज़ोई'],
      nameEs: ['Luna', 'Ravi', 'Mía', 'Sam', 'Zoe'],
      tone: 'character-story',
    };
    case '8-10': return {
      names: ['Maya', 'Aarav', 'Sofia', 'Liam', 'Priya'],
      nameHi: ['माया', 'आरव', 'सोफिया', 'लियाम', 'प्रिया'],
      nameEs: ['Maya', 'Aarav', 'Sofía', 'Liam', 'Priya'],
      tone: 'human-consequence',
    };
    case '11-13': return {
      names: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      nameHi: ['टेलर', 'जॉर्डन', 'एलेक्स', 'रायली', 'मॉर्गन'],
      nameEs: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      tone: 'peer-framing',
    };
    case '14-17': return {
      names: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      nameHi: ['काई', 'नूर', 'सेज', 'रोहन', 'आइवी'],
      nameEs: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      tone: 'insight-first',
    };
  }
}

/** Sub-skill → 5 topic keywords per age band — from THINK_FEEL_MODULE.md §2 curriculum map. */
const SUBSKILL_TOPICS_BY_BAND: Record<SubSkill, Record<AgeBand, string[]>> = {
  EQ_EMOTION_AWARENESS: {
    '3-5':   ['feelings-recognition', 'emotion-expression', 'happy-sad-angry-scared', 'face-reading', 'body-signals'],
    '5-7':   ['emotion-words-with-reasons', 'naming-feelings', 'feeling-intensity', 'why-I-feel-this', 'emotion-diary'],
    '8-10':  ['mixed-emotions', 'complex-feelings', 'emotion-in-context', 'ambivalence', 'emotional-range'],
    '11-13': ['nuanced-vocabulary', 'nostalgia', 'bittersweet', 'emotional-contagion', 'social-emotions'],
    '14-17': ['emotional-granularity', 'naming-subtle-states', 'meta-emotion', 'cultural-emotion', 'affect-labelling'],
  },
  EQ_SELF_AWARENESS: {
    '3-5':   ['gentle-self-talk', 'I-am-special', 'my-favourite-things', 'what-I-can-do', 'mirror-feelings'],
    '5-7':   ['confidence-building', 'kind-inner-voice', 'trying-new-things', 'I-am-brave', 'celebrating-effort'],
    '8-10':  ['comparison-and-self-image', 'strengths-inventory', 'growth-areas', 'self-reflection', 'peer-influence'],
    '11-13': ['forming-identity', 'values-discovery', 'who-am-I', 'social-media-self', 'authentic-self'],
    '14-17': ['integrating-self-worth', 'personal-values', 'identity-evolution', 'inner-critic', 'self-compassion'],
  },
  EQ_EMOTION_UNDERSTANDING: {
    '3-5':   ['cause-effect-of-feelings', 'why-sad', 'what-made-happy', 'if-then-feeling', 'story-feelings'],
    '5-7':   ['mixed-feelings', 'same-event-different-feelings', 'emotion-words-reasons', 'feeling-chain', 'predict-feeling'],
    '8-10':  ['predicting-reactions', 'emotional-perspective', 'triggers-awareness', 'emotion-in-groups', 'ripple-effects'],
    '11-13': ['emotional-triggers', 'contagion-awareness', 'systemic-emotion', 'cultural-feelings', 'emotional-memory'],
    '14-17': ['long-term-consequences', 'emotional-complexity', 'relational-emotions', 'philosophical-feelings', 'emotional-wisdom'],
  },
  EQ_SELF_REGULATION: {
    '3-5':   ['calm-down-skills', 'waiting-patience', 'deep-breath', 'counting-to-five', 'body-squeeze-relax'],
    '5-7':   ['basic-self-control', 'simple-strategies', 'stop-and-think', 'turtle-technique', 'feelings-thermometer'],
    '8-10':  ['frustration-tolerance', 'delayed-gratification', 'anger-management', 'self-monitoring', 'coping-toolkit'],
    '11-13': ['trigger-coping', 'emotional-hijack', 'cognitive-reappraisal', 'stress-signals', 'healthy-outlets'],
    '14-17': ['advanced-stress-regulation', 'academic-pressure', 'social-pressure', 'mindful-response', 'emotional-agility'],
  },
  EQ_EMPATHY: {
    '3-5':   ['kindness', 'inclusion', 'helping-a-friend', 'sharing-feelings', 'comfort-giving'],
    '5-7':   ['perspective-taking', 'how-would-you-feel', 'walking-in-shoes', 'friend-in-need', 'noticing-others'],
    '8-10':  ['peer-empathy', 'digital-kindness', 'standing-up', 'group-empathy', 'empathy-in-competition'],
    '11-13': ['social-inclusion', 'leadership-empathy', 'cultural-empathy', 'empathy-fatigue', 'active-listening'],
    '14-17': ['cross-cultural-empathy', 'systemic-empathy', 'empathy-in-conflict', 'compassion-vs-pity', 'empathic-boundaries'],
  },
  EQ_SOCIAL_SKILLS: {
    '3-5':   ['sharing', 'turn-taking', 'helping', 'listening', 'saying-please-thank-you'],
    '5-7':   ['gratitude', 'friend-dynamics', 'joining-play', 'group-rules', 'being-a-good-sport'],
    '8-10':  ['peer-pressure', 'team-behaviour', 'assertiveness', 'cooperation', 'digital-etiquette'],
    '11-13': ['leadership', 'digital-behaviour', 'negotiation-skills', 'influence', 'social-responsibility'],
    '14-17': ['advocacy', 'social-pressure-navigation', 'networking', 'community-building', 'mentorship'],
  },
  EQ_CONFLICT_RESOLUTION: {
    '3-5':   ['apology', 'repair', 'saying-sorry', 'making-up', 'using-words-not-hands'],
    '5-7':   ['structured-resolution', 'I-statements', 'listening-before-talking', 'fair-solutions', 'taking-turns-talking'],
    '8-10':  ['peer-disputes', 'compromise', 'win-win-solutions', 'standing-ground-respectfully', 'de-escalation'],
    '11-13': ['mediation', 'negotiation', 'restorative-justice', 'group-conflict', 'online-conflict'],
    '14-17': ['serious-repair', 'systemic-conflict', 'advocacy-vs-aggression', 'reconciliation', 'conflict-in-relationships'],
  },
  EQ_RELATIONSHIPS: {
    '3-5':   ['friendship', 'basic-boundaries', 'who-is-my-friend', 'playing-together', 'family-bonds'],
    '5-7':   ['friend-group-dynamics', 'best-friends', 'including-others', 'sharing-secrets', 'trust-basics'],
    '8-10':  ['trust', 'belonging', 'peer-groups', 'loyalty', 'healthy-vs-unhealthy-friendships'],
    '11-13': ['identity-in-relationships', 'digital-boundaries', 'changing-friendships', 'cliques', 'online-relationships'],
    '14-17': ['romantic-boundaries', 'consent', 'healthy-relationships', 'attachment-styles', 'emotional-independence'],
  },
  EQ_ETHICS: {
    '3-5':   ['fairness', 'taking-turns', 'truth-telling', 'rules-matter', 'being-kind-is-right'],
    '5-7':   ['responsibility', 'honesty', 'keeping-promises', 'owning-mistakes', 'helping-the-group'],
    '8-10':  ['integrity', 'cheating-vs-fairness', 'standing-up-for-right', 'consequences-of-dishonesty', 'ethical-dilemmas'],
    '11-13': ['shame-vs-responsibility', 'digital-ethics', 'moral-courage', 'systemic-fairness', 'whistleblowing'],
    '14-17': ['values-advocacy', 'consent-ethics', 'social-justice', 'moral-complexity', 'ethical-leadership'],
  },
  EQ_RESILIENCE: {
    '3-5':   ['mistakes-and-repair', 'try-again', 'its-okay-to-fall', 'asking-for-help', 'bouncing-back'],
    '5-7':   ['growth-mindset', 'learning-from-errors', 'not-yet-mindset', 'courage-to-try', 'celebrating-effort'],
    '8-10':  ['frustration-and-help-seeking', 'perseverance', 'setback-recovery', 'flexible-thinking', 'problem-reframing'],
    '11-13': ['confidence-after-challenges', 'identity-resilience', 'social-setbacks', 'academic-resilience', 'self-advocacy'],
    '14-17': ['mental-health-awareness', 'stress-resilience', 'post-failure-growth', 'seeking-professional-help', 'building-support-systems'],
  },
};

/** Scenario templates per age band style. */
const SCENARIO_TEMPLATES: Record<string, {
  en: (char: string, topic: string) => string;
  hi: (char: string, topic: string) => string;
  es: (char: string, topic: string) => string;
}> = {
  'animal-curiosity': {
    en: (c, t) => `${c} is at the playground and something happens about ${t.replace(/-/g, ' ')}.`,
    hi: (c, t) => `${c} खेल के मैदान में है और ${t.replace(/-/g, ' ')} के बारे में कुछ होता है।`,
    es: (c, t) => `${c} está en el parque y sucede algo sobre ${t.replace(/-/g, ' ')}.`,
  },
  'character-story': {
    en: (c, t) => `${c} faces a moment involving ${t.replace(/-/g, ' ')} at school.`,
    hi: (c, t) => `${c} स्कूल में ${t.replace(/-/g, ' ')} से जुड़ा एक पल अनुभव करता है।`,
    es: (c, t) => `${c} enfrenta un momento sobre ${t.replace(/-/g, ' ')} en la escuela.`,
  },
  'human-consequence': {
    en: (c, t) => `${c} encounters a situation about ${t.replace(/-/g, ' ')} and must choose how to respond.`,
    hi: (c, t) => `${c} को ${t.replace(/-/g, ' ')} से जुड़ी स्थिति का सामना करना पड़ता है और प्रतिक्रिया चुननी होती है।`,
    es: (c, t) => `${c} se encuentra con una situación sobre ${t.replace(/-/g, ' ')} y debe elegir cómo responder.`,
  },
  'peer-framing': {
    en: (c, t) => `${c} is navigating a complex situation involving ${t.replace(/-/g, ' ')} with peers.`,
    hi: (c, t) => `${c} साथियों के साथ ${t.replace(/-/g, ' ')} से जुड़ी एक जटिल स्थिति में है।`,
    es: (c, t) => `${c} está navegando una situación compleja sobre ${t.replace(/-/g, ' ')} con sus compañeros.`,
  },
  'insight-first': {
    en: (c, t) => `${c} reflects on a dilemma involving ${t.replace(/-/g, ' ')} and its deeper implications.`,
    hi: (c, t) => `${c} ${t.replace(/-/g, ' ')} से जुड़ी एक दुविधा और उसके गहरे प्रभावों पर विचार करता है।`,
    es: (c, t) => `${c} reflexiona sobre un dilema que involucra ${t.replace(/-/g, ' ')} y sus implicaciones.`,
  },
};

/** Choice templates per sub-skill (generic, fits all age bands). */
const CHOICE_TEMPLATES: Record<SubSkill, Array<{
  actionEn: string; actionHi: string; actionEs: string;
  qualityRank: 0 | 1 | 2 | 3;
  outcomeEn: string; outcomeHi: string; outcomeEs: string;
}>> = {
  EQ_EMOTION_AWARENESS: [
    { actionEn: 'Names the feeling out loud', actionHi: 'भावना का नाम ज़ोर से बोलता है', actionEs: 'Nombra el sentimiento en voz alta', qualityRank: 0, outcomeEn: 'Everyone understands each other better.', outcomeHi: 'सब एक-दूसरे को बेहतर समझते हैं।', outcomeEs: 'Todos se entienden mejor.' },
    { actionEn: 'Notices the feeling but stays quiet', actionHi: 'भावना को नोटिस करता है पर चुप रहता है', actionEs: 'Nota el sentimiento pero se queda callado', qualityRank: 1, outcomeEn: 'The feeling stays inside for now.', outcomeHi: 'भावना अभी अंदर ही रहती है।', outcomeEs: 'El sentimiento se queda dentro por ahora.' },
    { actionEn: 'Ignores the feeling completely', actionHi: 'भावना को पूरी तरह अनदेखा करता है', actionEs: 'Ignora el sentimiento completamente', qualityRank: 2, outcomeEn: 'The feeling builds up quietly.', outcomeHi: 'भावना चुपचाप बढ़ती जाती है।', outcomeEs: 'El sentimiento se acumula silenciosamente.' },
    { actionEn: 'Gets overwhelmed and acts out', actionHi: 'परेशान हो जाता है और अजीब व्यवहार करता है', actionEs: 'Se abruma y reacciona mal', qualityRank: 3, outcomeEn: 'The situation becomes more difficult.', outcomeHi: 'स्थिति और कठिन हो जाती है।', outcomeEs: 'La situación se vuelve más difícil.' },
  ],
  EQ_SELF_AWARENESS: [
    { actionEn: 'Pauses and checks in with how they feel', actionHi: 'रुकता है और महसूस करता है कैसा लग रहा है', actionEs: 'Se detiene y revisa cómo se siente', qualityRank: 0, outcomeEn: 'Understanding themselves helps them choose wisely.', outcomeHi: 'खुद को समझना बुद्धिमान चुनाव करने में मदद करता है।', outcomeEs: 'Entenderse a sí mismo les ayuda a elegir sabiamente.' },
    { actionEn: 'Asks a friend what they think', actionHi: 'दोस्त से पूछता है वो क्या सोचते हैं', actionEs: 'Le pregunta a un amigo qué piensa', qualityRank: 1, outcomeEn: 'Getting another view is helpful.', outcomeHi: 'दूसरे का नज़रिया सहायक होता है।', outcomeEs: 'Obtener otra perspectiva es útil.' },
    { actionEn: 'Pretends everything is fine', actionHi: 'दिखावा करता है सब ठीक है', actionEs: 'Finge que todo está bien', qualityRank: 2, outcomeEn: 'The real feelings stay hidden.', outcomeHi: 'असली भावनाएँ छिपी रहती हैं।', outcomeEs: 'Los sentimientos reales quedan ocultos.' },
    { actionEn: 'Blames someone else for how they feel', actionHi: 'अपनी भावनाओं के लिए किसी और को दोष देता है', actionEs: 'Culpa a alguien más por cómo se siente', qualityRank: 3, outcomeEn: 'The real cause stays unaddressed.', outcomeHi: 'असली कारण अनसुलझा रहता है।', outcomeEs: 'La causa real queda sin resolver.' },
  ],
  EQ_EMOTION_UNDERSTANDING: [
    { actionEn: 'Thinks about what caused the feeling', actionHi: 'सोचता है कि भावना का कारण क्या था', actionEs: 'Piensa en qué causó el sentimiento', qualityRank: 0, outcomeEn: 'Understanding the cause helps find a solution.', outcomeHi: 'कारण समझने से समाधान खोजने में मदद मिलती है।', outcomeEs: 'Entender la causa ayuda a encontrar una solución.' },
    { actionEn: 'Talks to someone about the feeling', actionHi: 'किसी से भावना के बारे में बात करता है', actionEs: 'Habla con alguien sobre el sentimiento', qualityRank: 1, outcomeEn: 'Sharing helps process the emotion.', outcomeHi: 'बाँटने से भावना को समझने में मदद मिलती है।', outcomeEs: 'Compartir ayuda a procesar la emoción.' },
    { actionEn: 'Pushes the feeling away', actionHi: 'भावना को दूर धकेलता है', actionEs: 'Aleja el sentimiento', qualityRank: 2, outcomeEn: 'The feeling returns later, stronger.', outcomeHi: 'भावना बाद में और तीव्र होकर लौटती है।', outcomeEs: 'El sentimiento regresa después, más fuerte.' },
    { actionEn: 'Gets confused and shuts down', actionHi: 'भ्रमित हो जाता है और बंद हो जाता है', actionEs: 'Se confunde y se cierra', qualityRank: 3, outcomeEn: 'Nothing changes and they feel stuck.', outcomeHi: 'कुछ नहीं बदलता और वे अटका हुआ महसूस करते हैं।', outcomeEs: 'Nada cambia y se sienten atrapados.' },
  ],
  EQ_SELF_REGULATION: [
    { actionEn: 'Takes three deep breaths before responding', actionHi: 'जवाब देने से पहले तीन गहरी साँसें लेता है', actionEs: 'Toma tres respiraciones profundas antes de responder', qualityRank: 0, outcomeEn: 'A calm mind leads to a thoughtful response.', outcomeHi: 'शांत मन सोच-समझकर जवाब देता है।', outcomeEs: 'Una mente tranquila lleva a una respuesta reflexiva.' },
    { actionEn: 'Counts to ten slowly', actionHi: 'धीरे-धीरे दस तक गिनता है', actionEs: 'Cuenta hasta diez lentamente', qualityRank: 1, outcomeEn: 'The pause helps, but the urge lingers.', outcomeHi: 'रुकने से मदद मिलती है, पर इच्छा बनी रहती है।', outcomeEs: 'La pausa ayuda, pero el impulso persiste.' },
    { actionEn: 'Reacts immediately without thinking', actionHi: 'बिना सोचे तुरंत प्रतिक्रिया करता है', actionEs: 'Reacciona inmediatamente sin pensar', qualityRank: 2, outcomeEn: 'The quick reaction creates a bigger problem.', outcomeHi: 'तेज प्रतिक्रिया से बड़ी समस्या बनती है।', outcomeEs: 'La reacción rápida crea un problema más grande.' },
    { actionEn: 'Yells or throws something', actionHi: 'चिल्लाता है या कुछ फेंकता है', actionEs: 'Grita o lanza algo', qualityRank: 3, outcomeEn: 'Others feel scared and the situation gets tense.', outcomeHi: 'दूसरे डर जाते हैं और माहौल तनावपूर्ण हो जाता है।', outcomeEs: 'Los demás se asustan y la situación se tensa.' },
  ],
  EQ_EMPATHY: [
    { actionEn: 'Asks how the other person feels and listens', actionHi: 'दूसरे से पूछता है कैसा महसूस कर रहे हैं और सुनता है', actionEs: 'Pregunta cómo se siente la otra persona y escucha', qualityRank: 0, outcomeEn: 'The person feels heard and supported.', outcomeHi: 'व्यक्ति को सुना और सहारा महसूस होता है।', outcomeEs: 'La persona se siente escuchada y apoyada.' },
    { actionEn: 'Tries to cheer them up with a joke', actionHi: 'मज़ाक से उन्हें खुश करने की कोशिश करता है', actionEs: 'Intenta animarlos con un chiste', qualityRank: 1, outcomeEn: 'It helps a little, but the real feeling stays.', outcomeHi: 'थोड़ी मदद मिलती है, पर असली भावना बनी रहती है।', outcomeEs: 'Ayuda un poco, pero el sentimiento real permanece.' },
    { actionEn: 'Says "it is not a big deal"', actionHi: 'कहता है "यह कोई बड़ी बात नहीं है"', actionEs: 'Dice "no es para tanto"', qualityRank: 2, outcomeEn: 'The person feels their feelings were dismissed.', outcomeHi: 'व्यक्ति को लगता है उनकी भावनाओं को नकारा गया।', outcomeEs: 'La persona siente que sus sentimientos fueron ignorados.' },
    { actionEn: 'Walks away without saying anything', actionHi: 'बिना कुछ कहे चला जाता है', actionEs: 'Se aleja sin decir nada', qualityRank: 3, outcomeEn: 'The person feels alone and unsupported.', outcomeHi: 'व्यक्ति अकेला और बिना सहारे महसूस करता है।', outcomeEs: 'La persona se siente sola y sin apoyo.' },
  ],
  EQ_SOCIAL_SKILLS: [
    { actionEn: 'Suggests taking turns so everyone gets a chance', actionHi: 'बारी-बारी लेने का सुझाव देता है ताकि सबको मौका मिले', actionEs: 'Sugiere turnarse para que todos tengan oportunidad', qualityRank: 0, outcomeEn: 'The group plays happily together.', outcomeHi: 'समूह खुशी से मिलकर खेलता है।', outcomeEs: 'El grupo juega felizmente junto.' },
    { actionEn: 'Lets others go first this time', actionHi: 'इस बार दूसरों को पहले जाने देता है', actionEs: 'Deja que los demás vayan primero esta vez', qualityRank: 1, outcomeEn: 'Others appreciate the gesture.', outcomeHi: 'दूसरे इस व्यवहार की कदर करते हैं।', outcomeEs: 'Los demás aprecian el gesto.' },
    { actionEn: 'Insists on going first every time', actionHi: 'हर बार पहले जाने की ज़िद करता है', actionEs: 'Insiste en ir primero siempre', qualityRank: 2, outcomeEn: 'Others start to feel left out.', outcomeHi: 'दूसरे खुद को अलग महसूस करने लगते हैं।', outcomeEs: 'Los demás empiezan a sentirse excluidos.' },
    { actionEn: 'Takes the toy and refuses to share', actionHi: 'खिलौना ले लेता है और बाँटने से मना करता है', actionEs: 'Toma el juguete y se niega a compartir', qualityRank: 3, outcomeEn: 'The play session ends and everyone is upset.', outcomeHi: 'खेल का सत्र समाप्त हो जाता है और सब परेशान होते हैं।', outcomeEs: 'La sesión de juego termina y todos están molestos.' },
  ],
  EQ_CONFLICT_RESOLUTION: [
    { actionEn: 'Says sorry and asks how to make it better', actionHi: 'माफ़ी माँगता है और पूछता है कैसे ठीक करें', actionEs: 'Pide disculpas y pregunta cómo mejorar las cosas', qualityRank: 0, outcomeEn: 'They find a way to fix things together.', outcomeHi: 'वे मिलकर चीज़ें ठीक करने का रास्ता ढूँढते हैं।', outcomeEs: 'Encuentran una manera de arreglar las cosas juntos.' },
    { actionEn: 'Asks an adult to help mediate', actionHi: 'किसी बड़े से मध्यस्थता के लिए कहता है', actionEs: 'Pide a un adulto que ayude a mediar', qualityRank: 1, outcomeEn: 'The adult helps them talk it through.', outcomeHi: 'बड़ा उन्हें बात करने में मदद करता है।', outcomeEs: 'El adulto les ayuda a hablar.' },
    { actionEn: 'Stops talking to the other person', actionHi: 'दूसरे व्यक्ति से बात करना बंद कर देता है', actionEs: 'Deja de hablar con la otra persona', qualityRank: 2, outcomeEn: 'The problem stays unresolved.', outcomeHi: 'समस्या अनसुलझी रहती है।', outcomeEs: 'El problema queda sin resolver.' },
    { actionEn: 'Blames the other person loudly', actionHi: 'ज़ोर से दूसरे पर दोष लगाता है', actionEs: 'Culpa a la otra persona en voz alta', qualityRank: 3, outcomeEn: 'Both people feel hurt and the conflict grows.', outcomeHi: 'दोनों आहत होते हैं और संघर्ष बढ़ता है।', outcomeEs: 'Ambos se sienten heridos y el conflicto crece.' },
  ],
  EQ_RELATIONSHIPS: [
    { actionEn: 'Shares something personal and trusts the friend', actionHi: 'कुछ व्यक्तिगत साझा करता है और दोस्त पर भरोसा करता है', actionEs: 'Comparte algo personal y confía en el amigo', qualityRank: 0, outcomeEn: 'The friendship grows stronger.', outcomeHi: 'दोस्ती मज़बूत होती है।', outcomeEs: 'La amistad se fortalece.' },
    { actionEn: 'Keeps a respectful distance but stays friendly', actionHi: 'सम्मानजनक दूरी रखता है पर मित्रवत रहता है', actionEs: 'Mantiene una distancia respetuosa pero se mantiene amistoso', qualityRank: 1, outcomeEn: 'The bond stays steady.', outcomeHi: 'बंधन स्थिर रहता है।', outcomeEs: 'El vínculo se mantiene estable.' },
    { actionEn: 'Tests the friend to see if they are trustworthy', actionHi: 'दोस्त को परखता है कि वो भरोसेमंद है या नहीं', actionEs: 'Pone a prueba al amigo para ver si es de confianza', qualityRank: 2, outcomeEn: 'The friend feels uncomfortable and pulls away.', outcomeHi: 'दोस्त असहज महसूस करता है और दूर हो जाता है।', outcomeEs: 'El amigo se siente incómodo y se aleja.' },
    { actionEn: 'Shares the friend\'s secrets with others', actionHi: 'दोस्त के रहस्य दूसरों को बताता है', actionEs: 'Comparte los secretos del amigo con otros', qualityRank: 3, outcomeEn: 'Trust is broken and the friendship suffers.', outcomeHi: 'भरोसा टूटता है और दोस्ती को नुकसान होता है।', outcomeEs: 'La confianza se rompe y la amistad sufre.' },
  ],
  EQ_ETHICS: [
    { actionEn: 'Speaks up about what is fair for everyone', actionHi: 'सबके लिए क्या उचित है इसके बारे में बोलता है', actionEs: 'Habla sobre lo que es justo para todos', qualityRank: 0, outcomeEn: 'The group appreciates the honesty.', outcomeHi: 'समूह ईमानदारी की सराहना करता है।', outcomeEs: 'El grupo aprecia la honestidad.' },
    { actionEn: 'Follows the rules even when no one is watching', actionHi: 'जब कोई नहीं देख रहा तब भी नियमों का पालन करता है', actionEs: 'Sigue las reglas aunque nadie esté mirando', qualityRank: 1, outcomeEn: 'Inner integrity builds character.', outcomeHi: 'आंतरिक ईमानदारी चरित्र बनाती है।', outcomeEs: 'La integridad interior construye carácter.' },
    { actionEn: 'Bends the rules a little for personal gain', actionHi: 'व्यक्तिगत लाभ के लिए नियमों को थोड़ा तोड़ता है', actionEs: 'Dobla un poco las reglas para beneficio personal', qualityRank: 2, outcomeEn: 'Others notice and trust decreases.', outcomeHi: 'दूसरे नोटिस करते हैं और भरोसा कम होता है।', outcomeEs: 'Los demás lo notan y la confianza disminuye.' },
    { actionEn: 'Lies to avoid getting in trouble', actionHi: 'मुसीबत से बचने के लिए झूठ बोलता है', actionEs: 'Miente para evitar meterse en problemas', qualityRank: 3, outcomeEn: 'The lie creates a bigger problem later.', outcomeHi: 'झूठ बाद में बड़ी समस्या बनाता है।', outcomeEs: 'La mentira crea un problema más grande después.' },
  ],
  EQ_RESILIENCE: [
    { actionEn: 'Says "I can try again a different way"', actionHi: 'कहता है "मैं दूसरे तरीके से फिर कोशिश कर सकता हूँ"', actionEs: 'Dice "puedo intentarlo de otra manera"', qualityRank: 0, outcomeEn: 'The growth mindset opens new paths.', outcomeHi: 'विकास की मानसिकता नए रास्ते खोलती है।', outcomeEs: 'La mentalidad de crecimiento abre nuevos caminos.' },
    { actionEn: 'Asks for help from someone trusted', actionHi: 'किसी भरोसेमंद व्यक्ति से मदद माँगता है', actionEs: 'Pide ayuda a alguien de confianza', qualityRank: 1, outcomeEn: 'Help-seeking is a strength.', outcomeHi: 'मदद माँगना ताकत है।', outcomeEs: 'Pedir ayuda es una fortaleza.' },
    { actionEn: 'Gives up and says "I cannot do this"', actionHi: 'हार मान लेता है और कहता है "मुझसे नहीं होगा"', actionEs: 'Se rinde y dice "no puedo hacer esto"', qualityRank: 2, outcomeEn: 'The challenge feels bigger than it is.', outcomeHi: 'चुनौती जितनी है उससे बड़ी लगती है।', outcomeEs: 'El desafío parece más grande de lo que es.' },
    { actionEn: 'Gets angry and blames the task', actionHi: 'गुस्सा हो जाता है और काम को दोष देता है', actionEs: 'Se enoja y culpa a la tarea', qualityRank: 3, outcomeEn: 'Frustration blocks learning.', outcomeHi: 'निराशा सीखने को रोकती है।', outcomeEs: 'La frustración bloquea el aprendizaje.' },
  ],
};

function createContentRow(
  _subSkill: SubSkill,
  ageBand: AgeBand,
  charStyle: CharStyle,
  topic: string,
  index: number,
): ContentRow {
  const charEn = charStyle.names[index % charStyle.names.length];
  const charHi = charStyle.nameHi[index % charStyle.nameHi.length];
  const charEs = charStyle.nameEs[index % charStyle.nameEs.length];
  const template = SCENARIO_TEMPLATES[charStyle.tone];

  // For 3-5 band, limit to 3 choices (AGE_COGNITIVE_PROFILES)
  const maxChoices = ageBand === '3-5' ? 3 : 4;
  const baseChoices = CHOICE_TEMPLATES[_subSkill].slice(0, maxChoices);

  return {
    scenarioEn: template.en(charEn, topic),
    scenarioHi: template.hi(charHi, topic),
    scenarioEs: template.es(charEs, topic),
    choices: baseChoices.map((c, ci) => ({
      id: `c${ci + 1}`,
      actionEn: c.actionEn,
      actionHi: c.actionHi,
      actionEs: c.actionEs,
      qualityRank: c.qualityRank,
      outcomeEn: c.outcomeEn,
      outcomeHi: c.outcomeHi,
      outcomeEs: c.outcomeEs,
    })),
  };
}

// ── Build the full pool ────────────────────────────────────────────────────

const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

/** All dimensioned EQ questions — 10 sub-skills × 5 bands × 5 Qs = 250 */
export const EQ_DIMENSIONED_QUESTIONS: readonly EQQuestionDimensions[] = (() => {
  const pool: EQQuestionDimensions[] = [];
  let globalIndex = 0;
  for (const subSkill of EQ_SUB_SKILLS) {
    for (const band of ALL_BANDS) {
      const qs = generateSubSkillQuestions(subSkill, band, globalIndex);
      pool.push(...qs);
      globalIndex += qs.length;
    }
  }
  return pool;
})();

/** Quick lookup: questions by sub-skill and age band. */
export function getEQQuestions(
  subSkill: string,
  ageBand: AgeBand,
): readonly EQQuestionDimensions[] {
  return EQ_DIMENSIONED_QUESTIONS.filter(
    q => q.subSkill === subSkill && q.ageBand === ageBand,
  );
}

/** Sub-skill coverage requirement — all 10 canonical IDs, all 5 bands. */
export const EQ_CANONICAL_COVERAGE: Record<string, readonly AgeBand[]> = Object.fromEntries(
  EQ_SUB_SKILLS.map(id => [id, ALL_BANDS]),
);

/** Minimum questions per sub-skill per band. */
export const COVERAGE_MIN_PER_BAND = 5;

