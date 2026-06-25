/**
 * Logic Detectives — Reflection Gate State Machine
 *
 * 5-state FSM: idle → notice → explain → fix_attempt → transfer → complete
 * Canonical triggersAfter = 3 (gate opens on attempt 4+) → REFLECTION_TRIGGER_THRESHOLD
 * Per SCENARIOQUESTIONS_TECHNICAL §3.1 and MODULE_BIBLE §6
 *
 * Reflection never blocks session persistence (CANONICAL_SKILLS_ARCHITECTURE §5).
 *
 * LOGIC Pillar — 17 sub-skills with dedicated age-banded reflection prompts.
 * All prompt text uses LocalizedString (en + hi + es) — MODULE_BIBLE i18n rules.
 * Source: LOGIC Pillar Full Detailed Specification v1.0 (April 13, 2026).
 */
import type { ReflectionGateState, LogicAgeBand } from '../types/core';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/**
 * Minimum attempt number that triggers the reflection gate.
 * Gate opens on attempt ≥ 4 (triggersAfter = 3).
 * Single source of truth — imported by evaluator.ts (DRY).
 */
export const REFLECTION_TRIGGER_THRESHOLD = 4;

const TRANSITION_MAP: Record<ReflectionGateState, ReflectionGateState> = {
  idle:        'notice',
  notice:      'explain',
  explain:     'fix_attempt',
  fix_attempt: 'transfer',
  transfer:    'complete',
  complete:    'complete',
};

/** Returns true when the reflection gate should open. */
export function shouldTriggerGate(attemptCount: number): boolean {
  return attemptCount >= REFLECTION_TRIGGER_THRESHOLD;
}

/** Advance the reflection FSM by one step. */
export function advanceReflection(state: ReflectionGateState): ReflectionGateState {
  return TRANSITION_MAP[state];
}

/** Returns true when reflection is fully complete. */
export function isGateComplete(state: ReflectionGateState): boolean {
  return state === 'complete';
}

/** Create the initial reflection state. */
export function createInitialReflectionState(): ReflectionGateState {
  return 'idle';
}

// ─── Age-band helper ──────────────────────────────────────────────────────────

function getAgeBandForReflection(playerAge: number): LogicAgeBand {
  if (playerAge < 6)  return '3-5';
  if (playerAge < 8)  return '6-7';
  if (playerAge < 11) return '8-10';
  if (playerAge < 14) return '11-13';
  return '14-18';
}

// ─── Skill-specific reflection prompts ───────────────────────────────────────
// Source: LOGIC Pillar Full Detailed Specification v1.0 §1-17
// All strings: LocalizedString (en + hi + es) per MODULE_BIBLE i18n rules.

type SkillReflectionEntry = {
  notice: LocalizedString;
  strategy: LocalizedString;
};
type SkillReflection = Partial<Record<LogicAgeBand, SkillReflectionEntry>>;

