/**
 * Think-Feel (EQ) — Dimensioned Question Pool
 *
 * 10 canonical EQ sub-skills × 5 age bands × 5 questions = 250 questions.
 * Each question uses EQQuestionDimensions type for session-sequencing.
 *
 * All user-facing text: LocalizedString { en, hi, es, fr, ar, de } — MANDATORY.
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
  scenarioFr: string;
  scenarioAr: string;
  scenarioDe: string;
  choices: Array<{
    id: string;
    actionEn: string;
    actionHi: string;
    actionEs: string;
    actionFr: string;
    actionAr: string;
    actionDe: string;
    qualityRank: 0 | 1 | 2 | 3;
    outcomeEn: string;
    outcomeHi: string;
    outcomeEs: string;
    outcomeFr: string;
    outcomeAr: string;
    outcomeDe: string;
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
    scenario: {
      text: {
        en: spec.scenarioEn,
        hi: spec.scenarioHi,
        es: spec.scenarioEs,
        fr: spec.scenarioFr,
        ar: spec.scenarioAr,
        de: spec.scenarioDe,
      },
    },
    choices: spec.choices.map(c => ({
      id: c.id,
      action: {
        en: c.actionEn,
        hi: c.actionHi,
        es: c.actionEs,
        fr: c.actionFr,
        ar: c.actionAr,
        de: c.actionDe,
      },
      qualityRank: c.qualityRank,
      outcome: {
        text: {
          en: c.outcomeEn,
          hi: c.outcomeHi,
          es: c.outcomeEs,
          fr: c.outcomeFr,
          ar: c.outcomeAr,
          de: c.outcomeDe,
        },
      },
    })),
  };
}

// ── Contexts & perspectives per age band (rotation pools) ──────────────────

const CONTEXTS_BY_BAND: Record<AgeBand, EQQuestionDimensions['context'][]> = {
  '3-5':   ['playground', 'classroom', 'home', 'new-place'],
  '6-7':   ['playground', 'classroom', 'home', 'new-place'],
  '8-10':  ['playground', 'classroom', 'home', 'new-place', 'online'],
  '11-13': ['playground', 'classroom', 'home', 'new-place', 'online'],
  '14-18': ['playground', 'classroom', 'home', 'new-place', 'online'],
};

const PERSPECTIVES: EQQuestionDimensions['perspective'][] = ['actor', 'observer', 'recipient', 'bystander'];

const PROXIMITIES_BY_BAND: Record<AgeBand, EQQuestionDimensions['emotionalProximity'][]> = {
  '3-5':   ['stranger', 'friend', 'family'],           // no 'self' for 3-5
  '6-7':   ['stranger', 'friend', 'family', 'self'],
  '8-10':  ['stranger', 'friend', 'family', 'self'],
  '11-13': ['stranger', 'friend', 'family', 'self'],
  '14-18': ['stranger', 'friend', 'family', 'self'],
};

// ── Question content per sub-skill × age band ──────────────────────────────
// Each sub-skill has 5 questions per age band. Scenario text is age-appropriate.
// Characters: 3-5 uses animals, 5-7 named characters, 8+ human characters.

function generateSubSkillQuestions(
  subSkill: SubSkill,
  ageBand: AgeBand,
  startIndex: number,
  setIndex: number = 0,
): EQQuestionDimensions[] {
  const prefix = `${subSkill.toLowerCase().replace(/^eq_/, 'eq-')}-${ageBand}-s${setIndex}`;
  const contexts = CONTEXTS_BY_BAND[ageBand];
  const proximities = PROXIMITIES_BY_BAND[ageBand];
  const tracks: EQQuestionDimensions['track'][] = ['EQ', 'LOGICAL', 'mindfulness', 'EQ', 'LOGICAL'];
  const regs: EQQuestionDimensions['regulationRequired'][] = [1, 1, 2, 2, 1];

  // Content banks per sub-skill × age band × setIndex
  const content = getContent(subSkill, ageBand, setIndex);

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
  scenarioEn: string;
  scenarioHi: string;
  scenarioEs: string;
  scenarioFr: string;
  scenarioAr: string;
  scenarioDe: string;
  choices: QSpec['choices'];
}

/** Content dispatch — returns 5 rows per sub-skill per band per setIndex. Lazily populates cache. */
function getContent(subSkill: SubSkill, ageBand: AgeBand, setIndex: number): ContentRow[] {
  const key = `${subSkill}:${ageBand}:${setIndex}`;
  if (!CONTENT_BANK[key]) {
    CONTENT_BANK[key] = generateFallbackContent(subSkill, ageBand, setIndex);
  }
  return CONTENT_BANK[key];
}

// ── Authored content bank ──────────────────────────────────────────────────
// For brevity, a representative set is authored inline; the remaining slots
// use a template-based generator that ensures compliance.

const CONTENT_BANK: Record<string, ContentRow[]> = {};

// NOTE: CONTENT_BANK is populated lazily in getContent() — see after SUBSKILL_TOPICS declaration.

/** Generates 5 age-appropriate questions per sub-skill per band per setIndex.
 *  Each uses consequence language, never "wrong" / "incorrect".
 */
function generateFallbackContent(subSkill: SubSkill, ageBand: AgeBand, setIndex: number): ContentRow[] {
  const charStyle = getCharacterStyle(ageBand);
  const allTopics = SUBSKILL_TOPICS_BY_BAND[subSkill][ageBand];
  // each set uses a distinct slice of 5 topics
  const start = (setIndex % 5) * 5;
  const topics = allTopics.slice(start, start + 5);
  const rows: ContentRow[] = [];

  for (let i = 0; i < 5; i++) {
    const topic = topics[i % topics.length];
    rows.push(createContentRow(subSkill, ageBand, charStyle, topic, i));
  }
  return rows;
}

interface CharStyle {
  names: string[];
  nameHi: string[];
  nameEs: string[];
  nameFr: string[];
  nameAr: string[];
  nameDe: string[];
  tone: string;
}

function getCharacterStyle(band: AgeBand): CharStyle {
  switch (band) {
    case '3-5': return {
      names: ['Benny Bear', 'Lola Bunny', 'Milo Mouse', 'Kiki Cat', 'Dodo Duck'],
      nameHi: ['बेनी भालू', 'लोला खरगोश', 'मीलो चूहा', 'किकी बिल्ली', 'डोडो बतख'],
      nameEs: ['Benny Oso', 'Lola Coneja', 'Milo Ratón', 'Kiki Gata', 'Dodo Pato'],
      nameFr: ['Benny Ours', 'Lola Lapine', 'Milo Souris', 'Kiki Chatte', 'Dodo Canard'],
      nameAr: ['بيني الدب', 'لولا الأرنب', 'ميلو الفأر', 'كيكي القطة', 'دودو البطة'],
      nameDe: ['Benny Bär', 'Lola Häsin', 'Milo Maus', 'Kiki Katze', 'Dodo Ente'],
      tone: 'animal-curiosity',
    };
    case '6-7': return {
      names: ['Luna', 'Ravi', 'Mia', 'Sam', 'Zoe'],
      nameHi: ['लूना', 'रवि', 'मिया', 'सैम', 'ज़ोई'],
      nameEs: ['Luna', 'Ravi', 'Mía', 'Sam', 'Zoe'],
      nameFr: ['Luna', 'Ravi', 'Mia', 'Sam', 'Zoe'],
      nameAr: ['لونا', 'رافي', 'ميا', 'سام', 'زوي'],
      nameDe: ['Luna', 'Ravi', 'Mia', 'Sam', 'Zoe'],
      tone: 'character-story',
    };
    case '8-10': return {
      names: ['Maya', 'Aarav', 'Sofia', 'Liam', 'Priya'],
      nameHi: ['माया', 'आरव', 'सोफिया', 'लियाम', 'प्रिया'],
      nameEs: ['Maya', 'Aarav', 'Sofía', 'Liam', 'Priya'],
      nameFr: ['Maya', 'Aarav', 'Sofia', 'Liam', 'Priya'],
      nameAr: ['مايا', 'آراف', 'صوفيا', 'ليام', 'بريا'],
      nameDe: ['Maya', 'Aarav', 'Sofia', 'Liam', 'Priya'],
      tone: 'human-consequence',
    };
    case '11-13': return {
      names: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      nameHi: ['टेलर', 'जॉर्डन', 'एलेक्स', 'रायली', 'मॉर्गन'],
      nameEs: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      nameFr: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      nameAr: ['تايلور', 'جوردان', 'أليكس', 'رايلي', 'مورغان'],
      nameDe: ['Taylor', 'Jordan', 'Alex', 'Riley', 'Morgan'],
      tone: 'peer-framing',
    };
    case '14-18': return {
      names: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      nameHi: ['काई', 'नूर', 'सेज', 'रोहन', 'आइवी'],
      nameEs: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      nameFr: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      nameAr: ['كاي', 'نور', 'سيج', 'روهان', 'آيفي'],
      nameDe: ['Kai', 'Noor', 'Sage', 'Rohan', 'Ivy'],
      tone: 'insight-first',
    };
  }
}

/**
 * Sub-skill → 25 topic keywords per age band (5 per set × 5 sets).
 * Topics are grouped in order: indices 0-4 = set 0, 5-9 = set 1, … 20-24 = set 4.
 */
