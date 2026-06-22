import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const thinkFeelConsequenceQuestionsHI: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  'consequence-easy-3': {
    scenario: {
      setup: 'सैम स्कूल बस में चढ़ता है और देखता है कि एक नया बच्चा सीट पर अकेला बैठा है। नया बच्चा घबराया हुआ लगता है और अपना बैग कसकर पकड़े हुए है।',
      character: 'Sam',
      emotion: 'calm',
      otherCharacters: ['नया बच्चा'],
    },
    challenge: 'सैम क्या करता है?',
    choices: [
      {
        id: 'a',
        action: 'आगे निकल जाता है और ऐसा दिखाता है जैसे उसने देखा ही नहीं',
        consequence: {
          immediate: 'नया बच्चा अपने पैरों की तरफ देखने लगता है। पूरी बस यात्रा में वह अकेला बैठा रहता है और खुद को अनदेखा महसूस करता है।',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'नए बच्चे को लग सकता है कि वह यहाँ का नहीं है',
        },
        thinkingPattern: 'बचाव',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: "कहता है 'हाय! मैं सैम हूँ। क्या तुम मेरे साथ बैठना चाहोगे?'",
        consequence: {
          immediate: "नए बच्चे का चेहरा खिल उठता है। 'मैं एलेक्स हूँ!' वह कहता है। वे अपने पसंदीदा खेलों के बारे में बात करने लगते हैं।",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'सैम और एलेक्स अच्छे दोस्त बन सकते हैं',
        },
        thinkingPattern: 'मित्रतापूर्ण पहल + सहानुभूति',
        helpfulness: 5,
        emoji: '👋',
      },
      {
        id: 'c',
        action: 'दूसरे दोस्त से फुसफुसाता है और नए बच्चे की तरफ इशारा करता है',
        consequence: {
          immediate: 'नया बच्चा यह देख लेता है और और भी घबरा जाता है। दूसरे बच्चे भी घूरने लगते हैं।',
          characterReaction: 'worried',
          situationChange: 'worsens',
        },
        thinkingPattern: 'अलग-थलग करने वाला व्यवहार',
        helpfulness: 1,
        emoji: '🤫',
      },
      {
        id: 'd',
        action: 'हल्का सा हाथ हिलाता है लेकिन कहीं और बैठ जाता है',
        consequence: {
          immediate: 'नया बच्चा शर्माते हुए जवाब में हाथ हिलाता है। वह अभी भी अकेला बैठता है, लेकिन थोड़ा बेहतर महसूस करता है।',
          characterReaction: 'calm',
          situationChange: 'stays-same',
          longTermHint: 'छोटा सा इशारा भी बहुत मायने रख सकता है',
        },
        thinkingPattern: 'सावधान स्वीकार्यता',
        helpfulness: 3,
        emoji: '👋',
      },
    ],
    reflection: {
      prompt: 'सैम की पसंद ने नए बच्चे की भावना को कैसे बदला?',
      insightToReveal: 'दयालुता के छोटे काम भी किसी अकेले बच्चे के लिए बड़ा फर्क ला सकते हैं',
    },
  },
  'consequence-easy-7': {
    scenario: {
      setup: 'माँ तुमसे कहती हैं कि अपने कमरे की सफ़ाई में मदद करो। खिलौने हर जगह पड़े हैं और बिस्तर भी बिखरा है। तुम खेल रहे थे।',
      character: 'तुम',
      emotion: 'calm',
    },
    challenge: 'तुम क्या करते हो?',
    choices: [
      {
        id: 'a',
        action: 'बिस्तर के नीचे छिप जाते हो और ऐसा दिखाते हो कि सुना ही नहीं',
        consequence: {
          immediate: "माँ तुम्हें ढूँढ लेती हैं और निराश दिखती हैं। 'मुझे सच में तुम्हारी मदद चाहिए थी,' वे उदासी से कहती हैं।",
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'कमरा अभी भी साफ़ होना बाकी है, और अब माँ को निराशा हुई है',
        },
        thinkingPattern: 'बचाव',
        helpfulness: 1,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: "कहते हो 'ठीक है माँ!' और खिलौने समेटना शुरू कर देते हो",
        consequence: {
          immediate: "माँ मुस्कुराती हैं और खुद भी मदद करती हैं। साथ मिलकर काम जल्दी पूरा हो जाता है! 'इतने अच्छे मददगार बनने के लिए धन्यवाद!' वे कहती हैं।",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'मिलकर मदद करने से काम आसान हो जाता है और सब खुश होते हैं',
        },
        thinkingPattern: 'सहयोग + ज़िम्मेदारी',
        helpfulness: 5,
        emoji: '👍',
      },
      {
        id: 'c',
        action: "कहते हो 'अभी नहीं, मैं खेल रहा हूँ!'",
        consequence: {
          immediate: "माँ आह भरती हैं। 'रात के खाने से पहले कमरा साफ़ होना चाहिए।' तुम भी चिढ़ते हो और वे भी।",
          characterReaction: 'frustrated',
          situationChange: 'stays-same',
        },
        thinkingPattern: 'तुरंत खुशी को प्राथमिकता',
        helpfulness: 2,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: "पूछते हो 'क्या मैं यह खेल पहले पूरा कर लूँ, फिर सफ़ाई करूँ?'",
        consequence: {
          immediate: "माँ सोचती हैं। 'ठीक है, 5 मिनट और, फिर सफ़ाई।' तुम दोनों इस योजना से अच्छा महसूस करते हो।",
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'सम्मान से बातचीत करना काम कर सकता है!',
        },
        thinkingPattern: 'बातचीत + समझौता',
        helpfulness: 4,
        emoji: '🤝',
      },
    ],
    reflection: {
      prompt: 'कुछ विकल्प दूसरे विकल्पों से बेहतर क्यों काम कर पाए?',
      insightToReveal: 'जब हम दूसरों की मदद करते हैं, तो अंत में हम भी खुश होते हैं और दूसरे भी',
    },
  },
  'consequence-easy-9': {
    scenario: {
      setup: 'दोपहर के खाने के समय तुम देखते हो कि तुम्हारी दोस्त मिया उदास लग रही है। वह अपना लंचबॉक्स घर पर भूल आई है और उसके पास खाने को कुछ नहीं है।',
      character: 'तुम',
      emotion: 'calm',
      otherCharacters: ['मिया'],
    },
    challenge: 'तुम क्या करते हो?',
    choices: [
      {
        id: 'a',
        action: 'अपना आधा सैंडविच मिया के साथ बाँटते हो',
        consequence: {
          immediate: "'बहुत-बहुत धन्यवाद!' मिया मुस्कुराती है। तुम दोनों साथ में खाना खाते हो और खुशी से बातें करते हो।",
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'बाँटने से तुम दोनों का दोपहर का खाना बेहतर हो गया',
        },
        thinkingPattern: 'उदारता + सहानुभूति',
        helpfulness: 5,
        emoji: '🥪',
      },
      {
        id: 'b',
        action: 'अपना खाना खाते रहते हो और कुछ नहीं कहते',
        consequence: {
          immediate: 'मिया दूसरों को खाते हुए देखती है। उसका पेट गुड़गुड़ाता है। वह पूरे लंच पीरियड में उदास रहती है।',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'सिर्फ़ खुद पर ध्यान',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'c',
        action: 'शिक्षक को बताते हो कि मिया के पास लंच नहीं है',
        consequence: {
          immediate: 'शिक्षक मिया को कैंटीन से खाना दिलाने में मदद करते हैं। मिया थोड़ा झिझकती है लेकिन आभारी होती है।',
          characterReaction: 'relieved',
          situationChange: 'improves',
          longTermHint: 'कभी-कभी बड़े से मदद लेना सबसे अच्छा समाधान होता है',
        },
        thinkingPattern: 'मदद माँगना + समस्या समाधान',
        helpfulness: 4,
        emoji: '👨‍🏫',
      },
      {
        id: 'd',
        action: "हँसते हो और कहते हो 'अरे, कितना बुरा हुआ!'",
        consequence: {
          immediate: 'मिया की आँखों में आँसू भर जाते हैं। दूसरे बच्चे तुम्हें नापसंदगी से देखते हैं।',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'दूसरों की परेशानी पर हँसना दोस्ती को चोट पहुँचाता है',
        },
        thinkingPattern: 'असंवेदनशील प्रतिक्रिया',
        helpfulness: 1,
        emoji: '😂',
      },
    ],
    reflection: {
      prompt: 'अगर तुम अपना लंच भूल जाते, तो कैसा महसूस होता?',
      insightToReveal: 'जब हम सोचते हैं कि दूसरे कैसा महसूस कर रहे हैं, तो हम ज़्यादा दयालु बनते हैं',
    },
  },
  'consequence-emotion-2': {
    scenario: {
      setup: 'तुम 30 मिनट से LEGO का टॉवर बना रहे थे। जैसे ही तुम आख़िरी पीस लगाते हो, पूरा टॉवर गिरकर फ़र्श पर बिखर जाता है।',
      character: 'तुम',
      emotion: 'frustrated',
    },
    challenge: 'तुम्हारा चेहरा गर्म लग रहा है और हाथ काँप रहे हैं। तुम क्या करते हो?',
    choices: [
      {
        id: 'a',
        action: "3 गहरी साँसें लेते हो, फिर कहते हो 'यह बहुत निराशाजनक था, लेकिन मैं फिर कोशिश कर सकता हूँ'",
        consequence: {
          immediate: "तुम्हारा शरीर शांत होने लगता है। तुम देखते हो कि कुछ पीस अभी भी जुड़े हुए हैं। तुम सोचते हो, 'असल में मैंने यह सीख लिया कि क्या नहीं करना है।'",
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'बड़ी भावनाएँ जल्दी शांत होती हैं जब हम उन्हें नाम देते हैं',
        },
        thinkingPattern: 'भावनात्मक नियंत्रण + विकासवादी सोच',
        helpfulness: 5,
        emoji: '🧘',
      },
      {
        id: 'b',
        action: 'LEGO के पीस पूरे कमरे में फेंक देते हो',
        consequence: {
          immediate: 'पीस हर तरफ़ बिखर जाते हैं। कुछ फर्नीचर के नीचे चले जाते हैं। अब उन्हें ढूँढने में बहुत समय लगेगा।',
          characterReaction: 'frustrated',
          situationChange: 'worsens',
          longTermHint: 'गुस्से में किया गया काम अक्सर और समस्याएँ पैदा करता है',
        },
        thinkingPattern: 'तुरंत गुस्से वाली प्रतिक्रिया',
        helpfulness: 1,
        emoji: '😤',
      },
      {
        id: 'c',
        action: 'थोड़ी देर के लिए वहाँ से हट जाते हो और कुछ और करने लगते हो',
        consequence: {
          immediate: 'तुम 10 मिनट बाहर खेलते हो। वापस आने पर तुम शांत महसूस करते हो और नया डिज़ाइन आज़माने के लिए तैयार होते हो।',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'ब्रेक लेने से हम फिर से संतुलित हो पाते हैं',
        },
        thinkingPattern: 'सोच-समझकर दूरी बनाना',
        helpfulness: 4,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: "हार मान लेते हो और कहते हो 'मैं चीज़ें बनाने में बहुत ख़राब हूँ'",
        consequence: {
          immediate: 'तुम उदास महसूस करते हो। LEGO फ़र्श पर पड़ा रहता है। हो सकता है तुम कुछ समय तक दोबारा बनाना ही न चाहो।',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'स्थिर मानसिकता + बढ़ा-चढ़ाकर सोचना',
        helpfulness: 2,
        emoji: '😢',
      },
    ],
    reflection: {
      prompt: 'जब तुम बहुत निराश महसूस करते हो, तब तुम्हारी मदद क्या करती है?',
      insightToReveal: 'निराशा सामान्य है! फर्क इस बात से पड़ता है कि हम उसे कैसे संभालते हैं',
    },
  },
};