const SKILL_REFLECTION_PROMPTS: Record<string, SkillReflection> = {
  LOGIC_SORTING: {
    '3-5': {
      notice:   { en: 'Did you put the right things together?', hi: 'क्या तुमने सही चीजें एक साथ रखीं?', es: '¿Pusiste las cosas correctas juntas?' },
      strategy: { en: "Let's try again and say the rule out loud!", hi: 'चलो फिर कोशिश करें और नियम जोर से बोलें!', es: '¡Inténtalo de nuevo y di la regla en voz alta!' },
    },
    '6-7': {
      notice:   { en: 'I put some things in the wrong group', hi: 'मैंने कुछ चीजें गलत समूह में रखीं', es: 'Puse algunas cosas en el grupo equivocado' },
      strategy: { en: 'What rule should we use?', hi: 'हमें कौन सा नियम इस्तेमाल करना चाहिए?', es: '¿Qué regla deberíamos usar?' },
    },
    '8-10': {
      notice:   { en: 'I forgot the second rule', hi: 'मैं दूसरा नियम भूल गया', es: 'Olvidé la segunda regla' },
      strategy: { en: "Let's name both rules before sorting", hi: 'छांटने से पहले दोनों नियम बताते हैं', es: 'Nombremos ambas reglas antes de ordenar' },
    },
    '11-13': {
      notice:   { en: 'I missed the exception to the rule', hi: 'मैं नियम के अपवाद से चूक गया', es: 'Me perdí la excepción a la regla' },
      strategy: { en: 'What is the main rule and what is the exception?', hi: 'मुख्य नियम क्या है और अपवाद क्या है?', es: '¿Cuál es la regla principal y cuál es la excepción?' },
    },
    '14-18': {
      notice:   { en: 'My sorting rule did not account for edge cases', hi: 'मेरे छंटाई नियम में किनारे के मामलों का ध्यान नहीं था', es: 'Mi regla de clasificación no tuvo en cuenta los casos extremos' },
      strategy: { en: 'Define the rule precisely — when does it break down?', hi: 'नियम को सटीक रूप से परिभाषित करो — यह कब टूटता है?', es: 'Define la regla con precisión — ¿cuándo falla?' },
    },
  },
  LOGIC_PATTERNS: {
    '3-5': {
      notice:   { en: 'Did you see the repeating part?', hi: 'क्या तुमने दोहराने वाला हिस्सा देखा?', es: '¿Viste la parte que se repite?' },
      strategy: { en: "Let's clap the pattern together!", hi: 'चलो मिलकर पैटर्न ताली बजाएं!', es: '¡Demos palmadas al patrón juntos!' },
    },
    '6-7': {
      notice:   { en: "I didn't see the pattern", hi: 'मुझे पैटर्न नहीं दिखा', es: 'No vi el patrón' },
      strategy: { en: 'Say the pattern out loud before choosing', hi: 'चुनने से पहले पैटर्न जोर से बोलो', es: 'Di el patrón en voz alta antes de elegir' },
    },
    '8-10': {
      notice:   { en: 'I missed the rule', hi: 'मैं नियम से चूक गया', es: 'Me perdí la regla' },
      strategy: { en: "What is the rule? Can I say it in my own words?", hi: 'नियम क्या है? क्या मैं इसे अपने शब्दों में कह सकता हूँ?', es: '¿Cuál es la regla? ¿Puedo decirla con mis propias palabras?' },
    },
    '11-13': {
      notice:   { en: "I didn't test my idea first", hi: 'मैंने पहले अपना विचार नहीं जांचा', es: 'No puse a prueba mi idea primero' },
      strategy: { en: 'Write the rule in your own words before checking', hi: 'जांचने से पहले नियम अपने शब्दों में लिखो', es: 'Escribe la regla con tus propias palabras antes de verificar' },
    },
    '14-18': {
      notice:   { en: 'My rule prediction failed on a later term', hi: 'मेरी नियम की भविष्यवाणी बाद के पद पर विफल हुई', es: 'Mi predicción de regla falló en un término posterior' },
      strategy: { en: 'Formalize the rule — does it hold for all n?', hi: 'नियम को औपचारिक बनाओ — क्या यह सभी n के लिए लागू होता है?', es: 'Formaliza la regla — ¿se cumple para todo n?' },
    },
  },
  LOGIC_COMPARING: {
    '3-5': {
      notice:   { en: 'Did you count correctly?', hi: 'क्या तुमने सही गिना?', es: '¿Contaste correctamente?' },
      strategy: { en: "Let's count together again!", hi: 'चलो मिलकर फिर गिनते हैं!', es: '¡Contemos juntos de nuevo!' },
    },
    '6-7': {
      notice:   { en: "I didn't look at both sides", hi: 'मैंने दोनों ओर नहीं देखा', es: 'No miré ambos lados' },
      strategy: { en: 'Look at both things before choosing', hi: 'चुनने से पहले दोनों चीजें देखो', es: 'Mira ambas cosas antes de elegir' },
    },
    '8-10': {
      notice:   { en: 'I only looked at one thing', hi: 'मैंने केवल एक चीज़ देखी', es: 'Solo miré una cosa' },
      strategy: { en: 'What are the two things we need to compare?', hi: 'वे दो चीजें क्या हैं जिनकी हमें तुलना करनी है?', es: '¿Cuáles son las dos cosas que necesitamos comparar?' },
    },
    '11-13': {
      notice:   { en: 'I missed one dimension', hi: 'मैं एक आयाम से चूक गया', es: 'Me perdí una dimensión' },
      strategy: { en: "Let's list all dimensions first", hi: 'पहले सभी आयामों की सूची बनाते हैं', es: 'Primero enumeremos todas las dimensiones' },
    },
    '14-18': {
      notice:   { en: 'I compared on a superficial attribute, not the deciding one', hi: 'मैंने गहरे निर्णायक गुण की बजाय ऊपरी गुण से तुलना की', es: 'Comparé por un atributo superficial, no el decisivo' },
      strategy: { en: 'Which attribute is causally relevant to the outcome?', hi: 'कौन सा गुण नतीजे से कारणात्मक रूप से संबंधित है?', es: '¿Qué atributo es causalmente relevante para el resultado?' },
    },
  },
  LOGIC_SEQUENCING: {
    '3-5': {
      notice:   { en: 'Did I put the steps in the right order?', hi: 'क्या मैंने कदम सही क्रम में रखे?', es: '¿Puse los pasos en el orden correcto?' },
      strategy: { en: 'What comes first?', hi: 'पहले क्या आता है?', es: '¿Qué va primero?' },
    },
    '6-7': {
      notice:   { en: 'I put the steps in the wrong order', hi: 'मैंने कदम गलत क्रम में रखे', es: 'Puse los pasos en el orden equivocado' },
      strategy: { en: "Let's say 'first, then, last'", hi: "'पहले, फिर, अंत में' कहते हैं", es: "Digamos 'primero, luego, por último'" },
    },
    '8-10': {
      notice:   { en: 'I missed one step', hi: 'मैं एक कदम से चूक गया', es: 'Me perdí un paso' },
      strategy: { en: 'What must happen before this step?', hi: 'इस कदम से पहले क्या होना चाहिए?', es: '¿Qué debe ocurrir antes de este paso?' },
    },
    '11-13': {
      notice:   { en: 'The order matters because of dependencies', hi: 'क्रम निर्भरताओं के कारण मायने रखता है', es: 'El orden importa debido a las dependencias' },
      strategy: { en: 'Why does the order change the result?', hi: 'क्रम नतीजा क्यों बदलता है?', es: '¿Por qué el orden cambia el resultado?' },
    },
    '14-18': {
      notice:   { en: 'I violated a precondition in the sequence', hi: 'मैंने अनुक्रम में एक पूर्व-शर्त का उल्लंघन किया', es: 'Violé una precondición en la secuencia' },
      strategy: { en: 'Map each step to its preconditions — where is the dependency broken?', hi: 'प्रत्येक कदम को उसकी पूर्व-शर्तों से जोड़ो — निर्भरता कहाँ टूटती है?', es: 'Mapea cada paso con sus precondiciones — ¿dónde se rompe la dependencia?' },
    },
  },
  LOGIC_CAUSE_EFFECT: {
    '6-7': {
      notice:   { en: 'I mixed up cause and effect', hi: 'मैंने कारण और प्रभाव को मिला दिया', es: 'Confundí la causa con el efecto' },
      strategy: { en: 'What happened first?', hi: 'पहले क्या हुआ?', es: '¿Qué ocurrió primero?' },
    },
    '8-10': {
      notice:   { en: "I didn't think about what caused it", hi: 'मैंने यह नहीं सोचा कि इसका कारण क्या था', es: 'No pensé en qué lo causó' },
      strategy: { en: "Let's find what happened first", hi: 'चलो पता लगाते हैं पहले क्या हुआ', es: 'Encontremos qué ocurrió primero' },
    },
    '11-13': {
      notice:   { en: 'I missed part of the chain', hi: 'मैं श्रृंखला के एक हिस्से से चूक गया', es: 'Me perdí parte de la cadena' },
      strategy: { en: "Let's trace the full chain of causes", hi: 'चलो कारणों की पूरी श्रृंखला का पता लगाते हैं', es: 'Tracemos la cadena completa de causas' },
    },
    '14-18': {
      notice:   { en: 'I identified a correlation, not a causal mechanism', hi: 'मैंने कारण तंत्र की बजाय एक सह-संबंध पहचाना', es: 'Identifiqué una correlación, no un mecanismo causal' },
      strategy: { en: 'What mechanism connects cause to effect — remove it and does the effect disappear?', hi: 'कारण और प्रभाव को कौन सा तंत्र जोड़ता है — इसे हटाओ और क्या प्रभाव गायब हो जाता है?', es: '¿Qué mecanismo conecta la causa con el efecto — si lo eliminas, ¿desaparece el efecto?' },
    },
  },
  LOGIC_CLASSIFICATION: {
    '8-10': {
      notice:   { en: 'I only used one rule', hi: 'मैंने केवल एक नियम इस्तेमाल किया', es: 'Solo usé una regla' },
      strategy: { en: "Let's name both rules", hi: 'दोनों नियम बताते हैं', es: 'Nombremos ambas reglas' },
    },
    '11-13': {
      notice:   { en: 'I forgot the exception', hi: 'मैं अपवाद भूल गया', es: 'Olvidé la excepción' },
      strategy: { en: 'What is the rule and what is the exception?', hi: 'नियम क्या है और अपवाद क्या है?', es: '¿Cuál es la regla y cuál es la excepción?' },
    },
    '14-18': {
      notice:   { en: 'My classification criteria were not mutually exclusive', hi: 'मेरे वर्गीकरण मानदंड परस्पर अनन्य नहीं थे', es: 'Mis criterios de clasificación no eran mutuamente excluyentes' },
      strategy: { en: 'Can one item belong to two classes? Refine the criteria.', hi: 'क्या एक वस्तु दो वर्गों में आ सकती है? मानदंड को परिष्कृत करो।', es: '¿Puede un elemento pertenecer a dos clases? Refina los criterios.' },
    },
  },
  LOGIC_CONDITIONAL: {
    '8-10': {
      notice:   { en: 'I forgot the condition', hi: 'मैं शर्त भूल गया', es: 'Olvidé la condición' },
      strategy: { en: 'What is the if part?', hi: '"यदि" वाला हिस्सा क्या है?', es: '¿Cuál es la parte "si"?' },
    },
    '11-13': {
      notice:   { en: 'I missed one condition', hi: 'मैं एक शर्त से चूक गया', es: 'Me perdí una condición' },
      strategy: { en: "There are two conditions – let's check both", hi: 'दो शर्तें हैं — दोनों की जांच करते हैं', es: 'Hay dos condiciones – verifiquemos ambas' },
    },
    '14-18': {
      notice:   { en: 'I confused the conditional with its converse', hi: 'मैंने शर्त को उसके विलोम के साथ भ्रमित किया', es: 'Confundí el condicional con su recíproco' },
      strategy: { en: 'P → Q does not mean Q → P. Which direction are you applying?', hi: 'P → Q का मतलब Q → P नहीं है। तुम कौन सी दिशा लागू कर रहे हो?', es: 'P → Q no significa Q → P. ¿Qué dirección estás aplicando?' },
    },
  },
  LOGIC_PROBLEM_SOLVING: {
    '8-10': {
      notice:   { en: "I didn't name the problem first", hi: 'मैंने पहले समस्या का नाम नहीं रखा', es: 'No nombré el problema primero' },
      strategy: { en: 'What exactly is the problem?', hi: 'समस्या वास्तव में क्या है?', es: '¿Cuál es exactamente el problema?' },
    },
    '11-13': {
      notice:   { en: 'I only thought of one solution', hi: 'मैंने केवल एक समाधान सोचा', es: 'Solo pensé en una solución' },
      strategy: { en: 'What are two different things I could try?', hi: 'मैं दो अलग-अलग चीजें क्या कर सकता हूँ?', es: '¿Cuáles son dos cosas diferentes que podría intentar?' },
    },
    '14-18': {
      notice:   { en: 'I optimized for the wrong objective', hi: 'मैंने गलत लक्ष्य के लिए अनुकूलन किया', es: 'Optimicé para el objetivo incorrecto' },
      strategy: { en: 'Restate the goal constraint — what does success actually look like?', hi: 'लक्ष्य की शर्त फिर से बताओ — सफलता वास्तव में कैसी दिखती है?', es: 'Reformula la restricción del objetivo — ¿cómo se ve realmente el éxito?' },
    },
  },
  LOGIC_PERSPECTIVE_SHIFT: {
    '8-10': {
      notice:   { en: 'We had different information', hi: 'हमारे पास अलग जानकारी थी', es: 'Teníamos información diferente' },
      strategy: { en: 'What did the other person see?', hi: 'दूसरे व्यक्ति ने क्या देखा?', es: '¿Qué vio la otra persona?' },
    },
    '11-13': {
      notice:   { en: 'I only saw my side', hi: 'मैंने केवल अपना पक्ष देखा', es: 'Solo vi mi lado' },
      strategy: { en: 'What information would make the other person agree?', hi: 'कौन सी जानकारी दूसरे व्यक्ति को सहमत कराएगी?', es: '¿Qué información haría que la otra persona estuviera de acuerdo?' },
    },
    '14-18': {
      notice:   { en: 'I assumed shared context that the other person lacked', hi: 'मैंने साझा संदर्भ मान लिया जो दूसरे व्यक्ति के पास नहीं था', es: 'Asumí un contexto compartido que la otra persona no tenía' },
      strategy: { en: 'What background knowledge must be made explicit to bridge the gap?', hi: 'अंतर पाटने के लिए कौन सा पृष्ठभूमि ज्ञान स्पष्ट करना होगा?', es: '¿Qué conocimiento previo debe hacerse explícito para cerrar la brecha?' },
    },
  },
  LOGIC_HYPOTHESIS: {
    '8-10': {
      notice:   { en: 'My idea was wrong', hi: 'मेरा विचार गलत था', es: 'Mi idea era incorrecta' },
      strategy: { en: 'What does the evidence tell us?', hi: 'सबूत हमें क्या बताते हैं?', es: '¿Qué nos dice la evidencia?' },
    },
    '11-13': {
      notice:   { en: 'I looked only for supporting evidence', hi: 'मैंने केवल समर्थन करने वाले सबूत ढूंढे', es: 'Solo busqué evidencia de apoyo' },
      strategy: { en: 'What evidence would change my mind?', hi: 'कौन सा सबूत मेरा मन बदल देगा?', es: '¿Qué evidencia cambiaría mi opinión?' },
    },
    '14-18': {
      notice:   { en: 'My hypothesis was not falsifiable — I could not be wrong', hi: 'मेरी परिकल्पना असत्यापनीय थी — मैं गलत नहीं हो सकता था', es: 'Mi hipótesis no era falsificable — no podía estar equivocado' },
      strategy: { en: 'What single observation would definitively disprove it?', hi: 'कौन सी एक टिप्पणी इसे निश्चित रूप से खारिज कर देगी?', es: '¿Qué observación única la refutaría definitivamente?' },
    },
  },
  LOGIC_SYSTEMS: {
    '8-10': {
      notice:   { en: 'One change affected everything', hi: 'एक बदलाव ने सब कुछ प्रभावित किया', es: 'Un cambio afectó todo' },
      strategy: { en: 'What happens if I change this part?', hi: 'यदि मैं यह हिस्सा बदलूं तो क्या होगा?', es: '¿Qué pasa si cambio esta parte?' },
    },
    '11-13': {
      notice:   { en: 'I missed the chain reaction', hi: 'मैं श्रृंखला प्रतिक्रिया से चूक गया', es: 'Me perdí la reacción en cadena' },
      strategy: { en: "Let's trace the full chain of effects", hi: 'चलो प्रभावों की पूरी श्रृंखला का पता लगाते हैं', es: 'Tracemos la cadena completa de efectos' },
    },
    '14-18': {
      notice:   { en: 'I ignored a feedback loop that amplified the change', hi: 'मैंने एक फीडबैक लूप को नजरअंदाज किया जिसने बदलाव को बढ़ाया', es: 'Ignoré un bucle de retroalimentación que amplificó el cambio' },
      strategy: { en: 'Is this a reinforcing or balancing loop? Trace it fully.', hi: 'क्या यह एक प्रवर्धक या संतुलन लूप है? इसे पूरी तरह से ट्रेस करो।', es: '¿Es un bucle de refuerzo o de equilibrio? Trázalo completamente.' },
    },
  },
  LOGIC_DEDUCTIVE: {
    '11-13': {
      notice:   { en: 'I used my own knowledge instead of the rule', hi: 'मैंने नियम की बजाय अपनी जानकारी इस्तेमाल की', es: 'Usé mi propio conocimiento en lugar de la regla' },
      strategy: { en: "Let's follow only the given rule", hi: 'केवल दिए गए नियम का पालन करते हैं', es: 'Sigamos solo la regla dada' },
    },
    '14-18': {
      notice:   { en: 'My conclusion does not follow necessarily from the premises', hi: 'मेरा निष्कर्ष आधारों से जरूरी रूप से नहीं निकलता', es: 'Mi conclusión no se sigue necesariamente de las premisas' },
      strategy: { en: 'Is the argument form valid? Check: does the conclusion hold even if premises are false?', hi: 'क्या तर्क का रूप वैध है? जांचो: क्या निष्कर्ष तब भी लागू होता है जब आधार गलत हों?', es: '¿Es válida la forma del argumento? Comprueba: ¿la conclusión se sostiene incluso si las premisas son falsas?' },
    },
  },
  LOGIC_INDUCTIVE: {
    '11-13': {
      notice:   { en: 'I made a rule from too few examples', hi: 'मैंने बहुत कम उदाहरणों से नियम बनाया', es: 'Hice una regla con muy pocos ejemplos' },
      strategy: { en: 'What one example would prove me wrong?', hi: 'कौन सा एक उदाहरण मुझे गलत साबित करेगा?', es: '¿Qué ejemplo me probaría que estoy equivocado?' },
    },
    '14-18': {
      notice:   { en: 'My inductive generalization was too broad for the sample', hi: 'मेरा आगमनात्मक सामान्यीकरण नमूने के लिए बहुत व्यापक था', es: 'Mi generalización inductiva fue demasiado amplia para la muestra' },
      strategy: { en: 'State the scope: for what population does this rule actually hold?', hi: 'दायरा बताओ: यह नियम वास्तव में किस जनसमूह के लिए लागू होता है?', es: 'Indica el alcance: ¿para qué población se aplica realmente esta regla?' },
    },
  },
  LOGIC_CRITICAL: {
    '11-13': {
      notice:   { en: "The advert didn't prove it", hi: 'विज्ञापन ने इसे साबित नहीं किया', es: 'El anuncio no lo probó' },
      strategy: { en: 'What questions should I ask?', hi: 'मुझे कौन से प्रश्न पूछने चाहिए?', es: '¿Qué preguntas debo hacer?' },
    },
    '14-18': {
      notice:   { en: 'I accepted the claim without evaluating the source or evidence', hi: 'मैंने स्रोत या सबूत का मूल्यांकन किए बिना दावा स्वीकार किया', es: 'Acepté la afirmación sin evaluar la fuente ni la evidencia' },
      strategy: { en: 'Apply the SIFT method: Stop, Investigate, Find better sources, Trace claims.', hi: 'SIFT विधि लागू करो: रुको, जांचो, बेहतर स्रोत ढूंढो, दावों का पता लगाओ।', es: 'Aplica el método SIFT: Para, Investiga, Encuentra fuentes mejores, Rastrea afirmaciones.' },
    },
  },
  LOGIC_STRATEGIC: {
    '11-13': {
      notice:   { en: "I didn't think about what they would do", hi: 'मैंने यह नहीं सोचा कि वे क्या करेंगे', es: 'No pensé en lo que harían' },
      strategy: { en: 'What might the other person do next?', hi: 'दूसरा व्यक्ति आगे क्या कर सकता है?', es: '¿Qué podría hacer la otra persona a continuación?' },
    },
    '14-18': {
      notice:   { en: 'I planned one move ahead but not the response to it', hi: 'मैंने एक कदम आगे की योजना बनाई लेकिन उसके जवाब की नहीं', es: 'Planifiqué un movimiento adelante pero no la respuesta al mismo' },
      strategy: { en: 'Work backwards: what is their best response to your move, and your best counter?', hi: 'पीछे से काम करो: तुम्हारे कदम का उनका सबसे अच्छा जवाब क्या है, और तुम्हारा सबसे अच्छा पलटवार?', es: 'Trabaja al revés: ¿cuál es su mejor respuesta a tu movimiento y tu mejor contramovimiento?' },
    },
  },
  LOGIC_METACOGNITION: {
    '11-13': {
      notice:   { en: 'I was very sure but wrong', hi: 'मैं बहुत आश्वस्त था लेकिन गलत था', es: 'Estaba muy seguro pero estaba equivocado' },
      strategy: { en: 'What could I check next time?', hi: 'अगली बार मैं क्या जांच सकता हूँ?', es: '¿Qué podría comprobar la próxima vez?' },
    },
    '14-18': {
      notice:   { en: 'My confidence was not calibrated to my actual accuracy', hi: 'मेरा विश्वास मेरी वास्तविक सटीकता से मेल नहीं खाता था', es: 'Mi confianza no estaba calibrada con mi precisión real' },
      strategy: { en: 'Before answering, rate your confidence 1-10. After, compare. What caused the gap?', hi: 'उत्तर देने से पहले अपना विश्वास 1-10 पर रेट करो। बाद में तुलना करो। अंतर का कारण क्या था?', es: 'Antes de responder, califica tu confianza del 1 al 10. Después, compara. ¿Qué causó la brecha?' },
    },
  },
  LOGIC_FORMAL: {
    '11-13': {
      notice:   { en: 'I used real-world knowledge instead of the rule', hi: 'मैंने नियम की बजाय वास्तविक ज्ञान इस्तेमाल किया', es: 'Usé conocimiento del mundo real en lugar de la regla' },
      strategy: { en: "Let's ignore real life and follow only the statement", hi: 'चलो वास्तविक जीवन को नजरअंदाज करें और केवल कथन का पालन करें', es: 'Ignoremos la vida real y sigamos solo el enunciado' },
    },
    '14-18': {
      notice:   { en: 'I confused syntactic validity with semantic truth', hi: 'मैंने वाक्य-रचनात्मक वैधता को अर्थ-सत्य के साथ भ्रमित किया', es: 'Confundí la validez sintáctica con la verdad semántica' },
      strategy: { en: 'A valid argument can have a false conclusion if a premise is false. Check each premise.', hi: 'एक वैध तर्क में यदि आधार गलत है तो निष्कर्ष भी गलत हो सकता है। प्रत्येक आधार की जांच करो।', es: 'Un argumento válido puede tener una conclusión falsa si una premisa es falsa. Verifica cada premisa.' },
    },
  },
};

