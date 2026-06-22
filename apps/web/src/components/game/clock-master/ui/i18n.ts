/**
 * Clock Master — static UI string map.
 *
 * THUMB RULE (enforced here and in MODULE_BIBLE):
 *   NEVER write `lang === 'hi' ? '...' : '...'` inline in JSX.
 *   ALL static labels live in this file; call tUI(key, lang).
 *   ALL localized content fields use tField(field, lang).
 *
 * Adding a new language? Add a full row to UI_STRINGS — the
 * TypeScript exhaustiveness check will catch any missing keys.
 */

import type { ClockMasterUiLanguage } from '../types/core';

// ── String shape ─────────────────────────────────────────────────────────────
interface ClockMasterUiStrings {
  // ConceptIntroScreen
  discover: string;
  tryIt: string;
  iAmReady: string;
  /** Params: {i} = current index, {n} = total */
  conceptOf: string;

  // ProgressUnlockedScreen
  levelComplete: string;
  unlocked: string;
  youDiscovered: string;
  goHome: string;
  nextConcept: string;

  // ReinforceScreen
  reinforce: string;
  remember: string;
  /** Params: {correct}, {target} */
  reinforceProgress: string;
  correct: string;
  progressBtn: string;
  nextQuestion: string;

  // ── HoraAnalogClock — Thinking OS additions (April 2026) ──────────────────
  /** Clock type label for ages 3-5 (simpler wording) */
  clockTypeLabelSimple: string;
  /** Clock type label for ages 5+ */
  clockTypeLabel: string;
  /** Tap-to-hear TTS button label (ages 8+) */
  ttsHearBtn: string;
  /** Drag instruction — Tiny Explorers (ages 3-5) */
  dragHintTiny: string;
  /** Drag instruction — Early Explorers (ages 5-7) */
  dragHintEarly: string;
  /** Drag instruction — ages 8+ */
  dragHintOlder: string;
  /** Reflection gate overlay — acknowledge notice step */
  reflectionNoticeBtn: string;
  /** Reflection gate overlay — acknowledge explain step */
  reflectionExplainBtn: string;
  /** Reflection gate overlay — retry action */
  reflectionRetryBtn: string;
  supportiveTag: string;
  reflectionTitle: string;
  warmupText: string;
  /** Real-world bridge — title */
  realWorldBridgeTitle: string;
  /** Real-world bridge — body text */
  realWorldBridgeBody: string;
  /** Real-world bridge — dismiss button */
  realWorldBridgeClose: string;
}

/** Exported for consumers that need to cast dynamic key variables. */
export type ClockMasterUiKey = keyof ClockMasterUiStrings;

