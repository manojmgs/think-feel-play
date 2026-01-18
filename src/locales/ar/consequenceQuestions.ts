/**
 * Arabic Translations for Consequence-Based Questions
 * Phase 6: Multi-language Translation per MASTER_DESIGN_FRAMEWORK
 *
 * Note: Arabic is RTL (right-to-left) language
 */

import { ConsequenceQuestion } from '@/types/consequence';

export const consequenceQuestionsAR: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  // ============================================
  // consequence-easy-3: Bus Kindness
  // ============================================
  'consequence-easy-3': {
    scenario: {
      setup: "يصعد سام إلى حافلة المدرسة ويرى طفلاً جديداً يجلس وحده في مقعد. يبدو الطفل الجديد متوتراً ويمسك حقيبته بإحكام.",
      character: "سام",
      emotion: "calm",
      otherCharacters: ["الطفل الجديد"],
    },
    challenge: "ماذا يفعل سام؟",
    choices: [
      {
        id: 'a',
        action: "يمر ويتظاهر بأنه لا يراهم",
        consequence: {
          immediate: "ينظر الطفل الجديد إلى قدميه. يجلس وحده طوال رحلة الحافلة، يشعر بأنه غير مرئي.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "قد يشعر الطفل الجديد أنه لا ينتمي",
        },
        thinkingPattern: "التجنب",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "يقول 'مرحباً! أنا سام. هل تريد أن نجلس معاً؟'",
        consequence: {
          immediate: "يضيء وجه الطفل الجديد. 'أنا أليكس!' يقول. يبدأون في الحديث عن ألعابهم المفضلة.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "قد يصبح سام وأليكس صديقين حميمين",
        },
        thinkingPattern: "مبادرة ودية + تعاطف",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "يهمس لصديق آخر ويشير إلى الطفل الجديد",
        consequence: {
          immediate: "يلاحظ الطفل الجديد ويبدو أكثر توتراً. يبدأ الأطفال الآخرون في التحديق.",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "سلوك إقصائي",
        helpfulness: 1,
        emoji: "🤫",
      },
      {
        id: 'd',
        action: "يلوح بيده قليلاً لكن يجلس في مكان آخر",
        consequence: {
          immediate: "يلوح الطفل الجديد بخجل. لا يزال يجلس وحده لكنه يشعر بتحسن قليل.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "إيماءة صغيرة يمكن أن تعني الكثير",
        },
        thinkingPattern: "اعتراف حذر",
        helpfulness: 3,
        emoji: "👋",
      },
    ],
    reflection: {
      prompt: "كيف غيّر اختيار سام شعور الطفل الجديد؟",
      insightToReveal: "الأفعال الصغيرة من اللطف يمكن أن تحدث فرقاً كبيراً لشخص يشعر بالوحدة",
    },
  },

  // ============================================
  // consequence-easy-7: Helping Mom
  // ============================================
  'consequence-easy-7': {
    scenario: {
      setup: "تطلب منك أمك المساعدة في تنظيف غرفتك. ألعابك في كل مكان وسريرك غير مرتب. كنت في منتصف اللعب.",
      character: "أنت",
      emotion: "calm",
    },
    challenge: "ماذا تفعل؟",
    choices: [
      {
        id: 'a',
        action: "تختبئ تحت السرير وتتظاهر بأنك لا تسمع",
        consequence: {
          immediate: "تجدك أمك وتبدو محبطة. 'كنت أحتاج مساعدتك حقاً،' تقول بحزن.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "الغرفة لا تزال بحاجة للتنظيف، والآن أمك تشعر بخيبة أمل",
        },
        thinkingPattern: "التجنب",
        helpfulness: 1,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "تقول 'حسناً يا أمي!' وتبدأ في جمع الألعاب",
        consequence: {
          immediate: "تبتسم أمك وتساعد أيضاً. معاً تنتهون بسرعة! 'شكراً لكونك مساعداً رائعاً!' تقول.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "المساعدة معاً تجعل العمل أسهل والجميع سعداء",
        },
        thinkingPattern: "تعاوني + مسؤول",
        helpfulness: 5,
        emoji: "👍",
      },
      {
        id: 'c',
        action: "تقول 'ليس الآن، أنا ألعب!'",
        consequence: {
          immediate: "تتنهد أمك. 'الغرفة تحتاج للتنظيف قبل العشاء.' تشعر بالإحباط وهي أيضاً.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "أولوية الإشباع الفوري",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "تسأل 'هل يمكنني إنهاء هذه اللعبة أولاً، ثم أنظف؟'",
        consequence: {
          immediate: "تفكر أمك. 'حسناً، 5 دقائق أخرى، ثم وقت التنظيف.' كلاكما يشعر بالرضا عن الخطة.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "التفاوض باحترام يمكن أن ينجح!",
        },
        thinkingPattern: "تفاوض + تسوية",
        helpfulness: 4,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: "ما الذي جعل بعض الخيارات تعمل بشكل أفضل من غيرها؟",
      insightToReveal: "عندما نساعد الآخرين، ينتهي الجميع أكثر سعادة - بما في ذلك نحن!",
    },
  },

  // ============================================
  // consequence-emotion-2: Dealing with Frustration
  // ============================================
  'consequence-emotion-2': {
    scenario: {
      setup: "كنت تعمل على برج ليغو لمدة 30 دقيقة. بمجرد وضع القطعة الأخيرة، ينهار كل شيء ويسقط على الأرض.",
      character: "أنت",
      emotion: "frustrated",
    },
    challenge: "وجهك يشعر بالحرارة ويداك ترتجفان. ماذا تفعل؟",
    choices: [
      {
        id: 'a',
        action: "خذ 3 أنفاس عميقة، ثم قل 'كان ذلك محبطاً، لكن يمكنني المحاولة مرة أخرى'",
        consequence: {
          immediate: "يهدأ جسمك. تلاحظ أن بعض القطع لا تزال متصلة. 'في الواقع، تعلمت ما لا يجب فعله،' تفكر.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "المشاعر الكبيرة تمر بشكل أسرع عندما نسميها",
        },
        thinkingPattern: "تنظيم عاطفي + عقلية نمو",
        helpfulness: 5,
        emoji: "🧘",
      },
      {
        id: 'b',
        action: "رمي قطع الليغو في جميع أنحاء الغرفة",
        consequence: {
          immediate: "تتناثر القطع في كل مكان. بعضها يذهب تحت الأثاث. الآن سيستغرق العثور عليها جميعاً وقتاً طويلاً.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "التصرف بغضب غالباً ما يخلق المزيد من المشاكل",
        },
        thinkingPattern: "غضب تفاعلي",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "ابتعد وافعل شيئاً آخر لفترة",
        consequence: {
          immediate: "تلعب في الخارج لمدة 10 دقائق. عندما تعود، تشعر بالهدوء ومستعد لتجربة تصميم جديد.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "أخذ فترات راحة يساعدنا على إعادة الضبط",
        },
        thinkingPattern: "انفصال استراتيجي",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "استسلم وقل 'أنا فظيع في بناء الأشياء'",
        consequence: {
          immediate: "تشعر بالحزن. الليغو يبقى على الأرض. قد لا ترغب في محاولة البناء مرة أخرى لفترة.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "عقلية ثابتة + مبالغة في السلبية",
        helpfulness: 2,
        emoji: "😢",
      },
    ],
    reflection: {
      prompt: "ما الذي يساعدك عندما تشعر بالإحباط الشديد؟",
      insightToReveal: "الإحباط طبيعي! كيف نتعامل معه هو ما يصنع الفرق",
    },
  },
};

export default consequenceQuestionsAR;
