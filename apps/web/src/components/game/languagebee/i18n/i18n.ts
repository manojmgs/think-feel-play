// @languagebee-mode
/**
 * LanguageBee — Module i18n (MODULE_BIBLE §13.4)
 *
 * Provides `tUI(key, lang)` for all static labels in the LanguageBee UI.
 * Components MUST use tUI() instead of hardcoded English strings.
 *
 * ⚠️ NEVER write:   lang === 'hi' ? '...' : '...'
 * ✅ ALWAYS write:  tUI('key', lang)
 *
 * ─────────────────────────────────────────────────────────
 * HOW TO ADD A NEW UI STRING:
 * 1. Add a key to the `LanguageBeeUIKey` union type
 * 2. Add translations (en + hi + es REQUIRED) to LANGUAGE_BEE_UI_STRINGS
 * 3. Call tUI('yourKey', lang) in the component
 * ─────────────────────────────────────────────────────────
 *
 * Note: `tField()` from @pequemente/shared is used for DATA strings (word definitions).
 * `tUI()` from this file is used for STATIC LABELS (buttons, titles, prompts).
 */

import type { SupportedLocale } from '@pequemente/shared/types/localizedString';
import { resolveLanguageBeeUiLanguage } from './sessionLanguage';

// ── Key union type ────────────────────────────────────────────────────────────

export type LanguageBeeUIKey =
  // App chrome
  | 'appTitle'
  | 'greeting'
  | 'backToMenu'
  | 'exit'
  // Games section
  | 'chooseGame'
  | 'playNow'
  | 'comingSoon'
  | 'locked'
  | 'learnAnotherLanguage'
  | 'addLanguageHint'
  // Progress labels
  | 'yourProgress'
  | 'words'
  | 'sessions'
  | 'dayStreak'
  | 'overallProgress'
  | 'wordsLearned'
  | 'wordsToLevelUp'
  | 'learningProgressTitle'
  | 'currentLearningLevel'
  | 'nextLearningStep'
  | 'availableLearningLevels'
  | 'highestLearningLevel'
  | 'continueLearning'
  | 'homeNextLevelTitle'
  | 'homeNextLevelReady'
  | 'homeNextLevelHighestLevel'
  | 'homeNextLevelChampion'
  | 'homeNextLevelKeepGoing'
  | 'homeNextLevelAgeGated'
  | 'homeNextLevelSoClose'
  | 'homeNextLevelAccuracyGate'
  | 'homeNextLevelCta'
  | 'homeNextLevelCtaKeep'
  | 'yourLevels'
  | 'whenReady'
  | 'practiceFocus'
  | 'adaptivePractice'
  | 'wordsToRevisit'
  | 'revisitWordsHint'
  // Placement check
  | 'placementTitle'
  | 'placementBody'
  | 'placementPrompt'
  | 'placementKnowIt'
  | 'placementShowMe'
  | 'placementSkip'
  // Language selector
  | 'pickLanguage'
  | 'switchLanguage'
  | 'pickSupportLanguage'
  | 'pickLanguageSubtitle'
  | 'switchLanguageSubtitle'
  | 'pickSupportLanguageSubtitle'
  | 'startLearning'
  | 'switchAction'
  | 'saveLanguageDefault'
  | 'cancelAction'
  | 'yourLanguage'
  | 'startFromA1'
  | 'upToForYourAge'
  // Support language switcher
  | 'switchSupportLanguage'
  | 'knownLangTag'
  | 'practiceLangTag'
  // Level-up celebration
  | 'levelUp'
  | 'levelUpBody'
  | 'keepGoing'
  // Game-specific prompts
  | 'whatWordMeans'
  | 'pickTheWord'
  | 'wordClues'
  | 'wordCluePrompt'
  | 'whatDoesThisMean'
  | 'howDoYouSay'
  | 'fillTheBlank'
  | 'pickWordFits'
  | 'readSentenceCarefully'
  | 'wordOf'
  | 'percentComplete'
  // Feedback (age-banded — qr = qualityRank)
  | 'feedbackQR0_3to5'
  | 'feedbackQR0_5to7'
  | 'feedbackQR0_8plus'
  | 'feedbackQR3_3to5'
  | 'feedbackQR3_5to7'
  | 'feedbackQR3_8plus'
  | 'encourageThinking'
  | 'encourageAfterFeedback'
  | 'continueNext'
  // Progress display
  | 'correct'
  | 'tried'
  | 'loading'
  | 'hearAgain'
  | 'nextBandLocked'
  | 'toUnlockGet80'
  // Session complete
  | 'sessionComplete'
  | 'wordspracticed'
  | 'sessionEncouragement'
  | 'playAgain'
  | 'timeSpent'
  // Phase 1 — Today-with-Bee home: regions
  | 'regionVocabularyValley'
  | 'regionGrammarGrove'
  | 'regionChallengePeak'
  | 'regionExpressionHeights'
  // Phase 1 — worlds (fantasy names)
  | 'worldWordGarden'
  | 'worldSoundHunter'
  | 'worldFeelingForest'
  | 'worldMemoryMatch'
  | 'worldFillTheBlank'
  | 'worldSentenceBuilder'
  | 'worldWordChallenge'
  | 'worldSpeedRound'
  | 'worldRewriteTone'
  | 'worldArgueDebate'
  | 'worldBeeCafe'
  | 'beeCafeReplyPrompt'
  | 'beeCafeTryAgain'
  | 'beeCafeLangComingSoon'
  // Phase 1 — daily mission reasons (Bee's "why")
  | 'missionBeeWater'
  | 'missionBeeGarden'
  | 'missionBeeFriends'
  | 'missionBeeJourney'
  // Phase 1 — home chrome
  | 'homeTodayWithBee'
  | 'homeStartMission'
  | 'homeFreePlayTitle'
  | 'homeFreePlaySubtitle'
  | 'homeMoreComing'
  | 'homeComingSoonTag'
  | 'homeUnlocksAtLevel'
  | 'homeGardenTitle'
  | 'homeFlowersGrownLabel'
  | 'homePlantsToTendLabel'
  | 'homeEmptyGarden'
  | 'homeWelcomeFresh'
  | 'homeWelcomeReturning'
  | 'homeWelcomeBack'
  | 'gardenTendTitle'
  | 'gardenTendHint'
  | 'gardenTendCta'
  | 'gardenSkipCta'
  | 'gardenDoneCta'
  | 'gardenAllTended'
  | 'gardenPlantBloomed'
  | 'gardenPlantHint'
  | 'gardenPlantGrowing'
  // Mistake Map Lite — the "Grow" home tab (PRD §9.3)
  | 'homeTabToday'
  | 'homeTabGrow'
  | 'mmTitle'
  | 'mmSubtitle'
  | 'mmEmptyTitle'
  | 'mmEmptyBody'
  | 'mmCatWords'
  | 'mmCatGrammar'
  | 'mmCatSounds'
  | 'mmCatSentences'
  | 'mmCount'
  | 'mmQueueTitle'
  | 'mmPractice'
  | 'mmOneMoreToGo'
  | 'learnTitle'
  | 'learnBuilding'
  | 'learnEmpty'
  | 'learnReviewsLabel'
  | 'learnNewLabel'
  | 'learnReason_review'
  | 'learnReason_new'
  | 'learnStartCta'
  | 'learnDoneTitle'
  | 'learnDoneBody'
  | 'learnAgainCta'
  // On-device speech-to-text (D12)
  | 'speechNotOnDevice'
  | 'speechPreparing'
  | 'speechRetryUnclear'
  // Task instruction templates (C3) — translated once for every support language
  | 'instr_listenAndChoose'
  | 'instr_readAndChoose'
  | 'instr_sayIt'
  | 'instr_answerOutLoud'
  | 'instr_writeIt'
  | 'instr_chatReply'
  | 'instr_explainInYourLanguage'
  | 'instr_sayItSimply'
  ;