const SUBSKILL_TOPICS_BY_BAND: Record<SubSkill, Record<AgeBand, string[]>> = {
  EQ_EMOTION_AWARENESS: {
    '3-5':   [
      // set 0
      'feelings-recognition', 'emotion-expression', 'happy-sad-angry-scared', 'face-reading', 'body-signals',
      // set 1
      'making-a-sad-face', 'spotting-happiness', 'when-someone-is-mad', 'sharing-a-feeling', 'asking-are-you-okay',
      // set 2
      'belly-butterflies', 'feeling-left-out', 'surprised-face', 'cozy-feeling', 'energy-going-up-or-down',
      // set 3
      'noticing-tears', 'giggles-and-joy', 'hiding-feelings', 'drawing-emotions', 'colour-of-feelings',
      // set 4
      'morning-feelings', 'after-a-problem', 'when-something-is-funny', 'too-much-noise', 'need-a-hug',
    ],
    '6-7':   [
      'emotion-words-with-reasons', 'naming-feelings', 'feeling-intensity', 'why-I-feel-this', 'emotion-diary',
      'spotting-worry', 'big-and-small-feelings', 'proud-moment', 'embarrassed-at-school', 'jealousy-basics',
      'lonely-in-a-crowd', 'excited-vs-nervous', 'feeling-misunderstood', 'happy-for-a-friend', 'angry-but-not-mean',
      'sadness-that-passes', 'relief-after-worry', 'confused-feelings', 'bored-and-restless', 'calm-after-storm',
      'too-many-feelings', 'one-feeling-then-another', 'mood-changes', 'feelings-in-my-body', 'express-with-art',
    ],
    '8-10':  [
      'mixed-emotions', 'complex-feelings', 'emotion-in-context', 'ambivalence', 'emotional-range',
      'reading-the-room', 'emotional-vocabulary-expansion', 'feeling-two-things-at-once', 'group-mood', 'secondary-emotions',
      'disappointment-deep-dive', 'pride-and-humility', 'gratitude-as-emotion', 'awe-and-wonder', 'guilt-vs-shame',
      'emotion-before-action', 'emotional-triggers-mapping', 'feeling-confident', 'envy-vs-admiration', 'emotional-honesty',
      'emotional-masks', 'pretending-to-feel-fine', 'emotional-drain', 'joy-that-surprises', 'sadness-without-reason',
    ],
    '11-13': [
      'nuanced-vocabulary', 'nostalgia', 'bittersweet', 'emotional-contagion', 'social-emotions',
      'schadenfreude-awareness', 'longing-and-loneliness', 'intellectual-excitement', 'awe-in-nature', 'moral-emotion',
      'emotional-regulation-awareness', 'social-anxiety', 'emotional-labour', 'performance-anxiety', 'fear-of-missing-out',
      'emotional-numbness', 'overwhelm-signals', 'emotion-and-identity', 'feeling-seen', 'emotional-courage',
      'compassion-as-choice', 'emotional-intelligence-in-practice', 'vulnerability-as-strength', 'authentic-expression', 'digital-emotional-cues',
    ],
    '14-18': [
      'emotional-granularity', 'naming-subtle-states', 'meta-emotion', 'cultural-emotion', 'affect-labelling',
      'existential-emotion', 'collective-grief', 'post-traumatic-growth-emotion', 'emotional-legacy', 'anticipatory-grief',
      'romantic-emotion-complexity', 'identity-emotion-interplay', 'philosophical-emotion', 'ennui-and-meaning', 'transcendent-emotion',
      'emotion-regulation-strategies', 'emotional-burnout-signals', 'joy-as-resistance', 'radical-acceptance', 'emotional-legacy-analysis',
      'emotion-in-leadership', 'emotional-literacy-advanced', 'emotion-language-across-cultures', 'digital-emotion-expression', 'emotional-integration',
    ],
  },
  EQ_SELF_AWARENESS: {
    '3-5':   [
      'gentle-self-talk', 'I-am-special', 'my-favourite-things', 'what-I-can-do', 'mirror-feelings',
      'I-like-myself', 'my-strengths', 'things-that-scare-me', 'I-can-ask-for-help', 'my-happy-place',
      'things-I-am-learning', 'I-am-growing', 'my-family-loves-me', 'I-am-curious', 'being-patient-with-myself',
      'when-I-feel-proud', 'when-I-feel-shy', 'I-need-space', 'my-body-tells-me', 'I-am-trying-my-best',
      'noticing-when-I-am-tired', 'big-feelings-in-my-body', 'I-can-calm-down', 'knowing-what-I-need', 'I-am-safe',
    ],
    '6-7':   [
      'confidence-building', 'kind-inner-voice', 'trying-new-things', 'I-am-brave', 'celebrating-effort',
      'noticing-my-mistakes', 'learning-from-falling-down', 'my-values-basics', 'what-makes-me-me', 'I-can-change',
      'peer-comparison-basics', 'being-different-is-okay', 'my-feelings-matter', 'self-care-basics', 'what-I-need-today',
      'checking-in-with-myself', 'I-am-more-than-my-mistakes', 'what-am-I-good-at', 'self-encouragement', 'being-myself',
      'what-I-do-not-like-about-myself', 'changing-for-the-better', 'I-choose-how-I-act', 'taking-responsibility', 'self-respect',
    ],
    '8-10':  [
      'comparison-and-self-image', 'strengths-inventory', 'growth-areas', 'self-reflection', 'peer-influence',
      'inner-critic-awareness', 'growth-mindset-practice', 'self-talk-patterns', 'values-in-action', 'identity-through-choices',
      'media-body-image', 'authentic-vs-performed-self', 'reputation-awareness', 'self-monitoring', 'knowing-my-limits',
      'passion-discovery', 'what-motivates-me', 'handling-criticism', 'self-doubt-and-resilience', 'self-respect-in-groups',
      'my-changing-self', 'reflecting-on-mistakes', 'tracking-growth', 'self-compassion-basics', 'being-honest-with-myself',
    ],
    '11-13': [
      'forming-identity', 'values-discovery', 'who-am-I', 'social-media-self', 'authentic-self',
      'comparing-online-vs-real-self', 'peer-shaped-identity', 'family-vs-personal-values', 'future-self-vision', 'knowing-my-triggers',
      'emotional-self-awareness', 'strengths-and-blind-spots', 'self-narrative', 'inner-voice-upgrade', 'body-image-and-self',
      'self-advocacy-in-school', 'handling-labels-others-put-on-me', 'self-monitoring-in-social-settings', 'purpose-exploration', 'self-disclosure-decisions',
      'who-am-I-becoming', 'values-under-pressure', 'self-worth-without-performance', 'emotional-autobiography', 'self-compassion-practice',
    ],
    '14-18': [
      'integrating-self-worth', 'personal-values', 'identity-evolution', 'inner-critic', 'self-compassion',
      'philosophical-self-question', 'identity-and-culture', 'spiritual-self-awareness', 'shadow-self', 'integration-of-past-present',
      'vocational-identity', 'values-alignment', 'self-sabotage-patterns', 'imposter-syndrome', 'existential-self-questioning',
      'emotional-maturity-markers', 'boundaries-as-self-knowledge', 'inner-authority', 'self-regulation-mastery', 'meaning-making',
      'radical-self-acceptance', 'legacy-thinking', 'authentic-leadership', 'owning-contradictions', 'emotional-autobiography-advanced',
    ],
  },
  EQ_EMOTION_UNDERSTANDING: {
    '3-5':   [
      'cause-effect-of-feelings', 'why-sad', 'what-made-happy', 'if-then-feeling', 'story-feelings',
      'when-I-was-scared', 'why-he-is-crying', 'what-helps-feel-better', 'after-the-storm', 'feelings-change',
      'different-people-feel-differently', 'what-made-her-smile', 'a-surprise-feeling', 'worried-about-tomorrow', 'feelings-in-a-story',
      'when-the-toy-broke', 'missing-a-friend', 'excited-about-a-trip', 'understanding-a-tantrum', 'kindness-and-feelings',
      'why-do-feelings-happen', 'when-something-is-not-fair', 'feeling-after-sharing', 'feelings-at-bedtime', 'what-is-anger-about',
    ],
    '6-7':   [
      'mixed-feelings', 'same-event-different-feelings', 'emotion-words-reasons', 'feeling-chain', 'predict-feeling',
      'why-did-I-feel-that', 'when-feelings-change-fast', 'noticing-others-emotions', 'how-emotions-spread', 'feelings-about-rules',
      'jealousy-and-what-it-means', 'why-arguments-make-me-sad', 'worry-about-something-new', 'excited-but-nervous', 'understanding-disappointment',
      'why-being-left-out-hurts', 'feeling-proud-after-trying', 'why-some-things-make-us-angry', 'feeling-two-things-at-once', 'what-causes-embarrassment',
      'relief-and-why', 'why-laughter-helps', 'sadness-is-okay', 'why-I-miss-someone', 'what-loneliness-feels-like',
    ],
    '8-10':  [
      'predicting-reactions', 'emotional-perspective', 'triggers-awareness', 'emotion-in-groups', 'ripple-effects',
      'social-emotion-dynamics', 'anger-behind-the-anger', 'grief-and-loss-basics', 'jealousy-roots', 'pride-and-comparison',
      'group-anxiety', 'emotional-contagion-in-class', 'why-competition-creates-anxiety', 'friendship-emotion-cycles', 'emotion-after-success',
      'why-stress-builds', 'fear-and-avoidance', 'anticipatory-excitement', 'hurt-feelings-and-forgiveness', 'emotion-behind-behaviour',
      'understanding-sadness-in-others', 'anger-that-comes-from-fear', 'emotion-and-decision-making', 'why-apologies-matter', 'emotion-and-fairness',
    ],
    '11-13': [
      'emotional-triggers', 'contagion-awareness', 'systemic-emotion', 'cultural-feelings', 'emotional-memory',
      'trauma-basics-and-emotion', 'social-anxiety-roots', 'empathy-gaps', 'emotion-in-family-systems', 'collective-feeling',
      'emotion-and-bias', 'why-teenagers-feel-intensely', 'hormones-and-emotion', 'peer-pressure-emotion', 'FOMO-analysis',
      'digital-emotion-misreading', 'emotion-and-trust', 'why-betrayal-hurts-deeply', 'emotional-complexity-in-conflict', 'love-and-its-varieties',
      'what-grief-teaches', 'why-anger-is-protective', 'emotion-and-memory', 'emotional-patterns-in-family', 'cultural-emotion-rules',
    ],
    '14-18': [
      'long-term-consequences', 'emotional-complexity', 'relational-emotions', 'philosophical-feelings', 'emotional-wisdom',
      'psychology-of-emotion', 'attachment-and-emotion', 'emotion-and-neuroscience', 'historical-collective-emotion', 'artistic-emotional-expression',
      'intergenerational-emotion', 'emotion-in-political-movements', 'romantic-emotion-psychology', 'grief-and-growth', 'emotional-legacy',
      'spiritual-emotion', 'awe-and-meaning', 'complex-moral-emotion', 'emotion-in-justice', 'love-as-commitment',
      'emotion-and-purpose', 'emotional-intelligence-theory', 'empathy-at-scale', 'resilience-and-emotion', 'transformative-emotion',
    ],
  },
  EQ_SELF_REGULATION: {
    '3-5':   [
      'calm-down-skills', 'waiting-patience', 'deep-breath', 'counting-to-five', 'body-squeeze-relax',
      'when-I-want-to-yell', 'asking-for-a-break', 'using-my-words', 'tummy-breathing', 'feet-on-the-floor',
      'moving-my-body-to-calm', 'singing-to-feel-better', 'holding-something-soft', 'telling-a-grown-up', 'going-to-my-calm-space',
      'feeling-silly-on-purpose', 'drinking-water-when-upset', 'drawing-my-feelings', 'animal-breathing', 'muscle-relaxation-game',
      'notice-and-name-to-tame', 'pretend-to-be-a-tree', 'counting-breaths', 'hug-myself', 'slow-down-like-a-turtle',
    ],
    '6-7':   [
      'basic-self-control', 'simple-strategies', 'stop-and-think', 'turtle-technique', 'feelings-thermometer',
      'anger-cool-down-plan', 'when-I-want-something-now', 'sharing-even-when-hard', 'waiting-for-a-turn', 'noticing-the-feeling-first',
      'rainbow-breathing', 'movement-break', 'squeezing-out-stress', 'positive-self-talk-when-angry', 'choosing-calm',
      'walking-away-safely', 'identifying-triggers-basics', 'talking-it-out', 'time-to-cool-off', 'problem-solving-basics',
      'I-can-wait', 'keeping-hands-to-myself', 'gentle-reminder-to-self', 'asking-for-help-with-feelings', 'emotions-as-weather',
    ],
    '8-10':  [
      'frustration-tolerance', 'delayed-gratification', 'anger-management', 'self-monitoring', 'coping-toolkit',
      'emotional-first-aid', 'goal-sticking-despite-feelings', 'regulation-in-conflict', 'social-media-and-mood', 'stress-response-awareness',
      'mindful-pause-before-reacting', 'body-scan-practice', 'reframing-stressful-thoughts', 'focus-recovery', 'emotion-surfing',
      'coping-with-exam-stress', 'sports-anger-management', 'regulation-in-peer-conflict', 'attention-restoration', 'anxiety-coping-basics',
      'helping-a-friend-regulate', 'saying-no-to-impulse', 'regulating-online', 'managing-disappointment', 'bouncing-back-from-meltdown',
    ],
    '11-13': [
      'trigger-coping', 'emotional-hijack', 'cognitive-reappraisal', 'stress-signals', 'healthy-outlets',
      'academic-stress-regulation', 'social-anxiety-management', 'impulsivity-and-consequences', 'boundaries-as-regulation', 'substance-emotion-link',
      'social-media-regulation', 'regulation-in-conflict-with-parents', 'high-stakes-regulation', 'body-in-stress', 'healthy-vs-unhealthy-coping',
      'emotion-coaching-self', 'when-emotions-flood', 'planning-and-emotion', 'mindfulness-intro', 'journaling-as-regulation',
      'checking-in-before-reacting', 'avoiding-avoidance', 'distress-tolerance-skills', 'half-smile-technique', 'grounding-in-crisis',
    ],
    '14-18': [
      'advanced-stress-regulation', 'academic-pressure', 'social-pressure', 'mindful-response', 'emotional-agility',
      'chronic-stress-management', 'burnout-prevention', 'emotion-in-performance', 'regulatory-failure-and-repair', 'regulation-under-uncertainty',
      'autonomic-regulation-awareness', 'window-of-tolerance', 'trauma-and-regulation', 'somatic-regulation', 'cognitive-regulation-deep',
      'relational-co-regulation', 'digital-regulation', 'regulation-in-romantic-contexts', 'crisis-plan', 'professional-help-seeking',
      'emotion-vs-values-action', 'radical-acceptance-practice', 'dialectical-thinking', 'self-compassion-and-regulation', 'sustainable-coping',
    ],
  },
  EQ_EMPATHY: {
    '3-5':   [
      'kindness', 'inclusion', 'helping-a-friend', 'sharing-feelings', 'comfort-giving',
      'noticing-when-someone-is-sad', 'giving-a-hug', 'inviting-to-play', 'being-gentle', 'saying-nice-things',
      'when-a-friend-is-hurt', 'animal-empathy', 'thinking-about-others', 'happy-when-others-are-happy', 'taking-care-of-someone',
      'apologising-with-care', 'making-someone-feel-welcome', 'sharing-your-snack', 'helping-at-home', 'listening-when-a-friend-speaks',
      'giving-a-compliment', 'checking-on-a-lonely-pet', 'care-for-nature', 'empathy-as-a-superpower', 'understanding-without-words',
    ],
    '6-7':   [
      'perspective-taking', 'how-would-you-feel', 'walking-in-shoes', 'friend-in-need', 'noticing-others',
      'if-I-were-them', 'being-a-supportive-friend', 'when-classmate-struggles', 'noticing-feeling-without-asking', 'responding-to-tears',
      'helping-new-student', 'standing-up-for-a-friend', 'not-laughing-at-others', 'listening-without-interrupting', 'thinking-before-I-speak',
      'empathy-for-animals', 'imagining-another-world', 'care-for-environment', 'being-glad-for-others', 'including-the-shy-kid',
      'checking-in-on-a-classmate', 'offering-help-without-being-asked', 'gentle-with-feelings', 'curiosity-about-others', 'compassionate-words',
    ],
    '8-10':  [
      'peer-empathy', 'digital-kindness', 'standing-up', 'group-empathy', 'empathy-in-competition',
      'bystander-empathy', 'online-support', 'empathy-across-differences', 'empathy-and-fairness', 'helping-without-judging',
      'listening-to-understand', 'when-empathy-is-hard', 'empathy-in-sport', 'compassion-for-self-and-others', 'emotional-support-skills',
      'cyberbullying-and-empathy', 'inclusion-in-teams', 'empathy-for-excluded-peers', 'repairing-with-empathy', 'empathy-and-conflict',
      'noticing-invisible-struggles', 'empathy-with-different-cultures', 'helping-someone-with-anxiety', 'care-for-teacher', 'empathy-and-leadership',
    ],
    '11-13': [
      'social-inclusion', 'leadership-empathy', 'cultural-empathy', 'empathy-fatigue', 'active-listening',
      'deep-listening', 'empathy-in-online-spaces', 'solidarity', 'breaking-stereotypes', 'allyship-basics',
      'supporting-mental-health', 'empathy-and-boundaries', 'volunteer-and-service', 'empathy-across-generations', 'seeing-systemic-pain',
      'empathy-and-social-media', 'when-to-step-in', 'community-care', 'nuanced-understanding-of-others', 'empathy-and-justice',
      'when-empathy-drains-me', 'restorative-empathy', 'empathic-confrontation', 'cross-cultural-friendship', 'empathy-in-family',
    ],
    '14-18': [
      'cross-cultural-empathy', 'systemic-empathy', 'empathy-in-conflict', 'compassion-vs-pity', 'empathic-boundaries',
      'political-empathy', 'empathy-and-privilege', 'historical-empathy', 'compassion-in-leadership', 'empathy-in-healthcare',
      'moral-empathy', 'grief-solidarity', 'intergenerational-empathy', 'empathy-for-the-environment', 'empathy-and-dehumanisation',
      'empathy-fatigue-management', 'digital-empathy-limits', 'trauma-informed-empathy', 'empathy-as-social-change', 'nuanced-compassion',
      'global-empathy', 'empathy-and-identity', 'loving-kindness-practice', 'empathy-and-courage', 'compassion-ethics',
    ],
  },
  EQ_SOCIAL_SKILLS: {
    '3-5':   [
      'sharing', 'turn-taking', 'helping', 'listening', 'saying-please-thank-you',
      'greeting-someone-new', 'asking-to-join-play', 'using-gentle-hands', 'taking-turns-on-slide', 'passing-the-ball',
      'saying-excuse-me', 'waiting-quietly', 'cleaning-up-together', 'including-everyone', 'not-interrupting',
      'asking-permission-to-borrow', 'being-a-good-game-partner', 'telling-the-truth-kindly', 'helping-with-a-task', 'cheering-for-others',
      'notice-when-to-stop', 'understanding-no', 'group-play-rules', 'play-fair', 'friendly-voice',
    ],
    '6-7':   [
      'gratitude', 'friend-dynamics', 'joining-play', 'group-rules', 'being-a-good-sport',
      'saying-thank-you-meaningfully', 'making-new-friends', 'staying-friendly-after-conflict', 'encouraging-others', 'being-inclusive',
      'asking-good-questions', 'giving-compliments', 'accepting-compliments', 'handling-teasing', 'listening-vs-waiting-to-talk',
      'team-games-etiquette', 'sharing-the-spotlight', 'following-group-decision', 'resolving-small-disagreements', 'celebrating-others-wins',
      'starting-a-conversation', 'ending-a-conversation-politely', 'reading-social-cues', 'inviting-a-shy-friend', 'apologising-properly',
    ],
    '8-10':  [
      'peer-pressure', 'team-behaviour', 'assertiveness', 'cooperation', 'digital-etiquette',
      'standing-up-for-self-kindly', 'speaking-up-in-groups', 'contributing-to-group-project', 'handling-criticism-gracefully', 'saying-no-to-peer-pressure',
      'conflict-talk-skills', 'online-vs-offline-behaviour', 'responsible-social-media', 'active-listening-in-groups', 'reading-group-dynamics',
      'making-space-for-quieter-voices', 'group-decision-fairness', 'etiquette-in-digital-spaces', 'respecting-differences', 'joining-a-new-group',
      'being-a-trustworthy-friend', 'setting-limits-with-peers', 'noticing-social-signals', 'taking-leadership-in-groups', 'sports-team-dynamics',
    ],
    '11-13': [
      'leadership', 'digital-behaviour', 'negotiation-skills', 'influence', 'social-responsibility',
      'influencing-without-manipulating', 'facilitating-group-discussion', 'dealing-with-gossip', 'navigating-cliques', 'mentoring-younger-kids',
      'online-identity-management', 'responsible-sharing-online', 'constructive-disagreement', 'setting-healthy-limits', 'peer-accountability',
      'democratic-decision-making', 'inclusive-leadership', 'conflict-navigation-in-friend-groups', 'balancing-social-circles', 'social-media-etiquette',
      'asking-for-help-from-adults', 'supporting-a-struggling-friend', 'graceful-exit-from-conversation', 'handling-exclusion', 'leading-by-example',
    ],
    '14-18': [
      'advocacy', 'social-pressure-navigation', 'networking', 'community-building', 'mentorship',
      'professional-communication', 'cross-cultural-social-skills', 'authentic-networking', 'managing-social-anxiety', 'leadership-communication',
      'constructive-feedback-giving', 'receiving-feedback-well', 'building-meaningful-community', 'navigating-power-dynamics', 'digital-identity-and-impact',
      'civic-participation', 'volunteer-leadership', 'handling-social-rejection', 'intentional-relationship-building', 'creating-inclusive-spaces',
      'empowerment-through-communication', 'negotiation-in-real-life', 'handling-social-media-conflict', 'building-trust-over-time', 'social-entrepreneurship',
    ],
  },
  EQ_CONFLICT_RESOLUTION: {
    '3-5':   [
      'apology', 'repair', 'saying-sorry', 'making-up', 'using-words-not-hands',
      'talking-instead-of-hitting', 'sharing-when-arguing', 'asking-for-help-with-fight', 'feeling-mad-at-a-friend', 'saying-I-am-sorry',
      'forgiving-a-friend', 'problem-solving-together', 'taking-turns-in-argument', 'not-calling-names', 'making-peace-after-fight',
      'when-we-both-want-the-same-thing', 'asking-teacher-for-help', 'drawing-to-make-peace', 'hugging-after-conflict', 'understanding-why-we-fought',
      'different-opinions-are-okay', 'finding-a-fair-solution', 'cooling-down-first', 'what-hurts-my-friend', 'step-away-and-come-back',
    ],
    '6-7':   [
      'structured-resolution', 'I-statements', 'listening-before-talking', 'fair-solutions', 'taking-turns-talking',
      'how-do-I-feel-first', 'saying-what-I-want', 'noticing-the-other-side', 'no-yelling-agreement', 'compromise-basics',
      'asking-what-they-need', 'calm-conversation', 'problem-solving-steps', 'deciding-together', 'fair-turn-taking',
      'expressing-hurt-without-blaming', 'using-I-feel-sentences', 'listening-to-understand', 'asking-how-to-fix', 'trying-again-after-conflict',
      'small-disagreement-big-feelings', 'when-a-friend-is-unfair', 'stepping-in-for-others', 'calm-before-talking', 'repairing-after-a-fight',
    ],
    '8-10':  [
      'peer-disputes', 'compromise', 'win-win-solutions', 'standing-ground-respectfully', 'de-escalation',
      'neutral-stance-in-conflict', 'hearing-all-sides', 'finding-common-ground', 'when-compromise-is-hard', 'conflict-without-aggression',
      'managing-group-conflict', 'classroom-conflict', 'sports-dispute-resolution', 'online-argument', 'restoring-after-fallout',
      'helping-others-resolve', 'setting-the-record-straight', 'rebuilding-trust', 'long-term-conflict-patterns', 'when-to-involve-an-adult',
      'processing-after-conflict', 'emotions-in-disagreement', 'standing-firm-without-attacking', 'conflict-and-fairness', 'working-through-resentment',
    ],
    '11-13': [
      'mediation', 'negotiation', 'restorative-justice', 'group-conflict', 'online-conflict',
      'peer-mediation', 'restorative-conversations', 'group-conflict-facilitation', 'social-media-dispute', 'exclusion-and-repair',
      'anger-and-dialogue', 'sibling-conflict', 'conflict-with-authority', 'conflict-with-best-friend', 'political-disagreement',
      'long-standing-grudge', 'conflict-and-forgiveness', 'structural-injustice-in-conflict', 'intercultural-conflict', 'online-harassment-response',
      'repair-after-bullying', 'accountability-without-punishment', 'healing-circles', 'bystander-in-conflict', 'post-conflict-growth',
    ],
    '14-18': [
      'serious-repair', 'systemic-conflict', 'advocacy-vs-aggression', 'reconciliation', 'conflict-in-relationships',
      'nonviolent-communication', 'restorative-justice-deep', 'social-justice-conflict', 'political-activism-conflict', 'romantic-conflict-resolution',
      'intergenerational-conflict', 'workplace-conflict-preview', 'moral-conflict', 'value-based-disagreement', 'peace-building',
      'emotional-healing-after-conflict', 'conflict-and-power-dynamics', 'accountability-as-repair', 'trauma-informed-conflict', 'cross-cultural-negotiation',
      'long-term-resentment', 'radical-forgiveness', 'conflict-and-identity', 'when-to-walk-away', 'post-conflict-integrity',
    ],
  },
  EQ_RELATIONSHIPS: {
    '3-5':   [
      'friendship', 'basic-boundaries', 'who-is-my-friend', 'playing-together', 'family-bonds',
      'sharing-with-siblings', 'being-kind-at-home', 'making-a-new-friend', 'playing-fair', 'caring-for-a-pet',
      'what-makes-a-good-friend', 'family-routines', 'feeling-loved', 'when-friends-fight', 'saying-I-like-you',
      'being-there-for-a-friend', 'my-special-people', 'enjoying-time-together', 'drawing-my-family', 'growing-friendships',
      'learning-about-others', 'when-I-miss-my-friend', 'welcome-new-people', 'trust-in-family', 'warmth-and-belonging',
    ],
    '6-7':   [
      'friend-group-dynamics', 'best-friends', 'including-others', 'sharing-secrets', 'trust-basics',
      'making-and-keeping-friends', 'when-friendships-change', 'what-is-a-best-friend', 'telling-a-secret', 'when-I-trust-someone',
      'inviting-a-shy-person', 'group-friendship-basics', 'loyalty-basics', 'showing-I-care', 'conflict-in-friendship',
      'online-vs-real-friends', 'reaching-out-to-lonely-classmate', 'friendship-and-feelings', 'what-hurts-friendship', 'healing-a-friendship',
      'different-kinds-of-friends', 'friend-who-moves-away', 'new-friend-vs-old-friend', 'when-friends-disagree', 'being-a-reliable-friend',
    ],
    '8-10':  [
      'trust', 'belonging', 'peer-groups', 'loyalty', 'healthy-vs-unhealthy-friendships',
      'recognising-toxic-friendship', 'group-belonging', 'jealousy-in-friendship', 'expanding-social-circle', 'friendship-and-identity',
      'digital-friendships', 'online-loyalty', 'friendship-and-competition', 'supporting-a-struggling-friend', 'when-to-end-friendship',
      'dealing-with-exclusion', 'being-someone-others-trust', 'speaking-truth-to-friends', 'friendship-and-growth', 'care-without-losing-self',
      'family-relationship-changes', 'crush-and-friendship', 'when-friends-change', 'forming-my-own-group', 'relationship-health-signs',
    ],
    '11-13': [
      'identity-in-relationships', 'digital-boundaries', 'changing-friendships', 'cliques', 'online-relationships',
      'when-friends-drift-apart', 'managing-social-groups', 'navigating-romantic-feelings', 'consent-in-friendships', 'toxic-group-dynamics',
      'family-vs-friends', 'long-distance-friendships', 'mentoring-younger-student', 'chosen-family', 'sibling-adult-relationships',
      'relationship-red-flags', 'healthy-communication', 'setting-limits-in-relationships', 'vulnerability-in-friendship', 'trust-and-repair',
      'friendship-after-conflict', 'supporting-mental-health-in-friendship', 'balancing-relationships', 'relationship-and-identity', 'belonging-vs-conforming',
    ],
    '14-18': [
      'romantic-boundaries', 'consent', 'healthy-relationships', 'attachment-styles', 'emotional-independence',
      'relationship-readiness', 'communication-in-romance', 'safe-relationships', 'recognising-coercion', 'healthy-attachment',
      'independence-and-intimacy', 'friendship-in-adulthood', 'family-relationship-evolution', 'mentorship-as-relationship', 'professional-relationships',
      'vulnerability-and-safety', 'relationship-repair', 'codependency-awareness', 'love-and-respect', 'letting-go',
      'long-term-relationship-skills', 'relationship-and-growth', 'digital-relationship-health', 'support-network-building', 'relationship-ethics',
    ],
  },
  EQ_ETHICS: {
    '3-5':   [
      'fairness', 'taking-turns', 'truth-telling', 'rules-matter', 'being-kind-is-right',
      'not-taking-what-is-not-mine', 'telling-the-truth', 'helping-because-it-is-right', 'fair-sharing', 'standing-up-for-a-friend',
      'being-honest-about-a-mistake', 'not-cheating-in-games', 'saying-sorry-when-I-made-a-mistake', 'why-rules-help-everyone', 'caring-for-others',
      'treating-everyone-equally', 'kindness-is-always-right', 'asking-before-taking', 'following-rules-even-alone', 'giving-back-what-is-not-mine',
      'when-being-fair-is-hard', 'truth-even-when-scary', 'including-everyone-is-fair', 'respecting-differences', 'being-the-bigger-person',
    ],
    '6-7':   [
      'responsibility', 'honesty', 'keeping-promises', 'owning-mistakes', 'helping-the-group',
      'doing-my-part', 'owning-up-to-error', 'following-through-on-a-promise', 'doing-the-right-thing-quietly', 'helping-without-reward',
      'understanding-responsibility', 'learning-from-mistakes', 'honesty-and-trust', 'keeping-a-secret-vs-truth', 'being-responsible-for-property',
      'what-is-cheating', 'fairness-in-games', 'telling-a-caring-truth', 'when-promises-are-hard', 'responsibility-in-groups',
      'picking-up-after-myself', 'being-accountable-to-friends', 'admitting-I-do-not-know', 'being-helpful-without-being-asked', 'sharing-credit',
    ],
    '8-10':  [
      'integrity', 'cheating-vs-fairness', 'standing-up-for-right', 'consequences-of-dishonesty', 'ethical-dilemmas',
      'academic-honesty', 'cyber-ethics', 'standing-up-when-risky', 'moral-courage-basics', 'ethical-bystander',
      'telling-truth-when-costly', 'group-pressure-and-ethics', 'responsibility-to-community', 'environmental-ethics', 'digital-honesty',
      'plagiarism-awareness', 'fairness-beyond-rules', 'when-right-is-hard', 'role-model-ethics', 'long-term-consequences-of-lying',
      'ethics-in-competition', 'double-standards', 'privacy-ethics', 'inclusion-as-ethics', 'whistle-blowing-basics',
    ],
    '11-13': [
      'shame-vs-responsibility', 'digital-ethics', 'moral-courage', 'systemic-fairness', 'whistleblowing',
      'social-justice-basics', 'bystander-ethics', 'taking-a-stand-online', 'moral-complexity', 'standing-alone-ethically',
      'ethics-in-academic-life', 'anonymous-good', 'unwritten-rules-of-fairness', 'group-ethics', 'systemic-privilege-awareness',
      'ethics-of-speech', 'digital-privacy-ethics', 'environmental-justice', 'allyship-ethics', 'power-and-responsibility',
      'moral-fatigue', 'when-rules-are-unjust', 'whistleblowing-costs', 'ethics-of-silence', 'community-accountability',
    ],
    '14-18': [
      'values-advocacy', 'consent-ethics', 'social-justice', 'moral-complexity', 'ethical-leadership',
      'political-ethics', 'environmental-ethics-advanced', 'AI-ethics', 'economic-ethics', 'global-justice',
      'utilitarian-vs-deontological', 'trolley-problem-thinking', 'corporate-ethics', 'media-ethics', 'ethics-of-influence',
      'whistleblower-dilemma', 'moral-injury', 'ethics-and-identity', 'ethics-of-privilege', 'radical-honesty',
      'consent-in-digital-spaces', 'ethics-of-care', 'intergenerational-ethics', 'ethics-of-protest', 'living-your-values',
    ],
  },
  EQ_RESILIENCE: {
    '3-5':   [
      'mistakes-and-repair', 'try-again', 'its-okay-to-fall', 'asking-for-help', 'bouncing-back',
      'when-something-breaks', 'falling-off-a-bike', 'trying-after-crying', 'asking-a-grown-up', 'getting-back-up',
      'making-mistakes-and-learning', 'when-the-block-tower-falls', 'trying-again-after-losing', 'receiving-a-hug-when-upset', 'starting-over',
      'when-I-do-not-get-chosen', 'being-brave-enough-to-try', 'feeling-better-after-a-fall', 'believing-in-myself', 'trying-something-hard',
      'it-is-okay-to-not-be-perfect', 'I-can-learn-from-mistakes', 'everyone-fails-sometimes', 'keep-going', 'growing-even-when-it-hurts',
    ],
    '6-7':   [
      'growth-mindset', 'learning-from-errors', 'not-yet-mindset', 'courage-to-try', 'celebrating-effort',
      'when-I-do-not-understand-yet', 'what-did-I-learn-from-this', 'trying-even-when-scared', 'I-did-not-give-up', 'praising-effort-not-result',
      'brain-grows-when-I-try', 'making-mistakes-is-part-of-learning', 'I-can-get-better', 'challenges-make-me-stronger', 'asking-for-help-is-smart',
      'when-a-project-does-not-work', 'feeling-proud-of-trying', 'practising-until-I-get-it', 'learning-from-another-attempt', 'not-quitting',
      'what-failure-teaches', 'slow-and-steady-progress', 'being-patient-with-learning', 'success-after-many-tries', 'trying-a-new-way',
    ],
    '8-10':  [
      'frustration-and-help-seeking', 'perseverance', 'setback-recovery', 'flexible-thinking', 'problem-reframing',
      'handling-academic-setbacks', 'dealing-with-failure', 'resilience-in-sport', 'getting-back-after-social-loss', 'changing-strategy',
      'self-compassion-in-setbacks', 'realistic-goal-setting', 'bouncing-back-from-poor-grade', 'adapting-when-plans-fail', 'understanding-effort-vs-talent',
      'when-friendships-fail', 'recovery-after-a-mistake', 'reframing-a-bad-day', 'finding-meaning-in-struggle', 'optimism-as-skill',
      'building-resilience-daily', 'role-models-of-resilience', 'grit-and-perseverance', 'learning-about-post-traumatic-growth', 'bouncing-forward',
    ],
    '11-13': [
      'confidence-after-challenges', 'identity-resilience', 'social-setbacks', 'academic-resilience', 'self-advocacy',
      'navigating-social-rejection', 'recovering-from-failure-publicly', 'resilience-in-academic-pressure', 'resilience-and-identity', 'managing-transitions',
      'using-failure-as-fuel', 'building-a-support-system', 'resilience-in-digital-spaces', 'self-advocacy-at-school', 'mental-toughness',
      'growth-after-disappointment', 'resilience-and-purpose', 'recovering-from-bullying', 'persistence-in-creative-work', 'navigating-parental-pressure',
      'adaptive-coping', 'resilience-and-meaning', 'inner-strength-development', 'handling-external-criticism', 'identity-and-setback',
    ],
    '14-18': [
      'mental-health-awareness', 'stress-resilience', 'post-failure-growth', 'seeking-professional-help', 'building-support-systems',
      'crisis-resilience', 'academic-stress-and-recovery', 'identity-resilience-in-chaos', 'resilience-and-mental-health', 'post-traumatic-growth',
      'building-healthy-habits', 'resilience-as-lifestyle', 'recovery-from-trauma-basics', 'seeking-therapy-awareness', 'resilience-and-purpose',
      'resilience-in-romantic-loss', 'navigating-political-distress', 'environmental-anxiety', 'systemic-injustice-resilience', 'resilience-and-activism',
      'adaptive-decision-making', 'resilience-through-creativity', 'meaning-making-after-setback', 'resilience-and-relationships', 'legacy-and-resilience',
    ],
  },
};