/**
 * Get skill-specific age-banded reflection prompt.
 * Falls back to the nearest older band, then to generic prompt.
 * Returns LocalizedString for both notice and strategy (en + hi + es).
 */
export function getSkillReflectionPrompt(
  subSkillId: string,
  playerAge: number,
): { notice: LocalizedString; strategy: LocalizedString } {
  const band = getAgeBandForReflection(playerAge);
  const skillPrompts = SKILL_REFLECTION_PROMPTS[subSkillId];
  const bandOrder: LogicAgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];
  const bandIndex = bandOrder.indexOf(band);

  if (skillPrompts) {
    for (let i = bandIndex; i >= 0; i--) {
      const entry = skillPrompts[bandOrder[i]];
      if (entry) return entry;
    }
  }

  // Generic LocalizedString fallback
  const generic = getReflectionPrompt('notice', playerAge);
  return { notice: generic, strategy: generic };
}

/** Age-banded reflection prompts (MODULE_BIBLE §6 — different per age tier) */
export function getReflectionPrompt(
  state: ReflectionGateState,
  playerAge: number,
): { en: string; hi: string; es: string } {
  const band = playerAge < 8 ? 'young' : playerAge < 12 ? 'middle' : 'teen';

  const prompts: Record<ReflectionGateState, Record<'young' | 'middle' | 'teen', { en: string; hi: string; es: string }>> = {
    idle:        { young: { en: '', hi: '', es: '' }, middle: { en: '', hi: '', es: '' }, teen: { en: '', hi: '', es: '' } },
    notice:      {
      young:  { en: 'What happened when you chose that?', hi: 'जब तुमने वह चुना तो क्या हुआ?', es: '¿Qué pasó cuando elegiste eso?' },
      middle: { en: 'What pattern do you notice across your tries?', hi: 'तुम्हारी कोशिशों में तुम्हें क्या पैटर्न दिखता है?', es: '¿Qué patrón notas en tus intentos?' },
      teen:   { en: 'What underlying assumption shaped your choices?', hi: 'किस मान्यता ने तुम्हारे विकल्पों को प्रभावित किया?', es: '¿Qué suposición subyacente moldeó tus elecciones?' },
    },
    explain:     {
      young:  { en: 'Can you tell me in your own words what went wrong?', hi: 'क्या तुम अपने शब्दों में बता सकते हो क्या गलत हुआ?', es: '¿Puedes decirme con tus propias palabras qué salió mal?' },
      middle: { en: 'Why do you think that choice created that result?', hi: 'तुम्हें क्यों लगता है उस चुनाव से वह नतीजा आया?', es: '¿Por qué crees que esa elección creó ese resultado?' },
      teen:   { en: 'Where exactly did your reasoning diverge from the optimal path?', hi: 'तुम्हारा तर्क सबसे अच्छे रास्ते से कहाँ अलग हुआ?', es: '¿En qué punto exacto tu razonamiento se apartó del camino óptimo?' },
    },
    fix_attempt: {
      young:  { en: 'What would you try differently this time?', hi: 'इस बार तुम क्या अलग करोगे?', es: '¿Qué intentarías diferente esta vez?' },
      middle: { en: 'What will you do differently on the next attempt?', hi: 'अगली बार तुम क्या अलग करोगे?', es: '¿Qué harás diferente en el próximo intento?' },
      teen:   { en: 'Revise your approach — what constraint are you now accounting for?', hi: 'अपना दृष्टिकोण बदलो — अब तुम किस शर्त का ध्यान रख रहे हो?', es: 'Revisa tu enfoque — ¿qué restricción estás considerando ahora?' },
    },
    transfer:    {
      young:  { en: 'Where else could you use this thinking?', hi: 'तुम यह सोच और कहाँ इस्तेमाल कर सकते हो?', es: '¿Dónde más podrías usar este pensamiento?' },
      middle: { en: 'Think of a real situation where this same thinking would help.', hi: 'एक असली स्थिति सोचो जहाँ यही सोच काम आएगी।', es: 'Piensa en una situación real donde este mismo pensamiento ayudaría.' },
      teen:   { en: 'Name one domain outside this scenario where this reasoning pattern applies.', hi: 'इस परिदृश्य के बाहर एक क्षेत्र बताओ जहाँ यह तर्क पैटर्न लागू होता है।', es: 'Nombra un dominio fuera de este escenario donde aplica este patrón de razonamiento.' },
    },
    complete:    {
      young:  { en: 'Well done! You thought it through.', hi: 'शाबाश! तुमने सोच-समझकर किया।', es: '¡Muy bien! Lo pensaste con cuidado.' },
      middle: { en: 'Reflection complete — you are thinking like a detective.', hi: 'चिंतन पूरा — तुम जासूस की तरह सोच रहे हो।', es: 'Reflexión completa — estás pensando como un detective.' },
      teen:   { en: 'Reflection complete — you identified the flaw and corrected course.', hi: 'चिंतन पूरा — तुमने दोष पहचाना और रास्ता सुधारा।', es: 'Reflexión completa — identificaste el error y corregiste el rumbo.' },
    },
  };

  return prompts[state][band];
}