// ── Translations ──────────────────────────────────────────────────────────────

type UIStringMap = Record<LanguageBeeUIKey, Record<SupportedLocale, string>>;

const LANGUAGE_BEE_UI_STRINGS: UIStringMap = {
  appTitle: {
    en: 'LanguageBee', hi: 'लैंग्वेजबी', es: 'LanguageBee', fr: 'LanguageBee', ar: 'لانغويج بي', de: 'LanguageBee',
  },
  greeting: {
    en: 'Ready to learn new words?', hi: 'क्या आप नए शब्द सीखने के लिए तैयार हैं?', es: '¿Listo para aprender palabras nuevas?', fr: 'Prêt à apprendre de nouveaux mots ?', ar: 'هل أنت مستعد لتعلم كلمات جديدة؟', de: 'Bereit, neue Wörter zu lernen?',
  },
  backToMenu: {
    en: 'Back to Main Menu', hi: 'मुख्य मेनू पर वापस जाएं', es: 'Volver al menú principal', fr: 'Retour au menu principal', ar: 'العودة إلى القائمة الرئيسية', de: 'Zurück zum Hauptmenü',
  },
  exit: {
    en: 'Exit', hi: 'बाहर निकलें', es: 'Salir', fr: 'Quitter', ar: 'خروج', de: 'Beenden',
  },
  chooseGame: {
    en: 'Choose a Game', hi: 'एक खेल चुनें', es: 'Elige un juego', fr: 'Choisir un jeu', ar: 'اختر لعبة', de: 'Wähle ein Spiel',
  },
  playNow: {
    en: 'Play Now!', hi: 'अभी खेलें!', es: '¡Jugar ahora!', fr: 'Jouer maintenant !', ar: 'العب الآن!', de: 'Jetzt spielen!',
  },
  comingSoon: {
    en: 'Coming Soon', hi: 'जल्द आ रहा है', es: 'Próximamente', fr: 'Bientôt disponible', ar: 'قريباً', de: 'Bald verfügbar',
  },
  locked: {
    en: 'Locked', hi: 'बंद है', es: 'Bloqueado', fr: 'Verrouillé', ar: 'مقفل', de: 'Gesperrt',
  },
  whenReady: {
    en: 'When you’re ready', hi: 'जब आप तैयार हों', es: 'Cuando estés listo', fr: 'Quand tu seras prêt', ar: 'عندما تكون مستعدًا', de: 'Wenn du bereit bist',
  },
  placementTitle: {
    en: 'Let’s find your starting point', hi: 'आइए आपका शुरुआती स्तर ढूँढें', es: 'Encontremos tu punto de partida', fr: 'Trouvons ton point de départ', ar: 'لنجد نقطة انطلاقك', de: 'Finden wir deinen Startpunkt',
  },
  placementBody: {
    en: 'Tap the words you already know. No pressure — this just helps us begin in the right place.', hi: 'जो शब्द आप पहले से जानते हैं उन्हें चुनें। कोई दबाव नहीं — यह बस सही जगह से शुरू करने में मदद करता है।', es: 'Toca las palabras que ya conoces. Sin presión: esto solo nos ayuda a empezar en el lugar correcto.', fr: 'Touche les mots que tu connais déjà. Pas de pression — ça nous aide juste à bien commencer.', ar: 'اضغط على الكلمات التي تعرفها بالفعل. لا ضغط — هذا يساعدنا فقط على البدء من المكان المناسب.', de: 'Tippe auf die Wörter, die du schon kennst. Kein Druck — das hilft uns nur, am richtigen Punkt zu starten.',
  },
  placementPrompt: {
    en: 'Do you know this word?', hi: 'क्या आप यह शब्द जानते हैं?', es: '¿Conoces esta palabra?', fr: 'Connais-tu ce mot ?', ar: 'هل تعرف هذه الكلمة؟', de: 'Kennst du dieses Wort?',
  },
  placementKnowIt: {
    en: 'I know it', hi: 'मैं जानता हूँ', es: 'La conozco', fr: 'Je le connais', ar: 'أعرفها', de: 'Kenne ich',
  },
  placementShowMe: {
    en: 'New to me', hi: 'मेरे लिए नया', es: 'Es nueva', fr: 'Nouveau pour moi', ar: 'جديدة عليّ', de: 'Neu für mich',
  },
  placementSkip: {
    en: 'Start from the beginning', hi: 'शुरुआत से शुरू करें', es: 'Empezar desde el principio', fr: 'Commencer depuis le début', ar: 'ابدأ من البداية', de: 'Von vorne beginnen',
  },
  learnAnotherLanguage: {
    en: 'Learn another language?', hi: 'एक और भाषा सीखें?', es: '¿Aprender otro idioma?', fr: 'Apprendre une autre langue ?', ar: 'هل تريد تعلم لغة أخرى؟', de: 'Eine weitere Sprache lernen?',
  },
  addLanguageHint: {
    en: 'Add Spanish, French or Hindi →', hi: 'स्पेनिश, फ्रेंच या हिंदी जोड़ें →', es: 'Agregar español, francés o hindi →', fr: 'Ajouter l\'espagnol, le français ou le hindi →', ar: 'أضف الإسبانية أو الفرنسية أو الهندية →', de: 'Spanisch, Französisch oder Hindi hinzufügen →',
  },
  yourProgress: {
    en: 'Your Progress', hi: 'आपकी प्रगति', es: 'Tu progreso', fr: 'Ta progression', ar: 'تقدمك', de: 'Dein Fortschritt',
  },
  words: {
    en: 'Words', hi: 'शब्द', es: 'Palabras', fr: 'Mots', ar: 'كلمات', de: 'Wörter',
  },
  sessions: {
    en: 'Sessions', hi: 'सत्र', es: 'Sesiones', fr: 'Séances', ar: 'جلسات', de: 'Sitzungen',
  },
  dayStreak: {
    en: 'Day Streak 🔥', hi: 'लगातार दिन 🔥', es: 'Racha de días 🔥', fr: 'Jours consécutifs 🔥', ar: 'سلسلة الأيام 🔥', de: 'Tage-Streak 🔥',
  },
  overallProgress: {
    en: 'Overall Progress', hi: 'कुल प्रगति', es: 'Progreso general', fr: 'Progression générale', ar: 'التقدم الكلي', de: 'Gesamtfortschritt',
  },
  wordsLearned: {
    en: 'Words learned', hi: 'सीखे गए शब्द', es: 'Palabras aprendidas', fr: 'Mots appris', ar: 'الكلمات المتعلمة', de: 'Gelernte Wörter',
  },
  learningProgressTitle: {
    en: 'Learning levels', hi: 'सीखने के स्तर', es: 'Niveles de aprendizaje', fr: 'Niveaux d’apprentissage', ar: 'مستويات التعلم', de: 'Lernstufen',
  },
  currentLearningLevel: {
    en: 'Current learning level', hi: 'वर्तमान सीखने का स्तर', es: 'Nivel de aprendizaje actual', fr: 'Niveau d’apprentissage actuel', ar: 'مستوى التعلم الحالي', de: 'Aktuelle Lernstufe',
  },
  nextLearningStep: {
    en: 'Next learning step', hi: 'अगला सीखने का कदम', es: 'Siguiente paso de aprendizaje', fr: 'Prochaine étape d’apprentissage', ar: 'خطوة التعلم التالية', de: 'Nächster Lernschritt',
  },
  availableLearningLevels: {
    en: 'Available learning levels', hi: 'उपलब्ध सीखने के स्तर', es: 'Niveles de aprendizaje disponibles', fr: 'Niveaux d’apprentissage disponibles', ar: 'مستويات التعلم المتاحة', de: 'Verfügbare Lernstufen',
  },
  highestLearningLevel: {
    en: 'This is the highest learning level available for this language.', hi: 'यह इस भाषा के लिए उपलब्ध सबसे ऊँचा सीखने का स्तर है।', es: 'Este es el nivel de aprendizaje más alto disponible para este idioma.', fr: 'C’est le niveau d’apprentissage le plus élevé disponible pour cette langue.', ar: 'هذا هو أعلى مستوى تعلم متاح لهذه اللغة.', de: 'Dies ist die höchste verfügbare Lernstufe für diese Sprache.',
  },
  continueLearning: {
    en: 'Continue learning', hi: 'सीखना जारी रखें', es: 'Seguir aprendiendo', fr: 'Continuer à apprendre', ar: 'واصل التعلم', de: 'Weiterlernen',
  },
  wordsToLevelUp: {
    en: 'words to level up', hi: 'अगले स्तर तक शब्द', es: 'palabras para subir de nivel', fr: 'mots pour passer au niveau', ar: 'كلمات للوصول للمستوى التالي', de: 'Wörter zum Aufsteigen',
  },
  homeNextLevelTitle: {
    en: 'Your level journey 🚀', hi: 'तुम्हारी स्तर यात्रा 🚀', es: 'Tu viaje de niveles 🚀', fr: 'Ton voyage de niveaux 🚀', ar: 'رحلتك بين المستويات 🚀', de: 'Deine Level-Reise 🚀',
  },
  homeNextLevelReady: {
    en: 'You’re ready — take on the next level! 🚀', hi: 'तुम तैयार हो — अगला स्तर अपनाओ! 🚀', es: '¡Estás listo, ve a por el siguiente nivel! 🚀', fr: 'Tu es prêt — passe au niveau suivant ! 🚀', ar: 'أنت جاهز — انطلق إلى المستوى التالي! 🚀', de: 'Du bist bereit — auf zum nächsten Level! 🚀',
  },
  homeNextLevelHighestLevel: {
    en: 'You’re learning at the highest CEFR level.', hi: 'तुम CEFR के सबसे ऊँचे स्तर पर सीख रहे हो।', es: 'Estás aprendiendo en el nivel más alto del MCER.', fr: 'Tu apprends au niveau CECR le plus élevé.', ar: 'أنت تتعلم في أعلى مستوى من الإطار الأوروبي.', de: 'Du lernst auf der höchsten GER-Stufe.',
  },
  homeNextLevelChampion: {
    en: 'You’re learning at the highest CEFR level.', hi: 'तुम CEFR के सबसे ऊँचे स्तर पर सीख रहे हो।', es: 'Estás aprendiendo en el nivel más alto del MCER.', fr: 'Tu apprends au niveau CECR le plus élevé.', ar: 'أنت تتعلم في أعلى مستوى من الإطار الأوروبي.', de: 'Du lernst auf der höchsten GER-Stufe.',
  },
  homeNextLevelKeepGoing: {
    en: 'Keep growing — your next level is close! 🌱', hi: 'बढ़ते रहो — अगला स्तर पास है! 🌱', es: 'Sigue creciendo, ¡tu próximo nivel está cerca! 🌱', fr: 'Continue de grandir — ton prochain niveau est proche ! 🌱', ar: 'واصل النمو — مستواك التالي قريب! 🌱', de: 'Wachse weiter — dein nächstes Level ist nah! 🌱',
  },
  homeNextLevelAgeGated: {
    en: 'Your next learning level depends on your progress.', hi: 'तुम्हारा अगला सीखने का स्तर तुम्हारी प्रगति पर निर्भर करता है।', es: 'Tu próximo nivel de aprendizaje depende de tu progreso.', fr: 'Ton prochain niveau d’apprentissage dépend de ta progression.', ar: 'يعتمد مستوى التعلم التالي على تقدمك.', de: 'Deine nächste Lernstufe hängt von deinem Lernfortschritt ab.',
  },
  homeNextLevelSoClose: {
    en: 'So close — finish strong! 🔥', hi: 'बहुत पास — ज़ोरदार अंत करो! 🔥', es: '¡Casi lo tienes, termina fuerte! 🔥', fr: 'Si proche — termine en force ! 🔥', ar: 'قريب جدًا — أنهِ بقوة! 🔥', de: 'Fast geschafft — stark zu Ende! 🔥',
  },
  homeNextLevelAccuracyGate: {
    en: 'Great words! A few more confident plays unlocks it. 💪', hi: 'बढ़िया शब्द! कुछ और आत्मविश्वासी खेल इसे खोल देंगे। 💪', es: '¡Buenas palabras! Unas jugadas más con confianza lo desbloquean. 💪', fr: 'Super mots ! Encore quelques parties sûres et c’est débloqué. 💪', ar: 'كلمات رائعة! بضع جولات واثقة أخرى تفتحه. 💪', de: 'Tolle Wörter! Ein paar sichere Runden mehr schalten es frei. 💪',
  },
  homeNextLevelCta: {
    en: 'Take the challenge 🚀', hi: 'चुनौती स्वीकारो 🚀', es: 'Acepta el reto 🚀', fr: 'Relève le défi 🚀', ar: 'اقبل التحدي 🚀', de: 'Nimm die Herausforderung an 🚀',
  },
  homeNextLevelCtaKeep: {
    en: 'Keep playing', hi: 'खेलते रहो', es: 'Seguir jugando', fr: 'Continuer à jouer', ar: 'واصل اللعب', de: 'Weiterspielen',
  },
  yourLevels: {
    en: 'Your levels:', hi: 'आपके स्तर:', es: 'Tus niveles:', fr: 'Tes niveaux :', ar: 'مستوياتك:', de: 'Deine Level:',
  },
  practiceFocus: {
    en: 'Practice focus', hi: 'अभ्यास का स्तर', es: 'Enfoque de práctica', fr: 'Focus de pratique', ar: 'تركيز التدريب', de: 'Übungsfokus',
  },
  adaptivePractice: {
    en: 'Adaptive', hi: 'अनुकूल', es: 'Adaptativo', fr: 'Adaptatif', ar: 'تكيّفي', de: 'Adaptiv',
  },
  wordsToRevisit: {
    en: 'Words to revisit', hi: 'फिर से अभ्यास वाले शब्द', es: 'Palabras para repasar', fr: 'Mots à revoir', ar: 'كلمات للمراجعة', de: 'Wörter zum Wiederholen',
  },
  revisitWordsHint: {
    en: 'Try these again next time to make them feel easier.', hi: 'अगली बार इन्हें फिर से आज़माएँ ताकि ये आसान लगें।', es: 'Practícalas de nuevo en tu próxima sesión; cada vez te resultarán más fáciles.', fr: 'Réessaie-les la prochaine fois pour les rendre plus faciles.', ar: 'جرّبها مرة أخرى في المرة القادمة لتصبح أسهل.', de: 'Probiere sie beim nächsten Mal wieder, damit sie leichter werden.',
  },
  pickLanguage: {
    en: '🌍 Pick a language to learn', hi: '🌍 सीखने के लिए एक भाषा चुनें', es: '🌍 Elige un idioma para aprender', fr: '🌍 Choisir une langue à apprendre', ar: '🌍 اختر لغة للتعلم', de: '🌍 Wähle eine Sprache zum Lernen',
  },
  switchLanguage: {
    en: '🌍 Switch language', hi: '🌍 भाषा बदलें', es: '🌍 Cambiar idioma', fr: '🌍 Changer de langue', ar: '🌍 تغيير اللغة', de: '🌍 Sprache wechseln',
  },
  pickSupportLanguage: {
    en: '🌍 Help language', hi: '🌍 मदद की भाषा', es: '🌍 Idioma de ayuda', fr: "🌍 Langue d'aide", ar: '🌍 لغة المساعدة', de: '🌍 Hilfssprache',
  },
  pickLanguageSubtitle: {
    en: 'You can learn multiple languages — pick your first one!', hi: 'आप कई भाषाएं सीख सकते हैं — पहली भाषा चुनें!', es: '¡Puedes aprender varios idiomas — elige el primero!', fr: 'Tu peux apprendre plusieurs langues — choisis la première !', ar: 'يمكنك تعلم لغات متعددة — اختر اللغة الأولى!', de: 'Du kannst mehrere Sprachen lernen — wähle deine erste!',
  },
  switchLanguageSubtitle: {
    en: 'All your progress is saved per language', hi: 'आपकी सारी प्रगति प्रत्येक भाषा के लिए सहेजी जाती है', es: 'Todo tu progreso se guarda por idioma', fr: 'Toute ta progression est sauvegardée par langue', ar: 'يتم حفظ كل تقدمك لكل لغة', de: 'Dein Fortschritt wird pro Sprache gespeichert',
  },
  pickSupportLanguageSubtitle: {
    en: 'Use this language for prompts and gentle help', hi: 'संकेतों और मदद के लिए इस भाषा का उपयोग करें', es: 'Usa este idioma para indicaciones y ayuda amable', fr: 'Utilise cette langue pour les consignes et l’aide douce', ar: 'استخدم هذه اللغة للتعليمات والمساعدة اللطيفة', de: 'Nutze diese Sprache für Hinweise und sanfte Hilfe',
  },
  startLearning: {
    en: 'Start learning', hi: 'सीखना शुरू करें', es: 'Empezar a aprender', fr: 'Commencer à apprendre', ar: 'ابدأ التعلم', de: 'Mit dem Lernen beginnen',
  },
  switchAction: {
    en: 'Switch', hi: 'बदलें', es: 'Cambiar', fr: 'Changer', ar: 'تبديل', de: 'Wechseln',
  },
  saveLanguageDefault: {
    en: 'Save', hi: 'सहेजें', es: 'Guardar', fr: 'Enregistrer', ar: 'حفظ', de: 'Speichern',
  },
  cancelAction: {
    en: 'Cancel', hi: 'रद्द करें', es: 'Cancelar', fr: 'Annuler', ar: 'إلغاء', de: 'Abbrechen',
  },
  yourLanguage: {
    en: 'Your language', hi: 'आपकी भाषा', es: 'Tu idioma', fr: 'Ta langue', ar: 'لغتك', de: 'Deine Sprache',
  },
  startFromA1: {
    en: 'Start learning from A1 ✨', hi: 'A1 से सीखना शुरू करें ✨', es: 'Empieza a aprender desde A1 ✨', fr: 'Commence à apprendre depuis A1 ✨', ar: 'ابدأ التعلم من A1 ✨', de: 'Mit A1 anfangen zu lernen ✨',
  },
  upToForYourAge: {
    en: 'Up to', hi: 'तक', es: 'Hasta', fr: "Jusqu'à", ar: 'حتى', de: 'Bis zu',
  },
  switchSupportLanguage: {
    en: 'Change help language', hi: 'मदद की भाषा बदलें', es: 'Cambiar idioma de ayuda', fr: "Changer la langue d'aide", ar: 'تغيير لغة المساعدة', de: 'Hilfssprache wechseln',
  },
  knownLangTag: {
    en: 'I know', hi: 'मेरी भाषा', es: 'Yo sé', fr: 'Je sais', ar: 'أعرف', de: 'Ich kann',
  },
  practiceLangTag: {
    en: 'Learning', hi: 'सीख रहे', es: 'Aprendo', fr: "J'apprends", ar: 'أتعلّم', de: 'Lerne',
  },
  levelUp: {
    en: 'Level up!', hi: 'स्तर ऊपर!', es: '¡Subiste de nivel!', fr: 'Niveau suivant !', ar: 'ترقية المستوى!', de: 'Level Up!',
  },
  levelUpBody: {
    en: 'You reached', hi: 'आपने पहुंचा', es: 'Llegaste a', fr: 'Tu as atteint', ar: 'لقد وصلت إلى', de: 'Du hast erreicht',
  },
  keepGoing: {
    en: 'Keep going! 🚀', hi: 'जारी रखें! 🚀', es: '¡Sigue adelante! 🚀', fr: 'Continue ! 🚀', ar: 'استمر! 🚀', de: 'Weiter so! 🚀',
  },
  whatWordMeans: {
    en: 'What word means:', hi: 'किस शब्द का अर्थ है:', es: '¿Qué palabra significa:', fr: 'Quel mot signifie :', ar: 'ما الكلمة التي تعني:', de: 'Welches Wort bedeutet:',
  },
  pickTheWord: {
    en: 'Pick the word:', hi: 'शब्द चुनें:', es: 'Elige la palabra:', fr: 'Choisis le mot :', ar: 'اختر الكلمة:', de: 'Wähle das Wort:',
  },
  wordClues: {
    en: 'Word Clues', hi: 'शब्द संकेत', es: 'Pistas de palabras', fr: 'Indices de mots', ar: 'دلائل الكلمات', de: 'Worthinweise',
  },
  wordCluePrompt: {
    en: 'Which word matches this clue?', hi: 'कौन सा शब्द इस संकेत से मेल खाता है?', es: '¿Qué palabra coincide con esta pista?', fr: 'Quel mot correspond à cet indice ?', ar: 'أي كلمة تطابق هذا الدليل؟', de: 'Welches Wort passt zu diesem Hinweis?',
  },
  whatDoesThisMean: {
    en: 'What does this mean?', hi: 'इसका क्या अर्थ है?', es: '¿Qué significa esto?', fr: "Qu'est-ce que ça veut dire ?", ar: 'ماذا يعني هذا؟', de: 'Was bedeutet das?',
  },
  howDoYouSay: {
    en: 'How do you say', hi: 'आप कैसे कहते हैं', es: '¿Cómo se dice', fr: 'Comment dit-on', ar: 'كيف تقول', de: 'Wie sagt man',
  },
  fillTheBlank: {
    en: 'Fill the Blank', hi: 'खाली जगह भरो', es: 'Completa la frase', fr: 'Complète la phrase', ar: 'املأ الفراغ', de: 'Lücke füllen',
  },
  pickWordFits: {
    en: 'Pick the word that fits best:', hi: 'वह शब्द चुनो जो सबसे अच्छा बैठे:', es: 'Elige la palabra que mejor encaja:', fr: 'Choisis le mot qui convient le mieux :', ar: 'اختر الكلمة الأنسب:', de: 'Wähle das passende Wort:',
  },
  readSentenceCarefully: {
    en: 'Read the sentence carefully! 📖', hi: 'वाक्य ध्यान से पढ़ो! 📖', es: '¡Lee la frase con atención! 📖', fr: 'Lis bien la phrase ! 📖', ar: 'اقرأ الجملة بعناية! 📖', de: 'Lies den Satz aufmerksam! 📖',
  },
  wordOf: {
    en: 'Word', hi: 'शब्द', es: 'Palabra', fr: 'Mot', ar: 'كلمة', de: 'Wort',
  },
  percentComplete: {
    en: '% Complete', hi: '% पूर्ण', es: '% Completo', fr: '% Terminé', ar: '% مكتمل', de: '% Abgeschlossen',
  },
  feedbackQR0_3to5: {
    en: 'You got it! 🌟', hi: 'शाबाश! 🌟', es: '¡Lo lograste! 🌟', fr: 'Tu as trouvé ! 🌟', ar: 'أحسنت! 🌟', de: 'Super gemacht! 🌟',
  },
  feedbackQR0_5to7: {
    en: 'Great thinking! 🌟', hi: 'बहुत अच्छा सोचा! 🌟', es: '¡Qué bien pensado! 🌟', fr: 'Bien pensé ! 🌟', ar: 'تفكير رائع! 🌟', de: 'Toll gedacht! 🌟',
  },
  feedbackQR0_8plus: {
    en: 'You matched the word to its meaning! 🎯', hi: 'आपने शब्द का अर्थ सही पहचाना! 🎯', es: '¡Emparejaste la palabra con su significado! 🎯', fr: 'Tu as associé le mot à son sens ! 🎯', ar: 'ربطت الكلمة بمعناها! 🎯', de: 'Du hast das Wort mit seiner Bedeutung verbunden! 🎯',
  },
  feedbackQR3_3to5: {
    en: 'Good try! 💪', hi: 'अच्छी कोशिश! 💪', es: '¡Buen intento! 💪', fr: 'Bonne tentative ! 💪', ar: 'محاولة جيدة! 💪', de: 'Guter Versuch! 💪',
  },
  feedbackQR3_5to7: {
    en: 'Keep exploring! 💪', hi: 'खोजते रहो! 💪', es: '¡Sigue explorando! 💪', fr: 'Continue à explorer ! 💪', ar: 'استمر في الاستكشاف! 💪', de: 'Weiter erkunden! 💪',
  },
  feedbackQR3_8plus: {
    en: 'Good try! This one needs more practice 💪', hi: 'अच्छी कोशिश! इसे और अभ्यास चाहिए 💪', es: '¡Buen intento! Este necesita más práctica 💪', fr: 'Bonne tentative ! Celui-ci a besoin de plus de pratique 💪', ar: 'محاولة جيدة! هذا يحتاج مزيداً من التدريب 💪', de: 'Guter Versuch! Dieses braucht mehr Übung 💪',
  },
  encourageThinking: {
    en: 'Take your time and think! 💭', hi: 'समय लो और सोचो! 💭', es: '¡Tómate tu tiempo y piensa! 💭', fr: 'Prends ton temps et réfléchis ! 💭', ar: 'خذ وقتك وفكر! 💭', de: 'Nimm dir Zeit und denke nach! 💭',
  },
  encourageAfterFeedback: {
    en: 'Great job trying! 🌟', hi: 'कोशिश करने के लिए शाबाश! 🌟', es: '¡Excelente esfuerzo! 🌟', fr: "Bravo d'avoir essayé ! 🌟", ar: 'أحسنت على المحاولة! 🌟', de: 'Toll, dass du es versucht hast! 🌟',
  },
  continueNext: {
    en: 'Next →', hi: 'आगे →', es: 'Siguiente →', fr: 'Suivant →', ar: 'التالي →', de: 'Weiter →',
  },
  correct: {
    en: 'Correct', hi: 'सही', es: 'Correcto', fr: 'Correct', ar: 'صحيح', de: 'Richtig',
  },
  tried: {
    en: 'Tried', hi: 'कोशिश की', es: 'Intentado', fr: 'Essayé', ar: 'محاولة', de: 'Versucht',
  },
  loading: {
    en: 'Loading words...', hi: 'शब्द लोड हो रहे हैं...', es: 'Cargando palabras...', fr: 'Chargement des mots...', ar: 'جارٍ تحميل الكلمات...', de: 'Wörter werden geladen...',
  },
  hearAgain: {
    en: 'Hear again', hi: 'फिर से सुनो', es: 'Escuchar otra vez', fr: 'Écouter à nouveau', ar: 'استمع مرة أخرى', de: 'Nochmal hören',
  },
  nextBandLocked: {
    en: 'Next Level (Locked)', hi: 'अगला स्तर (बंद)', es: 'Siguiente nivel (bloqueado)', fr: 'Niveau suivant (Verrouillé)', ar: 'المستوى التالي (مقفل)', de: 'Nächstes Level (gesperrt)',
  },
  toUnlockGet80: {
    en: '🎯 To unlock the next level, get 80% in:', hi: '🎯 अगला स्तर खोलने के लिए, इनमें 80% पाएं:', es: '🎯 Para desbloquear el siguiente nivel, obtén 80% en:', fr: '🎯 Pour débloquer le niveau suivant, obtiens 80% en :', ar: '🎯 لفتح المستوى التالي، احصل على 80% في:', de: '🎯 Um das nächste Level freizuschalten, erreiche 80% in:',
  },
  sessionComplete: {
    en: 'Session complete', hi: 'सत्र पूरा हुआ', es: 'Sesión terminada', fr: 'Séance terminée', ar: 'اكتملت الجلسة', de: 'Einheit abgeschlossen',
  },
  wordspracticed: {
    en: 'words practiced', hi: 'शब्दों का अभ्यास किया', es: 'palabras practicadas', fr: 'mots pratiqués', ar: 'كلمات تدرّبت عليها', de: 'Wörter geübt',
  },
  sessionEncouragement: {
    en: 'You explored new words and gave them a try. What did you notice?',
    hi: 'तुमने नए शब्दों को खोजा और उन्हें आज़माया। तुमने क्या देखा?',
    es: 'Exploraste palabras nuevas y te animaste a probarlas. ¿Qué notaste?',
    fr: 'Tu as exploré de nouveaux mots et tu as essayé. Qu’as-tu remarqué ?',
    ar: 'استكشفت كلمات جديدة وجربتها. ماذا لاحظت؟',
    de: 'Du hast neue Wörter entdeckt und ausprobiert. Was ist dir aufgefallen?',
  },
  playAgain: {
    en: 'Play again',
    hi: 'फिर से अभ्यास करें',
    es: 'Volver a practicar',
    fr: 'Recommencer',
    ar: 'تدرّب مرة أخرى',
    de: 'Noch einmal üben',
  },
  timeSpent: {
    en: 'Time spent',
    hi: 'बिताया गया समय',
    es: 'Tiempo empleado',
    fr: 'Temps consacré',
    ar: 'الوقت المستغرق',
    de: 'Verwendete Zeit',
  },

  // ── Phase 1: Today-with-Bee home ──────────────────────────────────────────
  // Regions
  regionVocabularyValley: {
    en: 'Vocabulary Valley', hi: 'शब्द घाटी', es: 'Valle de Palabras', fr: 'Vallée des Mots', ar: 'وادي المفردات', de: 'Wörtertal',
  },
  regionGrammarGrove: {
    en: 'Grammar Grove', hi: 'व्याकरण उपवन', es: 'Bosque de Gramática', fr: 'Bosquet de Grammaire', ar: 'بستان القواعد', de: 'Grammatikhain',
  },
  regionChallengePeak: {
    en: 'Challenge Peak', hi: 'चुनौती शिखर', es: 'Pico del Desafío', fr: 'Pic du Défi', ar: 'قمة التحدي', de: 'Gipfel der Herausforderung',
  },
  regionExpressionHeights: {
    en: 'Expression Heights', hi: 'अभिव्यक्ति शिखर', es: 'Cumbres de Expresión', fr: 'Hauteurs d’Expression', ar: 'مرتفعات التعبير', de: 'Höhen des Ausdrucks',
  },
  // Worlds
  worldWordGarden: {
    en: 'Word Garden', hi: 'शब्द बगिया', es: 'Jardín de Palabras', fr: 'Jardin des Mots', ar: 'حديقة الكلمات', de: 'Wörtergarten',
  },
  worldSoundHunter: {
    en: 'Sound Hunter', hi: 'ध्वनि खोजी', es: 'Cazador de Sonidos', fr: 'Chasseur de Sons', ar: 'صائد الأصوات', de: 'Klangjäger',
  },
  worldFeelingForest: {
    en: 'Feeling Forest', hi: 'भावना वन', es: 'Bosque de Emociones', fr: 'Forêt des Émotions', ar: 'غابة المشاعر', de: 'Gefühlswald',
  },
  worldMemoryMatch: {
    en: 'Word Match', hi: 'शब्द जोड़ो', es: 'Empareja Palabras', fr: 'Associe les Mots', ar: 'طابق الكلمات', de: 'Wörter zuordnen',
  },
  worldFillTheBlank: {
    en: 'Fill the Blank', hi: 'खाली जगह भरो', es: 'Completa el Hueco', fr: 'Complète le Vide', ar: 'املأ الفراغ', de: 'Lückenfüller',
  },
  worldSentenceBuilder: {
    en: 'Sentence Builder', hi: 'वाक्य निर्माता', es: 'Constructor de Frases', fr: 'Bâtisseur de Phrases', ar: 'بنّاء الجمل', de: 'Satzbauer',
  },
  worldWordChallenge: {
    en: 'Word Challenge', hi: 'शब्द चुनौती', es: 'Reto de Palabras', fr: 'Défi des Mots', ar: 'تحدي الكلمات', de: 'Wörter-Challenge',
  },
  worldSpeedRound: {
    en: 'Speed Round', hi: 'तेज़ दौर', es: 'Ronda Rápida', fr: 'Manche Rapide', ar: 'جولة سريعة', de: 'Schnellrunde',
  },
  worldRewriteTone: {
    en: 'Rewrite & Tone', hi: 'फिर लिखो और भाव', es: 'Reescribe y Tono', fr: 'Réécris & Ton', ar: 'أعد الصياغة والنبرة', de: 'Umschreiben & Ton',
  },
  worldArgueDebate: {
    en: 'Argue & Debate', hi: 'तर्क और बहस', es: 'Argumenta y Debate', fr: 'Argumente & Débats', ar: 'ناقش وجادل', de: 'Argumentieren & Debattieren',
  },
  worldBeeCafe: {
    en: 'Bee Café', hi: 'बी कैफ़़े', es: 'Café de Bee', fr: 'Café de Bee', ar: 'مقهى بي', de: 'Bee-Café',
  },
  beeCafeReplyPrompt: {
    en: 'What does Bee say?', hi: 'बी क्या कहती है?', es: '¿Qué dice Bee?', fr: 'Que dit Bee ?', ar: 'ماذا تقول بي؟', de: 'Was sagt Bee?',
  },  beeCafeTryAgain: {
    en: 'Want to try another way?', hi: 'क्या कोई और तरीका आजमाना चाहोगे?', es: '¿Quieres probar de otra forma?', fr: 'Tu veux essayer autrement ?', ar: 'هل تريد المحاولة بطريقة أخرى؟', de: 'Magst du es anders versuchen?',
  },  beeCafeLangComingSoon: {
    en: 'Bee Café is coming soon in this language.', hi: 'इस भाषा में बी कैफ़़े जल्द आ रहा है।', es: 'El Café de Bee llegará pronto en este idioma.', fr: 'Le Café de Bee arrive bientôt dans cette langue.', ar: 'مقهى بي قادم قريبًا بهذه اللغة.', de: 'Bee-Café kommt bald in dieser Sprache.',
  },
  // Mission reasons (Bee's "why")
  missionBeeWater: {
    en: 'Bee needs water for the garden 🌻', hi: 'मधु को बगिया के लिए पानी चाहिए 🌻', es: 'Bee necesita agua para el jardín 🌻', fr: 'Bee a besoin d’eau pour le jardin 🌻', ar: 'النحلة بحاجة إلى ماء للحديقة 🌻', de: 'Bee braucht Wasser für den Garten 🌻',
  },
  missionBeeGarden: {
    en: 'Bee is growing the garden today 🌱', hi: 'मधु आज बगिया उगा रही है 🌱', es: 'Bee hace crecer el jardín hoy 🌱', fr: 'Bee fait pousser le jardin aujourd’hui 🌱', ar: 'النحلة تُنمّي الحديقة اليوم 🌱', de: 'Bee lässt heute den Garten wachsen 🌱',
  },
  missionBeeFriends: {
    en: 'Bee wants to meet new word friends 🐝', hi: 'मधु नए शब्द दोस्तों से मिलना चाहती है 🐝', es: 'Bee quiere conocer nuevas palabras amigas 🐝', fr: 'Bee veut rencontrer de nouveaux mots amis 🐝', ar: 'النحلة تريد مقابلة أصدقاء كلمات جدد 🐝', de: 'Bee möchte neue Wörterfreunde treffen 🐝',
  },
  missionBeeJourney: {
    en: 'Bee is off on a little journey ✨', hi: 'मधु एक छोटी यात्रा पर है ✨', es: 'Bee sale en un pequeño viaje ✨', fr: 'Bee part pour un petit voyage ✨', ar: 'النحلة في رحلة صغيرة ✨', de: 'Bee macht eine kleine Reise ✨',
  },
  // Home chrome
  homeTodayWithBee: {
    en: 'Today with Bee', hi: 'आज मधु के साथ', es: 'Hoy con Bee', fr: 'Aujourd’hui avec Bee', ar: 'اليوم مع النحلة', de: 'Heute mit Bee',
  },
  homeStartMission: {
    en: 'Let’s go!', hi: 'चलो शुरू करें!', es: '¡Vamos!', fr: 'C’est parti !', ar: 'هيا بنا!', de: 'Los geht’s!',
  },
  homeFreePlayTitle: {
    en: 'Explore on your own', hi: 'अपने मन से खेलो', es: 'Explora a tu manera', fr: 'Explore à ta façon', ar: 'استكشف بنفسك', de: 'Erkunde auf eigene Faust',
  },
  homeFreePlaySubtitle: {
    en: 'Pick any world you like', hi: 'कोई भी दुनिया चुनो', es: 'Elige el mundo que quieras', fr: 'Choisis le monde que tu veux', ar: 'اختر أي عالم تحب', de: 'Wähle eine Welt, die dir gefällt',
  },
  homeMoreComing: {
    en: 'More worlds are growing', hi: 'और दुनियाएँ बढ़ रही हैं', es: 'Más mundos están creciendo', fr: 'D’autres mondes grandissent', ar: 'المزيد من العوالم تنمو', de: 'Weitere Welten wachsen heran',
  },
  homeComingSoonTag: {
    en: 'Coming soon', hi: 'जल्द आ रहा है', es: 'Próximamente', fr: 'Bientôt', ar: 'قريبًا', de: 'Demnächst',
  },
  homeUnlocksAtLevel: {
    en: 'Grows at', hi: 'इस स्तर पर खिलेगा', es: 'Florece en', fr: 'Fleurit au niveau', ar: 'يزدهر عند', de: 'Erblüht ab',
  },
  homeGardenTitle: {
    en: 'Your Garden', hi: 'तुम्हारी बगिया', es: 'Tu Jardín', fr: 'Ton Jardin', ar: 'حديقتك', de: 'Dein Garten',
  },
  homeFlowersGrownLabel: {
    en: 'flowers grown', hi: 'फूल उगे', es: 'flores crecidas', fr: 'fleurs poussées', ar: 'أزهار نمت', de: 'Blumen gewachsen',
  },
  homePlantsToTendLabel: {
    en: 'plants to tend', hi: 'पौधे संभालने हैं', es: 'plantas por cuidar', fr: 'plantes à soigner', ar: 'نباتات تحتاج رعاية', de: 'Pflanzen zu pflegen',
  },
  homeEmptyGarden: {
    en: 'Your garden is ready to grow 🌱', hi: 'तुम्हारी बगिया उगने को तैयार है 🌱', es: 'Tu jardín está listo para crecer 🌱', fr: 'Ton jardin est prêt à pousser 🌱', ar: 'حديقتك جاهزة لتنمو 🌱', de: 'Dein Garten ist bereit zu wachsen 🌱',
  },
  homeWelcomeFresh: {
    en: 'Welcome back!', hi: 'फिर से स्वागत है!', es: '¡Bienvenido de nuevo!', fr: 'Bon retour !', ar: 'مرحبًا بعودتك!', de: 'Willkommen zurück!',
  },
  homeWelcomeReturning: {
    en: 'Bee missed you!', hi: 'मधु ने तुम्हें याद किया!', es: '¡Bee te echó de menos!', fr: 'Bee s’est ennuyée de toi !', ar: 'اشتاقت إليك النحلة!', de: 'Bee hat dich vermisst!',
  },
  homeWelcomeBack: {
    en: 'So good to see you again!', hi: 'तुम्हें फिर देखकर बहुत अच्छा लगा!', es: '¡Qué bueno verte otra vez!', fr: 'Quel plaisir de te revoir !', ar: 'سعيدة برؤيتك مجددًا!', de: 'Schön, dich wiederzusehen!',
  },
  gardenTendTitle: {
    en: "Let's revisit with Bee 🐝", hi: 'मधु के साथ फिर से देखें 🐝', es: 'Repasemos con Bee 🐝', fr: 'Revoyons avec Bee 🐝', ar: 'لنراجع مع النحلة 🐝', de: 'Schauen wir noch mal mit Bee 🐝',
  },
  gardenTendHint: {
    en: 'Tap a plant to help it grow.', hi: 'पौधे को उगाने में मदद के लिए उस पर टैप करें।', es: 'Toca una planta para ayudarla a crecer.', fr: 'Touche une plante pour l’aider à pousser.', ar: 'انقر على نبتة لمساعدتها على النمو.', de: 'Tippe auf eine Pflanze, damit sie wächst.',
  },
  gardenTendCta: {
    en: 'Tend your garden', hi: 'अपनी बगिया संभालें', es: 'Cuida tu jardín', fr: 'Soigne ton jardin', ar: 'اعتنِ بحديقتك', de: 'Pflege deinen Garten',
  },
  gardenSkipCta: {
    en: 'Maybe later', hi: 'शायद बाद में', es: 'Quizás más tarde', fr: 'Peut-être plus tard', ar: 'ربما لاحقًا', de: 'Vielleicht später',
  },
  gardenDoneCta: {
    en: 'All done', hi: 'हो गया', es: 'Listo', fr: 'Terminé', ar: 'تم', de: 'Fertig',
  },
  gardenAllTended: {
    en: 'Every plant is growing — lovely work! 🌻', hi: 'हर पौधा बढ़ रहा है — बहुत बढ़िया! 🌻', es: 'Cada planta está creciendo, ¡buen trabajo! 🌻', fr: 'Chaque plante pousse — beau travail ! 🌻', ar: 'كل نبتة تنمو — عمل رائع! 🌻', de: 'Jede Pflanze wächst — tolle Arbeit! 🌻',
  },
  gardenPlantBloomed: {
    en: 'It bloomed! 🌻', hi: 'यह खिल गया! 🌻', es: '¡Floreció! 🌻', fr: 'Elle a fleuri ! 🌻', ar: 'لقد أزهرت! 🌻', de: 'Sie ist erblüht! 🌻',
  },
  gardenPlantHint: {
    en: 'needs a little care', hi: 'थोड़ी देखभाल चाहिए', es: 'necesita un poco de cuidado', fr: 'a besoin d’un peu de soin', ar: 'تحتاج بعض العناية', de: 'braucht etwas Pflege',
  },
  gardenPlantGrowing: {
    en: 'growing nicely 🌿', hi: 'अच्छे से बढ़ रहा है 🌿', es: 'creciendo bien 🌿', fr: 'pousse bien 🌿', ar: 'تنمو بشكل جميل 🌿', de: 'wächst schön 🌿',
  },
  // Mistake Map Lite — "Grow" home tab
  homeTabToday: {
    en: 'Today', hi: 'आज', es: 'Hoy', fr: 'Aujourd’hui', ar: 'اليوم', de: 'Heute',
  },
  homeTabGrow: {
    en: 'Grow', hi: 'बढ़ो', es: 'Crecer', fr: 'Grandir', ar: 'انمُ', de: 'Wachsen',
  },
  mmTitle: {
    en: 'Let’s grow together 🌱', hi: 'चलो साथ बढ़ें 🌱', es: 'Crezcamos juntos 🌱', fr: 'Grandissons ensemble 🌱', ar: 'لننمُ معًا 🌱', de: 'Lass uns zusammen wachsen 🌱',
  },
  mmSubtitle: {
    en: 'A few things to practice with Bee', hi: 'मधु के साथ अभ्यास की कुछ बातें', es: 'Algunas cosas para practicar con Bee', fr: 'Quelques choses à pratiquer avec Bee', ar: 'بعض الأشياء لتتدرب عليها مع النحلة', de: 'Ein paar Dinge zum Üben mit Bee',
  },
  mmEmptyTitle: {
    en: 'Nothing to grow right now 🌟', hi: 'अभी कुछ बढ़ाने को नहीं 🌟', es: 'Nada que cultivar ahora 🌟', fr: 'Rien à faire pousser pour l’instant 🌟', ar: 'لا شيء لتنميته الآن 🌟', de: 'Gerade nichts zu pflegen 🌟',
  },
  mmEmptyBody: {
    en: 'You tended everything — come back after you play!', hi: 'सब संभाल लिया — खेलने के बाद फिर आना!', es: '¡Cuidaste todo, vuelve después de jugar!', fr: 'Tu as tout soigné — reviens après avoir joué !', ar: 'لقد اعتنيت بكل شيء — عُد بعد اللعب!', de: 'Du hast alles gepflegt — komm nach dem Spielen wieder!',
  },
  mmCatWords: {
    en: 'Words to grow', hi: 'शब्द बढ़ाने हैं', es: 'Palabras por crecer', fr: 'Mots à faire pousser', ar: 'كلمات لتنميتها', de: 'Wörter zum Wachsen',
  },
  mmCatGrammar: {
    en: 'Sentence patterns', hi: 'वाक्य के पैटर्न', es: 'Patrones de frases', fr: 'Schémas de phrases', ar: 'أنماط الجُمل', de: 'Satzmuster',
  },
  mmCatSounds: {
    en: 'Sounds to tune', hi: 'ध्वनियाँ सुधारनी हैं', es: 'Sonidos por afinar', fr: 'Sons à affiner', ar: 'أصوات لضبطها', de: 'Laute zum Feinschliff',
  },
  mmCatSentences: {
    en: 'Sentences to build', hi: 'वाक्य बनाने हैं', es: 'Frases por construir', fr: 'Phrases à construire', ar: 'جُمل لبنائها', de: 'Sätze zum Bauen',
  },
  mmCount: {
    en: 'to grow', hi: 'बढ़ाने को', es: 'por crecer', fr: 'à cultiver', ar: 'لتنميتها', de: 'zu pflegen',
  },
  mmQueueTitle: {
    en: 'Practice next with Bee', hi: 'मधु के साथ आगे अभ्यास', es: 'Practica lo siguiente con Bee', fr: 'Pratique la suite avec Bee', ar: 'تدرّب تاليًا مع النحلة', de: 'Übe als Nächstes mit Bee',
  },
  mmPractice: {
    en: 'Practice', hi: 'अभ्यास', es: 'Practicar', fr: 'Pratiquer', ar: 'تدرّب', de: 'Üben',
  },
  mmOneMoreToGo: {
    en: 'One more to go! 🌱', hi: 'बस एक और! 🌱', es: '¡Una más y listo! 🌱', fr: 'Encore une fois ! 🌱', ar: 'مرة أخرى فقط! 🌱', de: 'Nur noch eine! 🌱',
  },
  learnTitle: {
    en: 'Learning with Bee 🐝', hi: 'मधु के साथ सीखना 🐝', es: 'Aprende con Bee 🐝', fr: 'Apprendre avec Bee 🐝', ar: 'تعلّم مع النحلة 🐝', de: 'Lernen mit Bee 🐝',
  },
  learnBuilding: {
    en: 'Bee is choosing your words…', hi: 'मधु आपके शब्द चुन रही है…', es: 'Bee está eligiendo tus palabras…', fr: 'Bee choisit tes mots…', ar: 'النحلة تختار كلماتك…', de: 'Bee wählt deine Wörter…',
  },
  learnEmpty: {
    en: 'All caught up — come back soon! 🌟', hi: 'सब हो गया — जल्दी फिर आना! 🌟', es: '¡Todo al día, vuelve pronto! 🌟', fr: 'Tout est à jour — reviens bientôt ! 🌟', ar: 'كل شيء مكتمل — عُد قريبًا! 🌟', de: 'Alles erledigt — komm bald wieder! 🌟',
  },
  learnReviewsLabel: {
    en: 'to revisit', hi: 'फिर से देखने के लिए', es: 'para repasar', fr: 'à revoir', ar: 'للمراجعة', de: 'zum Wiederholen',
  },
  learnNewLabel: {
    en: 'new', hi: 'नए', es: 'nuevas', fr: 'nouveaux', ar: 'جديدة', de: 'neu',
  },
  learnReason_review: {
    en: 'Revisit', hi: 'फिर देखें', es: 'Repasar', fr: 'Revoir', ar: 'مراجعة', de: 'Wiederholen',
  },
  learnReason_new: {
    en: 'New', hi: 'नया', es: 'Nueva', fr: 'Nouveau', ar: 'جديد', de: 'Neu',
  },
  learnStartCta: {
    en: 'Start with Bee 🐝', hi: 'मधु के साथ शुरू करें 🐝', es: 'Empieza con Bee 🐝', fr: 'Commence avec Bee 🐝', ar: 'ابدأ مع النحلة 🐝', de: 'Mit Bee starten 🐝',
  },
  learnDoneTitle: {
    en: 'Session complete! 🌟', hi: 'सत्र पूरा हुआ! 🌟', es: '¡Sesión completa! 🌟', fr: 'Séance terminée ! 🌟', ar: 'انتهت الجلسة! 🌟', de: 'Sitzung fertig! 🌟',
  },
  learnDoneBody: {
    en: 'Bee saved your progress. See you next time!', hi: 'मधु ने आपकी प्रगति सहेजी। अगली बार मिलते हैं!', es: 'Bee guardó tu progreso. ¡Hasta la próxima!', fr: 'Bee a enregistré tes progrès. À la prochaine !', ar: 'حفظت النحلة تقدمك. إلى اللقاء!', de: 'Bee hat deinen Fortschritt gespeichert. Bis bald!',
  },
  learnAgainCta: {
    en: 'Learn again', hi: 'फिर से सीखें', es: 'Aprender otra vez', fr: 'Apprendre encore', ar: 'تعلّم مرة أخرى', de: 'Nochmal lernen',
  },
  speechNotOnDevice: {
    en: "Speaking practice isn't available on this device yet. You can still listen and repeat out loud!",
    hi: 'इस डिवाइस पर बोलने का अभ्यास अभी उपलब्ध नहीं है। आप फिर भी सुनकर ज़ोर से दोहरा सकते हैं!',
    es: 'La práctica de hablar aún no está disponible en este dispositivo. ¡Puedes escuchar y repetir en voz alta!',
    fr: "L'entraînement à l'oral n'est pas encore disponible sur cet appareil. Tu peux quand même écouter et répéter à voix haute !",
    ar: 'تمرين التحدث غير متاح على هذا الجهاز بعد. لا يزال بإمكانك الاستماع والتكرار بصوت عالٍ!',
    de: 'Sprechübungen sind auf diesem Gerät noch nicht verfügbar. Du kannst trotzdem zuhören und laut nachsprechen!',
  },
  speechPreparing: {
    en: "Getting Bee's ears ready… 🐝", hi: 'मधु अपने कान तैयार कर रही है… 🐝', es: 'Preparando los oídos de Bee… 🐝', fr: 'Bee prépare ses oreilles… 🐝', ar: 'النحلة تجهّز أذنيها… 🐝', de: 'Bee macht die Ohren bereit … 🐝',
  },
  speechRetryUnclear: {
    en: "Bee didn't quite catch that. Let's say it again! 🐝", hi: 'मधु ठीक से सुन नहीं पाई। चलो फिर से बोलते हैं! 🐝', es: 'Bee no lo oyó bien. ¡Dilo otra vez! 🐝', fr: "Bee n'a pas bien entendu. Redis-le ! 🐝", ar: 'لم تسمع النحلة ذلك جيدًا. لنقلها مرة أخرى! 🐝', de: 'Bee hat das nicht ganz verstanden. Sag es noch einmal! 🐝',
  },
  instr_listenAndChoose: {
    en: 'Listen and choose.', hi: 'सुनो और चुनो।', es: 'Escucha y elige.', fr: 'Écoute et choisis.', ar: 'استمع واختر.', de: 'Hör zu und wähle.',
  },
  instr_readAndChoose: {
    en: 'Read and choose.', hi: 'पढ़ो और चुनो।', es: 'Lee y elige.', fr: 'Lis et choisis.', ar: 'اقرأ واختر.', de: 'Lies und wähle.',
  },
  instr_sayIt: {
    en: 'Say it out loud.', hi: 'इसे ज़ोर से बोलो।', es: 'Dilo en voz alta.', fr: 'Dis-le à voix haute.', ar: 'قلها بصوت عالٍ.', de: 'Sag es laut.',
  },
  instr_answerOutLoud: {
    en: 'Answer out loud.', hi: 'ज़ोर से जवाब दो।', es: 'Responde en voz alta.', fr: 'Réponds à voix haute.', ar: 'أجب بصوت عالٍ.', de: 'Antworte laut.',
  },
  instr_writeIt: {
    en: 'Write your answer.', hi: 'अपना जवाब लिखो।', es: 'Escribe tu respuesta.', fr: 'Écris ta réponse.', ar: 'اكتب إجابتك.', de: 'Schreib deine Antwort.',
  },
  instr_chatReply: {
    en: 'Write a reply in the chat.', hi: 'चैट में जवाब लिखो।', es: 'Escribe una respuesta en el chat.', fr: 'Écris une réponse dans le chat.', ar: 'اكتب ردًا في الدردشة.', de: 'Schreib eine Antwort im Chat.',
  },
  instr_explainInYourLanguage: {
    en: 'Explain it in your own language.', hi: 'इसे अपनी भाषा में समझाओ।', es: 'Explícalo en tu idioma.', fr: 'Explique-le dans ta langue.', ar: 'اشرحها بلغتك.', de: 'Erkläre es in deiner Sprache.',
  },
  instr_sayItSimply: {
    en: 'Say it in a simpler way.', hi: 'इसे आसान तरीके से कहो।', es: 'Dilo de una forma más sencilla.', fr: 'Dis-le plus simplement.', ar: 'قلها بطريقة أبسط.', de: 'Sag es einfacher.',
  },
};