// ── Translations ─────────────────────────────────────────────────────────────
const UI_STRINGS: Record<ClockMasterUiLanguage, ClockMasterUiStrings> = {
  en: {
    discover:                'Discover 🔍',
    tryIt:                   '🎮 Try it',
    iAmReady:                "I'm Ready! ✨",
    conceptOf:               'Concept {i} of {n}',
    levelComplete:           '🏆 Level Complete!',
    unlocked:                '🌟 Unlocked!',
    youDiscovered:           '💡 You discovered:',
    goHome:                  '🏠 Go Home',
    nextConcept:             'Next Concept →',
    reinforce:               '🔄 Reinforce',
    remember:                '💡 Remember:',
    reinforceProgress:       '{correct} / {target} correct',
    correct:                 '✅ Correct! Great work.',
    progressBtn:             '🏆 Progress!',
    nextQuestion:            'Next Question →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'Clock',
    clockTypeLabel:          'Analog clock',
    ttsHearBtn:              '💬 Hear the time',
    dragHintTiny:            '👆 Touch the hand and move it!',
    dragHintEarly:           '👆 Touch and drag the coloured circles.',
    dragHintOlder:           'Touch and drag the coloured hand circles. The page will stay still while you drag.',
    reflectionNoticeBtn:     'I see it! 👀',
    reflectionExplainBtn:    'Got it! ✓',
    reflectionRetryBtn:      'Try again →',
    supportiveTag:           'Nice try—look at one hand at a time.',
    reflectionTitle:         "Let's think together",
    warmupText:              'Effort matters most. We learn step by step.',
    realWorldBridgeTitle:    '🔍 Detective tip!',
    realWorldBridgeBody:     'You just told time like a detective! Ask your parent what time it is right now and set the clock together.',
    realWorldBridgeClose:    'Got it! 👍',
  },
  hi: {
    discover:                'खोज करो 🔍',
    tryIt:                   '🎮 करके देखो',
    iAmReady:                'मैं तैयार हूँ! ✨',
    conceptOf:               'अवधारणा {i} / {n}',
    levelComplete:           '🏆 लेवल पूरा!',
    unlocked:                '🌟 अनलॉक हो गया!',
    youDiscovered:           '💡 आज सीखा:',
    goHome:                  '🏠 होम पर जाओ',
    nextConcept:             'अगली अवधारणा →',
    reinforce:               '🔄 अभ्यास',
    remember:                '💡 याद रखो:',
    reinforceProgress:       '{correct} / {target} सही',
    correct:                 '✅ सही! बहुत बढ़िया।',
    progressBtn:             '🏆 आगे बढ़ो!',
    nextQuestion:            'अगला सवाल →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'घड़ी',
    clockTypeLabel:          'एनालॉग घड़ी',
    ttsHearBtn:              '💬 समय सुनो',
    dragHintTiny:            '👆 हाथ को छूकर हिलाओ!',
    dragHintEarly:           '👆 रंगीन गोले को खींचो।',
    dragHintOlder:           'रंगीन गोले को खींचो। खींचते समय पेज रुका रहेगा।',
    reflectionNoticeBtn:     'दिख गया! 👀',
    reflectionExplainBtn:    'समझ गया! ✓',
    reflectionRetryBtn:      'फिर कोशिश करो →',
    supportiveTag:           'अच्छी कोशिश—एक-एक सुई को देखो।',
    reflectionTitle:         'चलो साथ में सोचें',
    warmupText:              'मेहनत सबसे ज़रूरी है। हम एक-एक कदम से सीखते हैं।',
    realWorldBridgeTitle:    '🔍 जासूस की तरह!',
    realWorldBridgeBody:     'तुमने जासूस की तरह समय बताया! अभी अपने माँ-पापा से पूछो कितने बजे हैं और साथ में घड़ी सेट करो।',
    realWorldBridgeClose:    'ठीक है! 👍',
  },
  es: {
    discover:                'Descubrir 🔍',
    tryIt:                   '🎮 Inténtalo',
    iAmReady:                '¡Estoy listo! ✨',
    conceptOf:               'Concepto {i} de {n}',
    levelComplete:           '🏆 ¡Nivel completo!',
    unlocked:                '🌟 ¡Desbloqueado!',
    youDiscovered:           '💡 Descubriste:',
    goHome:                  '🏠 Inicio',
    nextConcept:             'Siguiente concepto →',
    reinforce:               '🔄 Reforzar',
    remember:                '💡 Recuerda:',
    reinforceProgress:       '{correct} / {target} correcto',
    correct:                 '✅ ¡Correcto! Buen trabajo.',
    progressBtn:             '🏆 ¡Avanzar!',
    nextQuestion:            'Siguiente pregunta →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'Reloj',
    clockTypeLabel:          'Reloj analógico',
    ttsHearBtn:              '💬 Escuchar la hora',
    dragHintTiny:            '👆 ¡Toca la manecilla y muévela!',
    dragHintEarly:           '👆 Toca y arrastra los círculos de colores.',
    dragHintOlder:           'Toca y arrastra los círculos de colores. La página se quedará quieta mientras arrastras.',
    reflectionNoticeBtn:     '¡Ya lo veo! 👀',
    reflectionExplainBtn:    '¡Entendido! ✓',
    reflectionRetryBtn:      'Intentar otra vez →',
    supportiveTag:           'Buen intento—mira una manecilla a la vez.',
    reflectionTitle:         'Pensemos juntos',
    warmupText:              'El esfuerzo importa más. Aprendemos paso a paso.',
    realWorldBridgeTitle:    '🔍 ¡Consejo de detective!',
    realWorldBridgeBody:     '¡Acabas de decir la hora como un detective! Pregúntale a tu padre/madre qué hora es ahora y pon el reloj juntos.',
    realWorldBridgeClose:    '¡Entendido! 👍',
  },
  fr: {
    discover:                'Découvrir 🔍',
    tryIt:                   '🎮 Essaie',
    iAmReady:                'Je suis prêt ! ✨',
    conceptOf:               'Concept {i} sur {n}',
    levelComplete:           '🏆 Niveau terminé !',
    unlocked:                '🌟 Débloqué !',
    youDiscovered:           '💡 Tu as découvert :',
    goHome:                  '🏠 Accueil',
    nextConcept:             'Concept suivant →',
    reinforce:               '🔄 Renforcer',
    remember:                '💡 Rappelle-toi :',
    reinforceProgress:       '{correct} / {target} correct',
    correct:                 '✅ Correct ! Beau travail.',
    progressBtn:             '🏆 Continuer !',
    nextQuestion:            'Question suivante →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'Horloge',
    clockTypeLabel:          'Horloge analogique',
    ttsHearBtn:              '💬 Écouter l’heure',
    dragHintTiny:            '👆 Touche l’aiguille et déplace-la !',
    dragHintEarly:           '👆 Touche et fais glisser les cercles colorés.',
    dragHintOlder:           'Touche et fais glisser les cercles colorés des aiguilles. La page restera immobile pendant le glissement.',
    reflectionNoticeBtn:     'Je le vois ! 👀',
    reflectionExplainBtn:    'Compris ! ✓',
    reflectionRetryBtn:      'Réessayer →',
    supportiveTag:           'Bel essai — regarde une aiguille à la fois.',
    reflectionTitle:         'Réfléchissons ensemble',
    warmupText:              'L\'effort compte le plus. Nous apprenons pas à pas.',
    realWorldBridgeTitle:    '🔍 Astuce de détective !',
    realWorldBridgeBody:     'Tu viens de lire l’heure comme un détective ! Demande à ton parent quelle heure il est maintenant et réglez l’horloge ensemble.',
    realWorldBridgeClose:    'Compris ! 👍',
  },
  ar: {
    discover:                'اكتشف 🔍',
    tryIt:                   '🎮 جرّبه',
    iAmReady:                'أنا مستعد! ✨',
    conceptOf:               'مفهوم {i} من {n}',
    levelComplete:           '🏆 اكتمل المستوى!',
    unlocked:                '🌟 تم الفتح!',
    youDiscovered:           '💡 اكتشفت:',
    goHome:                  '🏠 الرئيسية',
    nextConcept:             'المفهوم التالي →',
    reinforce:               '🔄 تعزيز',
    remember:                '💡 تذكّر:',
    reinforceProgress:       '{correct} / {target} صحيح',
    correct:                 '✅ صحيح! عمل رائع.',
    progressBtn:             '🏆 تقدّم!',
    nextQuestion:            'السؤال التالي →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'ساعة',
    clockTypeLabel:          'ساعة تناظرية',
    ttsHearBtn:              '💬 اسمع الوقت',
    dragHintTiny:            '👆 المس العقرب وحرّكه!',
    dragHintEarly:           '👆 المس الدوائر الملوّنة واسحبها.',
    dragHintOlder:           'المس دوائر العقارب الملوّنة واسحبها. ستبقى الصفحة ثابتة أثناء السحب.',
    reflectionNoticeBtn:     'رأيته! 👀',
    reflectionExplainBtn:    'فهمت! ✓',
    reflectionRetryBtn:      'حاول مجدداً →',
    supportiveTag:           'محاولة جيدة — انظر إلى عقرب واحد في كل مرة.',
    reflectionTitle:         'لنفكر معًا',
    warmupText:              'المحاولة أهم شيء. نتعلم خطوة خطوة.',
    realWorldBridgeTitle:    '🔍 نصيحة المحقق!',
    realWorldBridgeBody:     'لقد قرأت الوقت مثل محقق! اسأل أحد والديك كم الساعة الآن وضبطا الساعة معاً.',
    realWorldBridgeClose:    'حسناً! 👍',
  },
  de: {
    discover:                'Entdecken 🔍',
    tryIt:                   '🎮 Probier es',
    iAmReady:                'Ich bin bereit! ✨',
    conceptOf:               'Konzept {i} von {n}',
    levelComplete:           '🏆 Level abgeschlossen!',
    unlocked:                '🌟 Freigeschaltet!',
    youDiscovered:           '💡 Du hast entdeckt:',
    goHome:                  '🏠 Startseite',
    nextConcept:             'Nächstes Konzept →',
    reinforce:               '🔄 Verstärken',
    remember:                '💡 Merke dir:',
    reinforceProgress:       '{correct} / {target} richtig',
    correct:                 '✅ Richtig! Gute Arbeit.',
    progressBtn:             '🏆 Weiter!',
    nextQuestion:            'Nächste Frage →',
    // ── HoraAnalogClock — Thinking OS ────────────────────────────────────────
    clockTypeLabelSimple:    'Uhr',
    clockTypeLabel:          'Analoguhr',
    ttsHearBtn:              '💬 Zeit anhören',
    dragHintTiny:            '👆 Zeiger berühren und bewegen!',
    dragHintEarly:           '👆 Die bunten Kreise berühren und ziehen.',
    dragHintOlder:           'Die bunten Zeigerkreise berühren und ziehen. Die Seite bleibt ruhig.',
    reflectionNoticeBtn:     'Ich sehe es! 👀',
    reflectionExplainBtn:    'Verstanden! ✓',
    reflectionRetryBtn:      'Nochmal versuchen →',
    supportiveTag:           'Guter Versuch—schau einen Zeiger nach dem anderen an.',
    reflectionTitle:         'Lass uns zusammen nachdenken',
    warmupText:              'Anstrengung zählt am meisten. Wir lernen Schritt für Schritt.',
    realWorldBridgeTitle:    '🔍 Detektiv-Tipp!',
    realWorldBridgeBody:     'Du hast die Zeit wie ein Detektiv gelesen! Frage deine Eltern, wie spät es jetzt ist, und stellt die Uhr zusammen.',
    realWorldBridgeClose:    'Alles klar! 👍',
  },
};

export const clockMasterUiStrings = UI_STRINGS;

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Translate a static UI label.
 * Supports `{placeholder}` substitution.
 *
 * @example
 *   tUI('conceptOf', lang, { i: 2, n: 5 })  // "Concept 2 of 5"
 */
export function tUI(
  key: keyof ClockMasterUiStrings,
  lang: ClockMasterUiLanguage,
  params?: Record<string, string | number>,
): string {
  let str = UI_STRINGS[lang]?.[key] ?? UI_STRINGS.en[key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.split(`{${k}}`).join(String(v));
    }
  }
  return str;
}

/**
 * Translate a localized content field from question/concept data.
 * Falls back to English for languages absent from the field.
 *
 * Replaces the pattern: `lang === 'hi' ? field.hi ?? field.en : field.en`
 *
 * @example
 *   tField(card.title, lang)
 */
export function tField(
  field: Partial<Record<ClockMasterUiLanguage, string>> & { en: string },
  lang: ClockMasterUiLanguage,
): string {
  return field[lang] ?? field.en;
}

