/**
 * Hindi Translations for Consequence-Based Questions
 * Phase 6: Multi-language Translation per MASTER_DESIGN_FRAMEWORK
 */

import { ConsequenceQuestion } from '@/types/consequence';

export const consequenceQuestionsHI: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  // ============================================
  // consequence-easy-3: Bus Kindness
  // ============================================
  'consequence-easy-3': {
    scenario: {
      setup: "सैम स्कूल बस में चढ़ता है और देखता है कि एक नया बच्चा अकेले सीट पर बैठा है। नया बच्चा घबराया हुआ दिखता है और अपना बैग कसकर पकड़े हुए है।",
      character: "सैम",
      emotion: "calm",
      otherCharacters: ["नया बच्चा"],
    },
    challenge: "सैम क्या करता है?",
    choices: [
      {
        id: 'a',
        action: "आगे बढ़ जाता है और उन्हें नहीं देखने का नाटक करता है",
        consequence: {
          immediate: "नया बच्चा अपने पैरों की ओर देखता है। वह पूरी बस यात्रा अकेले बैठा रहता है, अदृश्य महसूस करता है।",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "नया बच्चा शायद महसूस करे कि वह यहाँ फिट नहीं होता",
        },
        thinkingPattern: "टालमटोल",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "कहता है 'हाय! मैं सैम हूँ। क्या तुम साथ बैठोगे?'",
        consequence: {
          immediate: "नए बच्चे का चेहरा खिल उठता है। 'मैं एलेक्स हूँ!' वह कहता है। वे अपने पसंदीदा गेम्स के बारे में बात करने लगते हैं।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "सैम और एलेक्स अच्छे दोस्त बन सकते हैं",
        },
        thinkingPattern: "मैत्रीपूर्ण पहल + सहानुभूति",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "दूसरे दोस्त को फुसफुसाता है और नए बच्चे की ओर इशारा करता है",
        consequence: {
          immediate: "नया बच्चा नोटिस करता है और और भी घबरा जाता है। दूसरे बच्चे घूरने लगते हैं।",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "बहिष्कार व्यवहार",
        helpfulness: 1,
        emoji: "🤫",
      },
      {
        id: 'd',
        action: "छोटा सा हाथ हिलाता है लेकिन कहीं और बैठ जाता है",
        consequence: {
          immediate: "नया बच्चा शर्माते हुए हाथ हिलाता है। वह अभी भी अकेला बैठा है लेकिन थोड़ा बेहतर महसूस करता है।",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "एक छोटा इशारा बहुत मायने रख सकता है",
        },
        thinkingPattern: "सावधान स्वीकृति",
        helpfulness: 3,
        emoji: "👋",
      },
    ],
    reflection: {
      prompt: "सैम की पसंद ने नए बच्चे की भावनाओं को कैसे बदला?",
      insightToReveal: "दयालुता के छोटे काम किसी अकेले व्यक्ति के लिए बड़ा फर्क ला सकते हैं",
    },
  },

  // ============================================
  // consequence-easy-7: Helping Mom
  // ============================================
  'consequence-easy-7': {
    scenario: {
      setup: "माँ तुमसे तुम्हारा कमरा साफ करने में मदद माँगती हैं। तुम्हारे खिलौने हर जगह बिखरे हैं और बिस्तर गंदा है। तुम खेल रहे थे।",
      character: "तुम",
      emotion: "calm",
    },
    challenge: "तुम क्या करते हो?",
    choices: [
      {
        id: 'a',
        action: "बिस्तर के नीचे छिप जाते हो और सुनाई नहीं देने का नाटक करते हो",
        consequence: {
          immediate: "माँ तुम्हें ढूंढ लेती हैं और निराश दिखती हैं। 'मुझे सच में तुम्हारी मदद चाहिए थी,' वह उदासी से कहती हैं।",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "कमरे को अभी भी सफाई की जरूरत है, और अब माँ निराश हैं",
        },
        thinkingPattern: "टालमटोल",
        helpfulness: 1,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "कहते हो 'ठीक है माँ!' और खिलौने उठाना शुरू करते हो",
        consequence: {
          immediate: "माँ मुस्कुराती हैं और वे भी मदद करती हैं। साथ में जल्दी खत्म हो जाता है! 'इतने अच्छे हेल्पर होने के लिए धन्यवाद!' वह कहती हैं।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "साथ में मदद करने से काम आसान और सब खुश",
        },
        thinkingPattern: "सहयोगी + जिम्मेदार",
        helpfulness: 5,
        emoji: "👍",
      },
      {
        id: 'c',
        action: "कहते हो 'अभी नहीं, मैं खेल रहा हूँ!'",
        consequence: {
          immediate: "माँ आह भरती हैं। 'कमरे को खाने से पहले साफ करना है।' तुम और माँ दोनों परेशान महसूस करते हो।",
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "तुरंत संतुष्टि की प्राथमिकता",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "पूछते हो 'क्या मैं पहले यह गेम खत्म कर लूँ, फिर साफ करूँ?'",
        consequence: {
          immediate: "माँ सोचती हैं। 'ठीक है, 5 मिनट और, फिर सफाई।' दोनों इस प्लान से खुश हैं।",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "सम्मान से बातचीत करना काम कर सकता है!",
        },
        thinkingPattern: "बातचीत + समझौता",
        helpfulness: 4,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: "कुछ विकल्प दूसरों से बेहतर क्यों काम किए?",
      insightToReveal: "जब हम दूसरों की मदद करते हैं, तो सब खुश होते हैं - हम भी!",
    },
  },

  // ============================================
  // consequence-emotion-2: Dealing with Frustration
  // ============================================
  'consequence-emotion-2': {
    scenario: {
      setup: "तुम 30 मिनट से लेगो टावर बना रहे थे। जैसे ही आखिरी टुकड़ा रखते हो, पूरा टावर गिर जाता है और जमीन पर बिखर जाता है।",
      character: "तुम",
      emotion: "frustrated",
    },
    challenge: "तुम्हारा चेहरा गर्म लग रहा है और हाथ काँप रहे हैं। तुम क्या करते हो?",
    choices: [
      {
        id: 'a',
        action: "3 गहरी साँसें लो, फिर कहो 'यह निराशाजनक था, लेकिन मैं फिर कोशिश कर सकता हूँ'",
        consequence: {
          immediate: "तुम्हारा शरीर शांत हो जाता है। तुम नोटिस करते हो कि कुछ टुकड़े अभी भी जुड़े हैं। 'असल में, मैंने सीखा कि क्या नहीं करना है,' तुम सोचते हो।",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "बड़ी भावनाएँ जल्दी गुजरती हैं जब हम उन्हें नाम देते हैं",
        },
        thinkingPattern: "भावनात्मक नियंत्रण + विकास मानसिकता",
        helpfulness: 5,
        emoji: "🧘",
      },
      {
        id: 'b',
        action: "लेगो के टुकड़े पूरे कमरे में फेंक दो",
        consequence: {
          immediate: "टुकड़े हर जगह बिखर जाते हैं। कुछ फर्नीचर के नीचे चले जाते हैं। अब सब ढूंढने में बहुत समय लगेगा।",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "गुस्से में काम करने से अक्सर और समस्याएँ होती हैं",
        },
        thinkingPattern: "प्रतिक्रियात्मक गुस्सा",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "थोड़ी देर के लिए दूर जाओ और कुछ और करो",
        consequence: {
          immediate: "तुम 10 मिनट बाहर खेलते हो। जब वापस आते हो, शांत महसूस करते हो और नया डिज़ाइन बनाने को तैयार हो।",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "ब्रेक लेना हमें रीसेट करने में मदद करता है",
        },
        thinkingPattern: "रणनीतिक विराम",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "हार मान लो और कहो 'मैं चीज़ें बनाने में बेकार हूँ'",
        consequence: {
          immediate: "तुम उदास महसूस करते हो। लेगो जमीन पर पड़ा रहता है। शायद तुम कुछ समय तक फिर से बनाना न चाहो।",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "स्थिर मानसिकता + अति नकारात्मकता",
        helpfulness: 2,
        emoji: "😢",
      },
    ],
    reflection: {
      prompt: "जब तुम बहुत निराश महसूस करते हो तो क्या मदद करता है?",
      insightToReveal: "निराशा सामान्य है! हम इसे कैसे संभालते हैं, यही फर्क पैदा करता है",
    },
  },
};

export default consequenceQuestionsHI;