/** Every LanguageBee support/UI locale (owned by i18n; content compliance derives coverage from this). */
export const LANGUAGE_BEE_UI_LOCALES: readonly string[] = Object.keys(LANGUAGE_BEE_UI_STRINGS.appTitle);

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Resolve a UI string key for the given locale.
 * Falls back to English if the locale is not available.
 *
 * @example
 * tUI('playNow', 'hi') // → 'अभी खेलें!'
 * tUI('playNow', 'es') // → '¡Jugar ahora!'
 */
export function tUI(key: LanguageBeeUIKey, lang: string): string {
  const entry = LANGUAGE_BEE_UI_STRINGS[key];
  if (!entry) return key; // safety fallback — shows key name if missing
  const normalizedLanguage = resolveLanguageBeeUiLanguage(lang);
  return (entry as Record<string, string>)[normalizedLanguage] ?? entry.en;
}

/**
 * Age-banded feedback lookup.
 * Use this instead of `as any` for qualityRank+ageBand lookups.
 *
 * @param qualityRank - 0 = correct, 3 = needs practice
 * @param ageBand - child's age band
 * @param lang - UI language
 */
export function tFeedback(qualityRank: 0 | 3, ageBand: string, lang: string): string {
  const bandSuffix = ageBand === '3-5' ? '3to5' : ageBand === '6-7' ? '5to7' : '8plus';
  const key = qualityRank === 0
    ? (`feedbackQR0_${bandSuffix}` as LanguageBeeUIKey)
    : (`feedbackQR3_${bandSuffix}` as LanguageBeeUIKey);
  return tUI(key, lang);
}