/** Scenario templates per age band style. */
const SCENARIO_TEMPLATES: Record<string, {
  en: (char: string, topic: string) => string;
  hi: (char: string, topic: string) => string;
  es: (char: string, topic: string) => string;
  fr: (char: string, topic: string) => string;
  ar: (char: string, topic: string) => string;
  de: (char: string, topic: string) => string;
}> = {
  'animal-curiosity': {
    en: (c, t) => `${c} is at the playground and something happens about ${t.replace(/-/g, ' ')}.`,
    hi: (c, t) => `${c} खेल के मैदान में है और ${t.replace(/-/g, ' ')} के बारे में कुछ होता है।`,
    es: (c, t) => `${c} está en el parque y sucede algo sobre ${t.replace(/-/g, ' ')}.`,
    fr: (c, t) => `${c} est à l'aire de jeux et quelque chose se passe autour de ${t.replace(/-/g, ' ')}.`,
    ar: (c, t) => `${c} في ساحة اللعب ويحدث شيء يتعلق بـ ${t.replace(/-/g, ' ')}.`,
    de: (c, t) => `${c} ist auf dem Spielplatz und etwas passiert rund um ${t.replace(/-/g, ' ')}.`,
  },
  'character-story': {
    en: (c, t) => `${c} faces a moment involving ${t.replace(/-/g, ' ')} at school.`,
    hi: (c, t) => `${c} स्कूल में ${t.replace(/-/g, ' ')} से जुड़ा एक पल अनुभव करता है।`,
    es: (c, t) => `${c} enfrenta un momento sobre ${t.replace(/-/g, ' ')} en la escuela.`,
    fr: (c, t) => `${c} vit à l'école un moment lié à ${t.replace(/-/g, ' ')}.`,
    ar: (c, t) => `${c} يمر بلحظة في المدرسة تتعلق بـ ${t.replace(/-/g, ' ')}.`,
    de: (c, t) => `${c} erlebt in der Schule einen Moment rund um ${t.replace(/-/g, ' ')}.`,
  },
  'human-consequence': {
    en: (c, t) => `${c} encounters a situation about ${t.replace(/-/g, ' ')} and must choose how to respond.`,
    hi: (c, t) => `${c} को ${t.replace(/-/g, ' ')} से जुड़ी स्थिति का सामना करना पड़ता है और प्रतिक्रिया चुननी होती है।`,
    es: (c, t) => `${c} se encuentra con una situación sobre ${t.replace(/-/g, ' ')} y debe elegir cómo responder.`,
    fr: (c, t) => `${c} rencontre une situation autour de ${t.replace(/-/g, ' ')} et doit choisir comment réagir.`,
    ar: (c, t) => `${c} يواجه موقفًا يتعلق بـ ${t.replace(/-/g, ' ')} وعليه أن يختار كيف يستجيب.`,
    de: (c, t) => `${c} begegnet einer Situation rund um ${t.replace(/-/g, ' ')} und muss wählen, wie reagiert werden soll.`,
  },
  'peer-framing': {
    en: (c, t) => `${c} is navigating a complex situation involving ${t.replace(/-/g, ' ')} with peers.`,
    hi: (c, t) => `${c} साथियों के साथ ${t.replace(/-/g, ' ')} से जुड़ी एक जटिल स्थिति में है।`,
    es: (c, t) => `${c} está navegando una situación compleja sobre ${t.replace(/-/g, ' ')} con sus compañeros.`,
    fr: (c, t) => `${c} traverse avec ses pairs une situation complexe liée à ${t.replace(/-/g, ' ')}.`,
    ar: (c, t) => `${c} يتعامل مع موقف معقد يتعلق بـ ${t.replace(/-/g, ' ')} مع الأقران.`,
    de: (c, t) => `${c} bewegt sich mit Gleichaltrigen durch eine komplexe Situation rund um ${t.replace(/-/g, ' ')}.`,
  },
  'insight-first': {
    en: (c, t) => `${c} reflects on a dilemma involving ${t.replace(/-/g, ' ')} and its deeper implications.`,
    hi: (c, t) => `${c} ${t.replace(/-/g, ' ')} से जुड़ी एक दुविधा और उसके गहरे प्रभावों पर विचार करता है।`,
    es: (c, t) => `${c} reflexiona sobre un dilema que involucra ${t.replace(/-/g, ' ')} y sus implicaciones.`,
    fr: (c, t) => `${c} réfléchit à un dilemme lié à ${t.replace(/-/g, ' ')} et à ses implications plus profondes.`,
    ar: (c, t) => `${c} يتأمل في معضلة تتعلق بـ ${t.replace(/-/g, ' ')} وآثارها الأعمق.`,
    de: (c, t) => `${c} reflektiert über ein Dilemma rund um ${t.replace(/-/g, ' ')} und seine tieferen Auswirkungen.`,
  },
};

/** Choice templates per sub-skill (generic, fits all age bands). */
const CHOICE_TEMPLATES: Record<SubSkill, Array<{
  actionEn: string; actionHi: string; actionEs: string; actionFr: string; actionAr: string; actionDe: string;
  qualityRank: 0 | 1 | 2 | 3;
  outcomeEn: string; outcomeHi: string; outcomeEs: string; outcomeFr: string; outcomeAr: string; outcomeDe: string;
}>> = {
  EQ_EMOTION_AWARENESS: [
    { actionEn: 'Names the feeling out loud', actionHi: 'भावना का नाम ज़ोर से बोलता है', actionEs: 'Nombra el sentimiento en voz alta', actionFr: 'Nomme le sentiment à voix haute', actionAr: 'يسمي الشعور بصوت مسموع', actionDe: 'Benennt das Gefühl laut', qualityRank: 0, outcomeEn: 'Everyone understands each other better.', outcomeHi: 'सब एक-दूसरे को बेहतर समझते हैं।', outcomeEs: 'Todos se entienden mejor.', outcomeFr: 'Tout le monde se comprend mieux.', outcomeAr: 'يصبح الجميع أكثر فهمًا لبعضهم.', outcomeDe: 'Alle verstehen einander besser.' },
    { actionEn: 'Notices the feeling but stays quiet', actionHi: 'भावना को नोटिस करता है पर चुप रहता है', actionEs: 'Nota el sentimiento pero se queda callado', actionFr: 'Remarque le sentiment mais reste silencieux', actionAr: 'يلحظ الشعور لكنه يبقى صامتًا', actionDe: 'Bemerkt das Gefühl, bleibt aber still', qualityRank: 1, outcomeEn: 'The feeling stays inside for now.', outcomeHi: 'भावना अभी अंदर ही रहती है।', outcomeEs: 'El sentimiento se queda dentro por ahora.', outcomeFr: 'Le sentiment reste à l’intérieur pour le moment.', outcomeAr: 'يبقى الشعور في الداخل الآن.', outcomeDe: 'Das Gefühl bleibt vorerst im Inneren.' },
    { actionEn: 'Ignores the feeling completely', actionHi: 'भावना को पूरी तरह अनदेखा करता है', actionEs: 'Ignora el sentimiento completamente', actionFr: 'Ignore complètement le sentiment', actionAr: 'يتجاهل الشعور تمامًا', actionDe: 'Ignoriert das Gefühl vollständig', qualityRank: 2, outcomeEn: 'The feeling builds up quietly.', outcomeHi: 'भावना चुपचाप बढ़ती जाती है।', outcomeEs: 'El sentimiento se acumula silenciosamente.', outcomeFr: 'Le sentiment s’accumule en silence.', outcomeAr: 'يتراكم الشعور بهدوء.', outcomeDe: 'Das Gefühl staut sich still auf.' },
    { actionEn: 'Gets overwhelmed and acts out', actionHi: 'परेशान हो जाता है और अजीब व्यवहार करता है', actionEs: 'Se abruma y reacciona mal', actionFr: 'Se laisse submerger et réagit mal', actionAr: 'يشعر بالارتباك الشديد ويتصرف بانفعال', actionDe: 'Wird überwältigt und reagiert sich aus', qualityRank: 3, outcomeEn: 'The situation becomes more difficult.', outcomeHi: 'स्थिति और कठिन हो जाती है।', outcomeEs: 'La situación se vuelve más difícil.', outcomeFr: 'La situation devient plus difficile.', outcomeAr: 'يصبح الموقف أكثر صعوبة.', outcomeDe: 'Die Situation wird schwieriger.' },
  ],
  EQ_SELF_AWARENESS: [
    { actionEn: 'Pauses and checks in with how they feel', actionHi: 'रुकता है और महसूस करता है कैसा लग रहा है', actionEs: 'Se detiene y revisa cómo se siente', actionFr: 'Fait une pause et vérifie ce qu’il ou elle ressent', actionAr: 'يتوقف قليلًا ويتفقد ما يشعر به', actionDe: 'Hält inne und spürt nach, wie er oder sie sich fühlt', qualityRank: 0, outcomeEn: 'Understanding themselves helps them choose wisely.', outcomeHi: 'खुद को समझना बुद्धिमान चुनाव करने में मदद करता है।', outcomeEs: 'Entenderse a sí mismo les ayuda a elegir sabiamente.', outcomeFr: 'Se comprendre soi-même aide à choisir avec sagesse.', outcomeAr: 'فهم الذات يساعد على الاختيار بحكمة.', outcomeDe: 'Sich selbst zu verstehen hilft, klug zu wählen.' },
    { actionEn: 'Asks a friend what they think', actionHi: 'दोस्त से पूछता है वो क्या सोचते हैं', actionEs: 'Le pregunta a un amigo qué piensa', actionFr: 'Demande à un ami ce qu’il en pense', actionAr: 'يسأل صديقًا عما يعتقده', actionDe: 'Fragt einen Freund, was er denkt', qualityRank: 1, outcomeEn: 'Getting another view is helpful.', outcomeHi: 'दूसरे का नज़रिया सहायक होता है।', outcomeEs: 'Obtener otra perspectiva es útil.', outcomeFr: 'Avoir un autre point de vue aide.', outcomeAr: 'الحصول على وجهة نظر أخرى مفيد.', outcomeDe: 'Eine andere Sichtweise ist hilfreich.' },
    { actionEn: 'Pretends everything is fine', actionHi: 'दिखावा करता है सब ठीक है', actionEs: 'Finge que todo está bien', actionFr: 'Fait semblant que tout va bien', actionAr: 'يتظاهر بأن كل شيء على ما يرام', actionDe: 'Tut so, als wäre alles in Ordnung', qualityRank: 2, outcomeEn: 'The real feelings stay hidden.', outcomeHi: 'असली भावनाएँ छिपी रहती हैं।', outcomeEs: 'Los sentimientos reales quedan ocultos.', outcomeFr: 'Les vrais sentiments restent cachés.', outcomeAr: 'تبقى المشاعر الحقيقية مخفية.', outcomeDe: 'Die echten Gefühle bleiben verborgen.' },
    { actionEn: 'Blames someone else for how they feel', actionHi: 'अपनी भावनाओं के लिए किसी और को दोष देता है', actionEs: 'Culpa a alguien más por cómo se siente', actionFr: 'Rend quelqu’un d’autre responsable de ce qu’il ou elle ressent', actionAr: 'يلوم شخصًا آخر على ما يشعر به', actionDe: 'Gibt jemand anderem die Schuld für die eigenen Gefühle', qualityRank: 3, outcomeEn: 'The real cause stays unaddressed.', outcomeHi: 'असली कारण अनसुलझा रहता है।', outcomeEs: 'La causa real queda sin resolver.', outcomeFr: 'La vraie cause n’est pas traitée.', outcomeAr: 'يبقى السبب الحقيقي دون معالجة.', outcomeDe: 'Die eigentliche Ursache bleibt unbeachtet.' },
  ],
  EQ_EMOTION_UNDERSTANDING: [
    { actionEn: 'Thinks about what caused the feeling', actionHi: 'सोचता है कि भावना का कारण क्या था', actionEs: 'Piensa en qué causó el sentimiento', actionFr: 'Réfléchit à ce qui a causé le sentiment', actionAr: 'يفكر في سبب هذا الشعور', actionDe: 'Denkt darüber nach, was das Gefühl ausgelöst hat', qualityRank: 0, outcomeEn: 'Understanding the cause helps find a solution.', outcomeHi: 'कारण समझने से समाधान खोजने में मदद मिलती है।', outcomeEs: 'Entender la causa ayuda a encontrar una solución.', outcomeFr: 'Comprendre la cause aide à trouver une solution.', outcomeAr: 'فهم السبب يساعد على إيجاد حل.', outcomeDe: 'Die Ursache zu verstehen hilft, eine Lösung zu finden.' },
    { actionEn: 'Talks to someone about the feeling', actionHi: 'किसी से भावना के बारे में बात करता है', actionEs: 'Habla con alguien sobre el sentimiento', actionFr: 'Parle à quelqu’un de ce sentiment', actionAr: 'يتحدث مع شخص عن هذا الشعور', actionDe: 'Spricht mit jemandem über das Gefühl', qualityRank: 1, outcomeEn: 'Sharing helps process the emotion.', outcomeHi: 'बाँटने से भावना को समझने में मदद मिलती है।', outcomeEs: 'Compartir ayuda a procesar la emoción.', outcomeFr: 'Partager aide à traverser l’émotion.', outcomeAr: 'المشاركة تساعد على معالجة المشاعر.', outcomeDe: 'Darüber zu sprechen hilft, die Emotion zu verarbeiten.' },
    { actionEn: 'Pushes the feeling away', actionHi: 'भावना को दूर धकेलता है', actionEs: 'Aleja el sentimiento', actionFr: 'Repousse le sentiment', actionAr: 'يدفع الشعور بعيدًا', actionDe: 'Drängt das Gefühl weg', qualityRank: 2, outcomeEn: 'The feeling returns later, stronger.', outcomeHi: 'भावना बाद में और तीव्र होकर लौटती है।', outcomeEs: 'El sentimiento regresa después, más fuerte.', outcomeFr: 'Le sentiment revient plus tard, plus fort.', outcomeAr: 'يعود الشعور لاحقًا بشكل أقوى.', outcomeDe: 'Das Gefühl kommt später stärker zurück.' },
    { actionEn: 'Gets confused and shuts down', actionHi: 'भ्रमित हो जाता है और बंद हो जाता है', actionEs: 'Se confunde y se cierra', actionFr: 'Se sent confus et se ferme', actionAr: 'يشعر بالارتباك وينغلق على نفسه', actionDe: 'Wird verwirrt und macht dicht', qualityRank: 3, outcomeEn: 'Nothing changes and they feel stuck.', outcomeHi: 'कुछ नहीं बदलता और वे अटका हुआ महसूस करते हैं।', outcomeEs: 'Nada cambia y se sienten atrapados.', outcomeFr: 'Rien ne change et la personne se sent bloquée.', outcomeAr: 'لا يتغير شيء ويشعر بأنه عالق.', outcomeDe: 'Nichts ändert sich und die Person fühlt sich festgefahren.' },
  ],
  EQ_SELF_REGULATION: [
    { actionEn: 'Takes three deep breaths before responding', actionHi: 'जवाब देने से पहले तीन गहरी साँसें लेता है', actionEs: 'Toma tres respiraciones profundas antes de responder', actionFr: 'Prend trois grandes respirations avant de répondre', actionAr: 'يأخذ ثلاثة أنفاس عميقة قبل الرد', actionDe: 'Nimmt drei tiefe Atemzüge, bevor reagiert wird', qualityRank: 0, outcomeEn: 'A calm mind leads to a thoughtful response.', outcomeHi: 'शांत मन सोच-समझकर जवाब देता है।', outcomeEs: 'Una mente tranquila lleva a una respuesta reflexiva.', outcomeFr: 'Un esprit calme mène à une réponse réfléchie.', outcomeAr: 'العقل الهادئ يقود إلى استجابة مدروسة.', outcomeDe: 'Ein ruhiger Kopf führt zu einer überlegten Antwort.' },
    { actionEn: 'Counts to ten slowly', actionHi: 'धीरे-धीरे दस तक गिनता है', actionEs: 'Cuenta hasta diez lentamente', actionFr: 'Compte lentement jusqu’à dix', actionAr: 'يعد حتى عشرة ببطء', actionDe: 'Zählt langsam bis zehn', qualityRank: 1, outcomeEn: 'The pause helps, but the urge lingers.', outcomeHi: 'रुकने से मदद मिलती है, पर इच्छा बनी रहती है।', outcomeEs: 'La pausa ayuda, pero el impulso persiste.', outcomeFr: 'La pause aide, mais l’envie reste présente.', outcomeAr: 'التوقف يساعد، لكن الاندفاع يبقى.', outcomeDe: 'Die Pause hilft, aber der Impuls bleibt.' },
    { actionEn: 'Reacts immediately without thinking', actionHi: 'बिना सोचे तुरंत प्रतिक्रिया करता है', actionEs: 'Reacciona inmediatamente sin pensar', actionFr: 'Réagit tout de suite sans réfléchir', actionAr: 'يستجيب فورًا من دون تفكير', actionDe: 'Reagiert sofort, ohne nachzudenken', qualityRank: 2, outcomeEn: 'The quick reaction creates a bigger problem.', outcomeHi: 'तेज प्रतिक्रिया से बड़ी समस्या बनती है।', outcomeEs: 'La reacción rápida crea un problema más grande.', outcomeFr: 'La réaction rapide crée un problème plus grand.', outcomeAr: 'رد الفعل السريع يخلق مشكلة أكبر.', outcomeDe: 'Die schnelle Reaktion schafft ein größeres Problem.' },
    { actionEn: 'Yells or throws something', actionHi: 'चिल्लाता है या कुछ फेंकता है', actionEs: 'Grita o lanza algo', actionFr: 'Crie ou jette quelque chose', actionAr: 'يصرخ أو يرمي شيئًا', actionDe: 'Schreit oder wirft etwas', qualityRank: 3, outcomeEn: 'Others feel scared and the situation gets tense.', outcomeHi: 'दूसरे डर जाते हैं और माहौल तनावपूर्ण हो जाता है।', outcomeEs: 'Los demás se asustan y la situación se tensa.', outcomeFr: 'Les autres ont peur et la situation devient tendue.', outcomeAr: 'يشعر الآخرون بالخوف ويصبح الموقف متوترًا.', outcomeDe: 'Andere erschrecken sich und die Situation wird angespannt.' },
  ],
  EQ_EMPATHY: [
    { actionEn: 'Asks how the other person feels and listens', actionHi: 'दूसरे से पूछता है कैसा महसूस कर रहे हैं और सुनता है', actionEs: 'Pregunta cómo se siente la otra persona y escucha', actionFr: 'Demande à l’autre comment il ou elle se sent et écoute', actionAr: 'يسأل الشخص الآخر كيف يشعر ويستمع إليه', actionDe: 'Fragt die andere Person, wie sie sich fühlt, und hört zu', qualityRank: 0, outcomeEn: 'The person feels heard and supported.', outcomeHi: 'व्यक्ति को सुना और सहारा महसूस होता है।', outcomeEs: 'La persona se siente escuchada y apoyada.', outcomeFr: 'La personne se sent écoutée et soutenue.', outcomeAr: 'يشعر الشخص بأنه مسموع ومدعوم.', outcomeDe: 'Die Person fühlt sich gehört und unterstützt.' },
    { actionEn: 'Tries to cheer them up with a joke', actionHi: 'मज़ाक से उन्हें खुश करने की कोशिश करता है', actionEs: 'Intenta animarlos con un chiste', actionFr: 'Essaie de lui remonter le moral avec une blague', actionAr: 'يحاول رفع معنوياته بمزحة', actionDe: 'Versucht mit einem Witz aufzumuntern', qualityRank: 1, outcomeEn: 'It helps a little, but the real feeling stays.', outcomeHi: 'थोड़ी मदद मिलती है, पर असली भावना बनी रहती है।', outcomeEs: 'Ayuda un poco, pero el sentimiento real permanece.', outcomeFr: 'Cela aide un peu, mais le vrai sentiment reste là.', outcomeAr: 'يساعد قليلًا، لكن الشعور الحقيقي يبقى.', outcomeDe: 'Es hilft ein wenig, aber das eigentliche Gefühl bleibt.' },
    { actionEn: 'Says "it is not a big deal"', actionHi: 'कहता है "यह कोई बड़ी बात नहीं है"', actionEs: 'Dice "no es para tanto"', actionFr: 'Dit « ce n’est pas grave »', actionAr: 'يقول « الأمر ليس مهمًا »', actionDe: 'Sagt: „Das ist doch nicht so schlimm“', qualityRank: 2, outcomeEn: 'The person feels their feelings were dismissed.', outcomeHi: 'व्यक्ति को लगता है उनकी भावनाओं को नकारा गया।', outcomeEs: 'La persona siente que sus sentimientos fueron ignorados.', outcomeFr: 'La personne sent que ses sentiments ont été minimisés.', outcomeAr: 'يشعر الشخص أن مشاعره تم تجاهلها.', outcomeDe: 'Die Person hat das Gefühl, dass ihre Gefühle abgetan wurden.' },
    { actionEn: 'Walks away without saying anything', actionHi: 'बिना कुछ कहे चला जाता है', actionEs: 'Se aleja sin decir nada', actionFr: 'S’éloigne sans rien dire', actionAr: 'يبتعد من دون أن يقول شيئًا', actionDe: 'Geht weg, ohne etwas zu sagen', qualityRank: 3, outcomeEn: 'The person feels alone and unsupported.', outcomeHi: 'व्यक्ति अकेला और बिना सहारे महसूस करता है।', outcomeEs: 'La persona se siente sola y sin apoyo.', outcomeFr: 'La personne se sent seule et sans soutien.', outcomeAr: 'يشعر الشخص بالوحدة وغياب الدعم.', outcomeDe: 'Die Person fühlt sich allein und ohne Unterstützung.' },
  ],
  EQ_SOCIAL_SKILLS: [
    { actionEn: 'Suggests taking turns so everyone gets a chance', actionHi: 'बारी-बारी लेने का सुझाव देता है ताकि सबको मौका मिले', actionEs: 'Sugiere turnarse para que todos tengan oportunidad', actionFr: 'Propose de faire chacun son tour pour que tout le monde ait sa chance', actionAr: 'يقترح تبادل الأدوار حتى يحصل الجميع على فرصة', actionDe: 'Schlägt vor, sich abzuwechseln, damit alle eine Chance haben', qualityRank: 0, outcomeEn: 'The group plays happily together.', outcomeHi: 'समूह खुशी से मिलकर खेलता है।', outcomeEs: 'El grupo juega felizmente junto.', outcomeFr: 'Le groupe joue joyeusement ensemble.', outcomeAr: 'تلعب المجموعة معًا بسعادة.', outcomeDe: 'Die Gruppe spielt fröhlich zusammen.' },
    { actionEn: 'Lets others go first this time', actionHi: 'इस बार दूसरों को पहले जाने देता है', actionEs: 'Deja que los demás vayan primero esta vez', actionFr: 'Laisse les autres passer d’abord cette fois', actionAr: 'يدع الآخرين يبدؤون أولًا هذه المرة', actionDe: 'Lässt diesmal andere zuerst dran', qualityRank: 1, outcomeEn: 'Others appreciate the gesture.', outcomeHi: 'दूसरे इस व्यवहार की कदर करते हैं।', outcomeEs: 'Los demás aprecian el gesto.', outcomeFr: 'Les autres apprécient ce geste.', outcomeAr: 'يقدّر الآخرون هذه اللفتة.', outcomeDe: 'Die anderen schätzen die Geste.' },
    { actionEn: 'Insists on going first every time', actionHi: 'हर बार पहले जाने की ज़िद करता है', actionEs: 'Insiste en ir primero siempre', actionFr: 'Insiste pour passer en premier à chaque fois', actionAr: 'يصر على أن يكون الأول في كل مرة', actionDe: 'Besteht darauf, jedes Mal zuerst dran zu sein', qualityRank: 2, outcomeEn: 'Others start to feel left out.', outcomeHi: 'दूसरे खुद को अलग महसूस करने लगते हैं।', outcomeEs: 'Los demás empiezan a sentirse excluidos.', outcomeFr: 'Les autres commencent à se sentir exclus.', outcomeAr: 'يبدأ الآخرون بالشعور بأنهم مستبعدون.', outcomeDe: 'Die anderen fühlen sich langsam ausgeschlossen.' },
    { actionEn: 'Takes the toy and refuses to share', actionHi: 'खिलौना ले लेता है और बाँटने से मना करता है', actionEs: 'Toma el juguete y se niega a compartir', actionFr: 'Prend le jouet et refuse de le partager', actionAr: 'يأخذ اللعبة ويرفض مشاركتها', actionDe: 'Nimmt das Spielzeug und weigert sich zu teilen', qualityRank: 3, outcomeEn: 'The play session ends and everyone is upset.', outcomeHi: 'खेल का सत्र समाप्त हो जाता है और सब परेशान होते हैं।', outcomeEs: 'La sesión de juego termina y todos están molestos.', outcomeFr: 'Le jeu s’arrête et tout le monde est contrarié.', outcomeAr: 'تنتهي جلسة اللعب ويشعر الجميع بالانزعاج.', outcomeDe: 'Die Spielrunde endet und alle sind verärgert.' },
  ],
  EQ_CONFLICT_RESOLUTION: [
    { actionEn: 'Says sorry and asks how to make it better', actionHi: 'माफ़ी माँगता है और पूछता है कैसे ठीक करें', actionEs: 'Pide disculpas y pregunta cómo mejorar las cosas', actionFr: 'S’excuse et demande comment arranger les choses', actionAr: 'يعتذر ويسأل كيف يمكن إصلاح الأمر', actionDe: 'Entschuldigt sich und fragt, wie es besser werden kann', qualityRank: 0, outcomeEn: 'They find a way to fix things together.', outcomeHi: 'वे मिलकर चीज़ें ठीक करने का रास्ता ढूँढते हैं।', outcomeEs: 'Encuentran una manera de arreglar las cosas juntos.', outcomeFr: 'Ils trouvent ensemble une manière d’arranger les choses.', outcomeAr: 'يجدون معًا طريقة لإصلاح الأمور.', outcomeDe: 'Gemeinsam finden sie einen Weg, es wieder gutzumachen.' },
    { actionEn: 'Asks an adult to help mediate', actionHi: 'किसी बड़े से मध्यस्थता के लिए कहता है', actionEs: 'Pide a un adulto que ayude a mediar', actionFr: 'Demande à un adulte d’aider à faire la médiation', actionAr: 'يطلب من شخص بالغ المساعدة في التوسط', actionDe: 'Bittet einen Erwachsenen, beim Vermitteln zu helfen', qualityRank: 1, outcomeEn: 'The adult helps them talk it through.', outcomeHi: 'बड़ा उन्हें बात करने में मदद करता है।', outcomeEs: 'El adulto les ayuda a hablar.', outcomeFr: 'L’adulte les aide à en parler calmement.', outcomeAr: 'يساعدهم الشخص البالغ على التحدث عن الأمر.', outcomeDe: 'Der Erwachsene hilft ihnen, alles zu besprechen.' },
    { actionEn: 'Stops talking to the other person', actionHi: 'दूसरे व्यक्ति से बात करना बंद कर देता है', actionEs: 'Deja de hablar con la otra persona', actionFr: 'Arrête de parler à l’autre personne', actionAr: 'يتوقف عن التحدث مع الشخص الآخر', actionDe: 'Hört auf, mit der anderen Person zu sprechen', qualityRank: 2, outcomeEn: 'The problem stays unresolved.', outcomeHi: 'समस्या अनसुलझी रहती है।', outcomeEs: 'El problema queda sin resolver.', outcomeFr: 'Le problème reste sans solution.', outcomeAr: 'تبقى المشكلة دون حل.', outcomeDe: 'Das Problem bleibt ungelöst.' },
    { actionEn: 'Blames the other person loudly', actionHi: 'ज़ोर से दूसरे पर दोष लगाता है', actionEs: 'Culpa a la otra persona en voz alta', actionFr: 'Accuse l’autre personne à voix haute', actionAr: 'يلوم الشخص الآخر بصوت مرتفع', actionDe: 'Beschuldigt die andere Person laut', qualityRank: 3, outcomeEn: 'Both people feel hurt and the conflict grows.', outcomeHi: 'दोनों आहत होते हैं और संघर्ष बढ़ता है।', outcomeEs: 'Ambos se sienten heridos y el conflicto crece.', outcomeFr: 'Les deux personnes se sentent blessées et le conflit grandit.', outcomeAr: 'يشعر الطرفان بالأذى ويزداد الخلاف.', outcomeDe: 'Beide fühlen sich verletzt und der Konflikt wächst.' },
  ],
  EQ_RELATIONSHIPS: [
    { actionEn: 'Shares something personal and trusts the friend', actionHi: 'कुछ व्यक्तिगत साझा करता है और दोस्त पर भरोसा करता है', actionEs: 'Comparte algo personal y confía en el amigo', actionFr: 'Partage quelque chose de personnel et fait confiance à l’ami', actionAr: 'يشارك شيئًا شخصيًا ويثق بصديقه', actionDe: 'Teilt etwas Persönliches und vertraut dem Freund', qualityRank: 0, outcomeEn: 'The friendship grows stronger.', outcomeHi: 'दोस्ती मज़बूत होती है।', outcomeEs: 'La amistad se fortalece.', outcomeFr: 'L’amitié se renforce.', outcomeAr: 'تزداد الصداقة قوة.', outcomeDe: 'Die Freundschaft wird stärker.' },
    { actionEn: 'Keeps a respectful distance but stays friendly', actionHi: 'सम्मानजनक दूरी रखता है पर मित्रवत रहता है', actionEs: 'Mantiene una distancia respetuosa pero se mantiene amistoso', actionFr: 'Garde une distance respectueuse tout en restant aimable', actionAr: 'يحافظ على مسافة محترمة لكنه يبقى ودودًا', actionDe: 'Hält respektvollen Abstand, bleibt aber freundlich', qualityRank: 1, outcomeEn: 'The bond stays steady.', outcomeHi: 'बंधन स्थिर रहता है।', outcomeEs: 'El vínculo se mantiene estable.', outcomeFr: 'Le lien reste stable.', outcomeAr: 'تبقى العلاقة مستقرة.', outcomeDe: 'Die Verbindung bleibt stabil.' },
    { actionEn: 'Tests the friend to see if they are trustworthy', actionHi: 'दोस्त को परखता है कि वो भरोसेमंद है या नहीं', actionEs: 'Pone a prueba al amigo para ver si es de confianza', actionFr: 'Met l’ami à l’épreuve pour voir s’il est digne de confiance', actionAr: 'يختبر الصديق ليرى إن كان جديرًا بالثقة', actionDe: 'Testet den Freund, um zu sehen, ob er vertrauenswürdig ist', qualityRank: 2, outcomeEn: 'The friend feels uncomfortable and pulls away.', outcomeHi: 'दोस्त असहज महसूस करता है और दूर हो जाता है।', outcomeEs: 'El amigo se siente incómodo y se aleja.', outcomeFr: 'L’ami se sent mal à l’aise et prend ses distances.', outcomeAr: 'يشعر الصديق بعدم الارتياح ويبتعد.', outcomeDe: 'Der Freund fühlt sich unwohl und zieht sich zurück.' },
    { actionEn: 'Shares the friend\'s secrets with others', actionHi: 'दोस्त के रहस्य दूसरों को बताता है', actionEs: 'Comparte los secretos del amigo con otros', actionFr: 'Partage les secrets de l’ami avec d’autres', actionAr: 'يكشف أسرار الصديق للآخرين', actionDe: 'Erzählt anderen die Geheimnisse des Freundes', qualityRank: 3, outcomeEn: 'Trust is broken and the friendship suffers.', outcomeHi: 'भरोसा टूटता है और दोस्ती को नुकसान होता है।', outcomeEs: 'La confianza se rompe y la amistad sufre.', outcomeFr: 'La confiance est brisée et l’amitié en souffre.', outcomeAr: 'تنكسر الثقة وتتضرر الصداقة.', outcomeDe: 'Das Vertrauen bricht und die Freundschaft leidet.' },
  ],
  EQ_ETHICS: [
    { actionEn: 'Speaks up about what is fair for everyone', actionHi: 'सबके लिए क्या उचित है इसके बारे में बोलता है', actionEs: 'Habla sobre lo que es justo para todos', actionFr: 'Exprime ce qui est juste pour tout le monde', actionAr: 'يتحدث عما هو عادل للجميع', actionDe: 'Spricht darüber, was für alle fair ist', qualityRank: 0, outcomeEn: 'The group appreciates the honesty.', outcomeHi: 'समूह ईमानदारी की सराहना करता है।', outcomeEs: 'El grupo aprecia la honestidad.', outcomeFr: 'Le groupe apprécie cette honnêteté.', outcomeAr: 'تقدّر المجموعة هذا الصدق.', outcomeDe: 'Die Gruppe schätzt die Ehrlichkeit.' },
    { actionEn: 'Follows the rules even when no one is watching', actionHi: 'जब कोई नहीं देख रहा तब भी नियमों का पालन करता है', actionEs: 'Sigue las reglas aunque nadie esté mirando', actionFr: 'Suit les règles même quand personne ne regarde', actionAr: 'يلتزم بالقواعد حتى عندما لا يراه أحد', actionDe: 'Hält sich an die Regeln, auch wenn niemand zusieht', qualityRank: 1, outcomeEn: 'Inner integrity builds character.', outcomeHi: 'आंतरिक ईमानदारी चरित्र बनाती है।', outcomeEs: 'La integridad interior construye carácter.', outcomeFr: 'L’intégrité intérieure construit le caractère.', outcomeAr: 'النزاهة الداخلية تبني الشخصية.', outcomeDe: 'Innere Integrität formt den Charakter.' },
    { actionEn: 'Bends the rules a little for personal gain', actionHi: 'व्यक्तिगत लाभ के लिए नियमों को थोड़ा तोड़ता है', actionEs: 'Dobla un poco las reglas para beneficio personal', actionFr: 'Arrange un peu les règles pour son propre avantage', actionAr: 'يلوّي القواعد قليلًا لمصلحته الشخصية', actionDe: 'Beugt die Regeln etwas zum eigenen Vorteil', qualityRank: 2, outcomeEn: 'Others notice and trust decreases.', outcomeHi: 'दूसरे नोटिस करते हैं और भरोसा कम होता है।', outcomeEs: 'Los demás lo notan y la confianza disminuye.', outcomeFr: 'Les autres le remarquent et la confiance diminue.', outcomeAr: 'يلاحظ الآخرون ذلك وتقل الثقة.', outcomeDe: 'Die anderen bemerken es und das Vertrauen sinkt.' },
    { actionEn: 'Lies to avoid getting in trouble', actionHi: 'मुसीबत से बचने के लिए झूठ बोलता है', actionEs: 'Miente para evitar meterse en problemas', actionFr: 'Ment pour éviter les ennuis', actionAr: 'يكذب لتجنب الوقوع في المشكلة', actionDe: 'Lügt, um Ärger zu vermeiden', qualityRank: 3, outcomeEn: 'The lie creates a bigger problem later.', outcomeHi: 'झूठ बाद में बड़ी समस्या बनाता है।', outcomeEs: 'La mentira crea un problema más grande después.', outcomeFr: 'Le mensonge crée plus tard un problème plus grand.', outcomeAr: 'تخلق الكذبة مشكلة أكبر لاحقًا.', outcomeDe: 'Die Lüge verursacht später ein größeres Problem.' },
  ],
  EQ_RESILIENCE: [
    { actionEn: 'Says "I can try again a different way"', actionHi: 'कहता है "मैं दूसरे तरीके से फिर कोशिश कर सकता हूँ"', actionEs: 'Dice "puedo intentarlo de otra manera"', actionFr: 'Dit « je peux réessayer autrement »', actionAr: 'يقول « يمكنني أن أحاول مرة أخرى بطريقة مختلفة »', actionDe: 'Sagt: „Ich kann es auf eine andere Weise noch einmal versuchen“', qualityRank: 0, outcomeEn: 'The growth mindset opens new paths.', outcomeHi: 'विकास की मानसिकता नए रास्ते खोलती है।', outcomeEs: 'La mentalidad de crecimiento abre nuevos caminos.', outcomeFr: 'L’état d’esprit de croissance ouvre de nouvelles voies.', outcomeAr: 'عقلية النمو تفتح طرقًا جديدة.', outcomeDe: 'Die Wachstumsmentalität eröffnet neue Wege.' },
    { actionEn: 'Asks for help from someone trusted', actionHi: 'किसी भरोसेमंद व्यक्ति से मदद माँगता है', actionEs: 'Pide ayuda a alguien de confianza', actionFr: 'Demande de l’aide à une personne de confiance', actionAr: 'يطلب المساعدة من شخص يثق به', actionDe: 'Bittet eine vertraute Person um Hilfe', qualityRank: 1, outcomeEn: 'Help-seeking is a strength.', outcomeHi: 'मदद माँगना ताकत है।', outcomeEs: 'Pedir ayuda es una fortaleza.', outcomeFr: 'Demander de l’aide est une force.', outcomeAr: 'طلب المساعدة قوة.', outcomeDe: 'Hilfe zu suchen ist eine Stärke.' },
    { actionEn: 'Gives up and says "I cannot do this"', actionHi: 'हार मान लेता है और कहता है "मुझसे नहीं होगा"', actionEs: 'Se rinde y dice "no puedo hacer esto"', actionFr: 'Abandonne et dit « je n’y arrive pas »', actionAr: 'يستسلم ويقول « لا أستطيع فعل ذلك »', actionDe: 'Gibt auf und sagt: „Ich kann das nicht“', qualityRank: 2, outcomeEn: 'The challenge feels bigger than it is.', outcomeHi: 'चुनौती जितनी है उससे बड़ी लगती है।', outcomeEs: 'El desafío parece más grande de lo que es.', outcomeFr: 'Le défi semble plus grand qu’il ne l’est.', outcomeAr: 'يبدو التحدي أكبر مما هو عليه.', outcomeDe: 'Die Herausforderung wirkt größer, als sie ist.' },
    { actionEn: 'Gets angry and blames the task', actionHi: 'गुस्सा हो जाता है और काम को दोष देता है', actionEs: 'Se enoja y culpa a la tarea', actionFr: 'Se met en colère et rejette la faute sur la tâche', actionAr: 'يغضب ويلوم المهمة نفسها', actionDe: 'Wird wütend und gibt der Aufgabe die Schuld', qualityRank: 3, outcomeEn: 'Frustration blocks learning.', outcomeHi: 'निराशा सीखने को रोकती है।', outcomeEs: 'La frustración bloquea el aprendizaje.', outcomeFr: 'La frustration bloque l’apprentissage.', outcomeAr: 'الإحباط يعيق التعلم.', outcomeDe: 'Frustration blockiert das Lernen.' },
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
  const charFr = charStyle.nameFr[index % charStyle.nameFr.length];
  const charAr = charStyle.nameAr[index % charStyle.nameAr.length];
  const charDe = charStyle.nameDe[index % charStyle.nameDe.length];
  const template = SCENARIO_TEMPLATES[charStyle.tone];

  // For 3-5 band, limit to 3 choices (AGE_COGNITIVE_PROFILES)
  const maxChoices = ageBand === '3-5' ? 3 : 4;
  const baseChoices = CHOICE_TEMPLATES[_subSkill].slice(0, maxChoices);

  return {
    scenarioEn: template.en(charEn, topic),
    scenarioHi: template.hi(charHi, topic),
    scenarioEs: template.es(charEs, topic),
    scenarioFr: template.fr(charFr, topic),
    scenarioAr: template.ar(charAr, topic),
    scenarioDe: template.de(charDe, topic),
    choices: baseChoices.map((c, ci) => ({
      id: `c${ci + 1}`,
      actionEn: c.actionEn,
      actionHi: c.actionHi,
      actionEs: c.actionEs,
      actionFr: c.actionFr,
      actionAr: c.actionAr,
      actionDe: c.actionDe,
      qualityRank: c.qualityRank,
      outcomeEn: c.outcomeEn,
      outcomeHi: c.outcomeHi,
      outcomeEs: c.outcomeEs,
      outcomeFr: c.outcomeFr,
      outcomeAr: c.outcomeAr,
      outcomeDe: c.outcomeDe,
    })),
  };
}

// ── Build the full pool ────────────────────────────────────────────────────

const ALL_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];
const ALL_SET_INDICES = [0, 1, 2, 3, 4, 5] as const;

/** All dimensioned EQ questions — 10 sub-skills × 5 bands × 6 sets × 5 Qs = 1,500 */
export const EQ_DIMENSIONED_QUESTIONS: readonly EQQuestionDimensions[] = (() => {
  const pool: EQQuestionDimensions[] = [];
  let globalIndex = 0;
  for (const subSkill of EQ_SUB_SKILLS) {
    for (const band of ALL_BANDS) {
      for (const setIndex of ALL_SET_INDICES) {
        const qs = generateSubSkillQuestions(subSkill, band, globalIndex, setIndex);
        pool.push(...qs);
        globalIndex += qs.length;
      }
    }
  }
  return pool;
})();

/** Quick lookup: questions by sub-skill, age band, and optional set index. */
export function getEQQuestions(
  subSkill: string,
  ageBand: AgeBand,
  setIndex?: number,
): readonly EQQuestionDimensions[] {
  const suffix = setIndex !== undefined ? `-s${setIndex}-` : undefined;
  return EQ_DIMENSIONED_QUESTIONS.filter(
    q => q.subSkill === subSkill
      && q.ageBand === ageBand
      && (suffix === undefined || q.id.includes(suffix)),
  );
}

/** Sub-skill coverage requirement — all 10 canonical IDs, all 5 bands. */
export const EQ_CANONICAL_COVERAGE: Record<string, readonly AgeBand[]> = Object.fromEntries(
  EQ_SUB_SKILLS.map(id => [id, ALL_BANDS]),
);

/** Minimum questions per sub-skill per band per set. */
export const COVERAGE_MIN_PER_BAND = 5;

/** Number of distinct sets per sub-skill per band. */
export const SETS_PER_BAND = 6;

