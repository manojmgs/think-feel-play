/**
 * Module Insight Content Registry
 *
 * In-app help content for every game module — accessible to both children and parents.
 *
 * CONTENT RULES (non-negotiable):
 *  - Child content: simple, emoji-rich, age-appropriate, max 4 steps
 *  - Parent content: outcome-focused benefits, no internal algorithm language
 *  - DO NOT mention: scoring thresholds, adaptive algorithms, band logic,
 *    session internals, qualityRank numbers, or any proprietary system details
 *  - DO mention: what skills are practiced, how to enjoy the activity, what to notice
 *
 * All strings: en + hi + es required (MODULE_BIBLE §13 P0).
 */

import type { ModuleInsight } from './types';

// ── Think-Feel (EQ) ───────────────────────────────────────────────────────────

const thinkFeel: ModuleInsight = {
  moduleId: 'think-feel',
  emoji: '💜',
  title: {
    en: 'Think & Feel',
    hi: 'सोचो और महसूस करो',
    es: 'Piensa y Siente',
  },
  oneLiner: {
    en: 'Explore feelings and discover how your choices affect everyone',
    hi: 'भावनाओं को समझो और जानो कि तुम्हारे चुनाव दूसरों पर क्या असर डालते हैं',
    es: 'Explora sentimientos y descubre cómo tus elecciones afectan a todos',
  },
  childContent: {
    '3-5': {
      tagline: {
        en: 'Feelings are fun to explore! 🌈',
        hi: 'भावनाएं जानना मज़ेदार है! 🌈',
        es: '¡Los sentimientos son divertidos de explorar! 🌈',
      },
      steps: [
        { en: '👀 Look at the picture story', hi: '👀 तस्वीर की कहानी देखो', es: '👀 Mira la historia en imágenes' },
        { en: '💭 Think: how does the friend feel?', hi: '💭 सोचो: दोस्त को कैसा लग रहा है?', es: '💭 Piensa: ¿cómo se siente el amigo?' },
        { en: '👉 Tap the choice that feels kind', hi: '👉 उस चुनाव को दबाओ जो अच्छा लगे', es: '👉 Toca la opción que parece amable' },
        { en: '🌟 See what happens next!', hi: '🌟 देखो आगे क्या होता है!', es: '🌟 ¡Mira qué pasa después!' },
      ],
      cheer: {
        en: "Every feeling has a name — you're learning them all! 💜",
        hi: 'हर भावना का एक नाम होता है — तुम सब सीख रहे हो! 💜',
        es: '¡Cada sentimiento tiene un nombre — los estás aprendiendo todos! 💜',
      },
    },
    '5-7': {
      tagline: {
        en: 'Feelings have REASONS — let\'s find them! 🔍',
        hi: 'भावनाओं के कारण होते हैं — चलो ढूंढें! 🔍',
        es: '¡Los sentimientos tienen RAZONES — vamos a encontrarlas! 🔍',
      },
      steps: [
        { en: '📖 Read the short story carefully', hi: '📖 छोटी कहानी ध्यान से पढ़ो', es: '📖 Lee el cuento corto con cuidado' },
        { en: '🤔 Think about WHY the character feels that way', hi: '🤔 सोचो वह ऐसा क्यों महसूस कर रहा है', es: '🤔 Piensa por QUÉ el personaje se siente así' },
        { en: '✋ Choose what you would do in their shoes', hi: '✋ वह चुनो जो तुम उनकी जगह करते', es: '✋ Elige qué harías tú en su lugar' },
        { en: '💬 See the consequence — no choice is "wrong"!', hi: '💬 परिणाम देखो — कोई चुनाव "गलत" नहीं!', es: '💬 Ve la consecuencia — ¡ninguna elección es "incorrecta"!' },
      ],
      cheer: {
        en: 'You ARE a caring thinker — your feelings matter! 🌟',
        hi: 'तुम एक दयालु विचारक हो — तुम्हारी भावनाएं मायने रखती हैं! 🌟',
        es: '¡TÚ eres un pensador compasivo — tus sentimientos importan! 🌟',
      },
    },
    '8-10': {
      tagline: {
        en: 'Social situations get complex — you\'re ready! 💡',
        hi: 'सामाजिक परिस्थितियाँ जटिल होती हैं — तुम तैयार हो! 💡',
        es: '¡Las situaciones sociales se complican — estás listo/a! 💡',
      },
      steps: [
        { en: '📚 Read the full scenario (not just the first line!)', hi: '📚 पूरा दृश्य पढ़ो (सिर्फ पहली पंक्ति नहीं!)', es: '📚 Lee toda la situación (¡no solo la primera línea!)' },
        { en: '🧩 Notice: what does EACH person need here?', hi: '🧩 ध्यान दो: यहाँ हर व्यक्ति को क्या चाहिए?', es: '🧩 Observa: ¿qué necesita CADA persona aquí?' },
        { en: '⚖️ Pick the response that helps most people', hi: '⚖️ वह जवाब चुनो जो ज़्यादा लोगों की मदद करे', es: '⚖️ Elige la respuesta que ayuda a más personas' },
        { en: '🔄 Reflect: what would you do differently next time?', hi: '🔄 सोचो: अगली बार तुम क्या अलग करोगे?', es: '🔄 Reflexiona: ¿qué harías diferente la próxima vez?' },
      ],
      cheer: {
        en: 'You think about others — that\'s real emotional strength! 💪',
        hi: 'तुम दूसरों के बारे में सोचते हो — यह असली भावनात्मक शक्ति है! 💪',
        es: '¡Piensas en los demás — esa es la verdadera fortaleza emocional! 💪',
      },
    },
    '11-13': {
      tagline: {
        en: 'Relationships, pressure, identity — think it through 🧠',
        hi: 'रिश्ते, दबाव, पहचान — सोच-समझकर फैसला करो 🧠',
        es: 'Relaciones, presión, identidad — piénsalo bien 🧠',
      },
      steps: [
        { en: '🎭 Notice who has power in the situation', hi: '🎭 देखो इस स्थिति में किसके पास ताकत है', es: '🎭 Observa quién tiene poder en la situación' },
        { en: '🪞 Ask: what would I regret NOT doing?', hi: '🪞 पूछो: मुझे क्या न करने का पछतावा होगा?', es: '🪞 Pregúntate: ¿qué me arrepentiría de no hacer?' },
        { en: '💬 Choose the honest, kind response', hi: '💬 ईमानदार और दयालु जवाब चुनो', es: '💬 Elige la respuesta honesta y amable' },
        { en: '📝 Reflect: did your choice match your values?', hi: '📝 सोचो: क्या तुम्हारा चुनाव तुम्हारे मूल्यों से मेल खाता है?', es: '📝 Reflexiona: ¿tu elección coincidió con tus valores?' },
      ],
      cheer: {
        en: 'Knowing your values makes every tough choice clearer 🌟',
        hi: 'अपने मूल्यों को जानना हर कठिन चुनाव को स्पष्ट बनाता है 🌟',
        es: 'Conocer tus valores hace más clara cada elección difícil 🌟',
      },
    },
    '14-17': {
      tagline: {
        en: 'Advanced empathy: see it from every angle 🔭',
        hi: 'उन्नत सहानुभूति: हर कोण से देखें 🔭',
        es: 'Empatía avanzada: míralo desde todos los ángulos 🔭',
      },
      steps: [
        { en: '🌍 Read the scenario — notice cultural or systemic factors', hi: '🌍 दृश्य पढ़ो — सांस्कृतिक या प्रणालीगत कारक देखो', es: '🌍 Lee la situación — nota factores culturales o sistémicos' },
        { en: '🤝 Consider: what does consent / fairness require here?', hi: '🤝 सोचो: यहाँ सहमति / निष्पक्षता क्या मांगती है?', es: '🤝 Considera: ¿qué requiere el consentimiento / la equidad aquí?' },
        { en: '💡 Choose with long-term consequences in mind', hi: '💡 दीर्घकालिक परिणामों को ध्यान में रखकर चुनो', es: '💡 Elige teniendo en mente las consecuencias a largo plazo' },
        { en: '✍️ Reflect: how does this shape who you want to be?', hi: '✍️ सोचो: यह तुम्हें वह बनने में कैसे मदद करता है जो तुम बनना चाहते हो?', es: '✍️ Reflexiona: ¿cómo te acerca esto a quien quieres ser?' },
      ],
      cheer: {
        en: 'Your ability to hold complexity is a rare skill — keep building it 💜',
        hi: 'जटिलता को समझने की तुम्हारी क्षमता एक दुर्लभ कौशल है — इसे बढ़ाते रहो 💜',
        es: 'Tu capacidad para manejar la complejidad es una habilidad rara — sigue cultivándola 💜',
      },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Think & Feel develops emotional intelligence — the ability to recognize, understand, and respond to feelings in yourself and others. Research consistently shows EQ predicts life satisfaction more reliably than academic performance.',
      hi: 'थिंक & फील भावनात्मक बुद्धिमत्ता विकसित करता है — खुद में और दूसरों में भावनाओं को पहचानने, समझने और उनका जवाब देने की क्षमता। शोध लगातार दिखाता है कि EQ अकादमिक प्रदर्शन से ज़्यादा जीवन संतुष्टि का पूर्वानुमान लगाता है।',
      es: 'Think & Feel desarrolla la inteligencia emocional — la capacidad de reconocer, comprender y responder a los sentimientos propios y ajenos. La investigación muestra consistentemente que el EQ predice la satisfacción vital de manera más confiable que el rendimiento académico.',
    },
    whyItMatters: {
      en: 'Children who can name their emotions are dramatically better at managing them. "Name it to tame it" is a neurological reality — labelling a feeling activates the thinking brain and calms the reactive brain. Every session builds this pathway.',
      hi: 'जो बच्चे अपनी भावनाओं को नाम दे सकते हैं वे उन्हें प्रबंधित करने में काफी बेहतर होते हैं। "नाम लो तो काबू पाओ" एक न्यूरोलॉजिकल वास्तविकता है — कोई भावना लेबल करना सोचने वाले दिमाग को सक्रिय करता है और प्रतिक्रियाशील दिमाग को शांत करता है।',
      es: 'Los niños que pueden nombrar sus emociones son mucho mejores para manejarlas. "Nómbralo para domarlo" es una realidad neurológica — etiquetar un sentimiento activa el cerebro pensante y calma el cerebro reactivo.',
    },
    howToSupport: [
      {
        en: 'After a session, ask: "What did the character in the story feel?" — not "what did YOU feel" (removes pressure while building vocabulary)',
        hi: 'सत्र के बाद पूछें: "कहानी का पात्र क्या महसूस कर रहा था?" — "तुम क्या महसूस कर रहे थे" नहीं (दबाव कम करते हुए शब्दावली बनाता है)',
        es: 'Después de una sesión, pregunta: "¿Qué sentía el personaje del cuento?" — no "¿qué SENTISTE TÚ?" (reduce la presión mientras construye vocabulario)',
      },
      {
        en: 'Don\'t praise the "right" choice — praise the THINKING: "I love that you thought about how both people felt"',
        hi: '"सही" चुनाव की तारीफ न करें — सोचने की तारीफ करें: "मुझे पसंद है कि तुमने दोनों की भावनाओं के बारे में सोचा"',
        es: 'No elogies la elección "correcta" — elogia el PENSAMIENTO: "Me encanta que hayas pensado en cómo se sentían ambas personas"',
      },
      {
        en: 'Model emotional vocabulary at home: "I\'m feeling frustrated because..." shows children it\'s normal for adults to have feelings too',
        hi: 'घर पर भावनात्मक शब्दावली का मॉडल करें: "मुझे निराशा हो रही है क्योंकि..." बच्चों को दिखाता है कि वयस्कों का भी भावनाएं होना सामान्य है',
        es: 'Modela el vocabulario emocional en casa: "Me siento frustrado/a porque..." muestra a los niños que es normal que los adultos también tengan sentimientos',
      },
    ],
    conversationStarter: {
      en: '"What was the hardest choice in the story today — and why was it hard?"',
      hi: '"आज की कहानी में सबसे कठिन चुनाव कौन सा था — और वह कठिन क्यों था?"',
      es: '"¿Cuál fue la elección más difícil de la historia de hoy — y por qué fue difícil?"',
    },
    whatToExpect: {
      en: 'Over time, you\'ll notice your child start using feeling-words in everyday situations, showing more patience with others, and coming to you to talk through situations rather than just reacting. These are signs the learning is transferring to real life.',
      hi: 'समय के साथ, आप देखेंगे कि आपका बच्चा रोजमर्रा की स्थितियों में भावना-शब्दों का उपयोग करने लगेगा, दूसरों के साथ अधिक धैर्य दिखाएगा, और केवल प्रतिक्रिया देने के बजाय स्थितियों पर विचार करने के लिए आपके पास आएगा।',
      es: 'Con el tiempo, notarás que tu hijo/a comienza a usar palabras de emoción en situaciones cotidianas, muestra más paciencia con los demás y viene a hablar contigo sobre situaciones en lugar de simplemente reaccionar.',
    },
  },
};

// ── Creative Lab ──────────────────────────────────────────────────────────────

const creativeLab: ModuleInsight = {
  moduleId: 'creative-lab',
  emoji: '💡',
  title: { en: 'Creative Lab', hi: 'क्रिएटिव लैब', es: 'Laboratorio Creativo' },
  oneLiner: {
    en: 'Generate wild ideas, flip perspectives, and build something new',
    hi: 'नए विचार बनाओ, दृष्टिकोण बदलो, और कुछ नया बनाओ',
    es: 'Genera ideas increíbles, cambia perspectivas y construye algo nuevo',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Be silly — every idea counts! 🦄', hi: 'मज़ेदार बनो — हर विचार मायने रखता है! 🦄', es: '¡Sé divertido/a — ¡cada idea cuenta! 🦄' },
      steps: [
        { en: '👀 Look at the picture or object', hi: '👀 तस्वीर या वस्तु देखो', es: '👀 Mira la imagen o el objeto' },
        { en: '🧠 Think of as MANY ideas as you can', hi: '🧠 जितने ज़्यादा हो सके उतने विचार सोचो', es: '🧠 Piensa en TODAS las ideas que puedas' },
        { en: '🗣️ Say every idea — even the silly ones!', hi: '🗣️ हर विचार बताओ — चाहे वो कितना भी मज़ेदार हो!', es: '🗣️ Di cada idea — ¡incluso las tontas!' },
        { en: '🎉 More ideas = more fun!', hi: '🎉 ज़्यादा विचार = ज़्यादा मज़ा!', es: '🎉 ¡Más ideas = más diversión!' },
      ],
      cheer: { en: 'YOU are a creative thinker — your brain makes amazing things! 💡', hi: 'तुम एक रचनात्मक विचारक हो — तुम्हारा दिमाग अद्भुत चीजें बनाता है! 💡', es: '¡TÚ eres un pensador creativo — ¡tu cerebro crea cosas increíbles! 💡' },
    },
    '5-7': {
      tagline: { en: 'Mix two things to make something brand new! 🌀', hi: 'दो चीजें मिलाकर एक नई चीज़ बनाओ! 🌀', es: '¡Mezcla dos cosas para crear algo completamente nuevo! 🌀' },
      steps: [
        { en: '👁️ Look at the two ideas given', hi: '👁️ दिए गए दो विचारों को देखो', es: '👁️ Mira las dos ideas que se dan' },
        { en: '🤯 Imagine: what if they became ONE thing?', hi: '🤯 कल्पना करो: अगर वे एक चीज़ बन जाएं?', es: '🤯 Imagina: ¿y si se convirtieran en UNA cosa?' },
        { en: '✏️ Draw it in your mind or describe it', hi: '✏️ इसे मन में बनाओ या बताओ', es: '✏️ Dibújalo en tu mente o descríbelo' },
        { en: '😄 There\'s no wrong combination!', hi: '😄 कोई गलत मिश्रण नहीं होता!', es: '😄 ¡No hay combinación incorrecta!' },
      ],
      cheer: { en: 'You combine things in ways no one else does — that is real creativity! 🌟', hi: 'तुम चीजों को ऐसे जोड़ते हो जैसा कोई और नहीं करता — यही असली रचनात्मकता है! 🌟', es: '¡Combinas cosas de maneras que nadie más hace — eso es creatividad real! 🌟' },
    },
    '8-10': {
      tagline: { en: 'See it from the OTHER side 🔄', hi: 'दूसरी तरफ से देखो 🔄', es: 'Míralo desde el OTRO lado 🔄' },
      steps: [
        { en: '📖 Read the story or situation', hi: '📖 कहानी या स्थिति पढ़ो', es: '📖 Lee la historia o situación' },
        { en: '🤔 Now: who is usually the "bad guy" — and what\'s THEIR side?', hi: '🤔 अब: कौन आमतौर पर "खलनायक" है — और उनका पक्ष क्या है?', es: '🤔 Ahora: ¿quién suele ser el "malo" — y cuál es SU versión?' },
        { en: '✍️ Tell the story from that new viewpoint', hi: '✍️ उस नए दृष्टिकोण से कहानी बताओ', es: '✍️ Cuenta la historia desde ese nuevo punto de vista' },
        { en: '💡 Notice: does anything change when you flip it?', hi: '💡 ध्यान दो: जब तुम पलटते हो तो कुछ बदलता है?', es: '💡 Nota: ¿cambia algo cuando lo das vuelta?' },
      ],
      cheer: { en: 'Seeing both sides is a superpower — you are building it right now! 🦸', hi: 'दोनों पक्ष देखना एक महाशक्ति है — तुम इसे अभी बना रहे हो! 🦸', es: '¡Ver ambos lados es un superpoder — estás construyéndolo ahora mismo! 🦸' },
    },
    '11-13': {
      tagline: { en: 'First draft → better draft → best draft 🚀', hi: 'पहला मसौदा → बेहतर मसौदा → सबसे अच्छा मसौदा 🚀', es: 'Primer borrador → mejor borrador → mejor borrador 🚀' },
      steps: [
        { en: '⚡ Generate fast — don\'t judge while creating', hi: '⚡ तेज़ी से बनाओ — बनाते समय आलोचना मत करो', es: '⚡ Genera rápido — no juzgues mientras creas' },
        { en: '👓 Then look back: what could be stronger?', hi: '👓 फिर पीछे देखो: क्या और मज़बूत हो सकता है?', es: '👓 Luego mira atrás: ¿qué podría ser más poderoso?' },
        { en: '🔧 Revise ONE thing to make it better', hi: '🔧 बेहतर बनाने के लिए एक चीज़ बदलो', es: '🔧 Revisa UNA cosa para mejorarla' },
        { en: '🎯 Repeat — every V2 is already a win!', hi: '🎯 दोहराओ — हर V2 पहले से एक जीत है!', es: '🎯 Repite — ¡cada V2 ya es una victoria!' },
      ],
      cheer: { en: 'You understand that great work starts rough — that\'s wisdom 🧠', hi: 'तुम समझते हो कि अच्छा काम कच्चा शुरू होता है — यह ज्ञान है 🧠', es: 'Entiendes que el buen trabajo empieza siendo tosco — eso es sabiduría 🧠' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Creative Lab protects and strengthens your child\'s natural creative ability — generating many ideas (divergent thinking), combining unrelated concepts, seeing situations from new angles, and improving work through multiple drafts.',
      hi: 'क्रिएटिव लैब आपके बच्चे की प्राकृतिक रचनात्मक क्षमता को सुरक्षित और मजबूत करता है — कई विचार उत्पन्न करना, असंबंधित अवधारणाओं को जोड़ना, नए कोणों से देखना, और कई मसौदों के माध्यम से काम सुधारना।',
      es: 'Creative Lab protege y fortalece la capacidad creativa natural de tu hijo/a — generar muchas ideas (pensamiento divergente), combinar conceptos no relacionados, ver situaciones desde nuevos ángulos y mejorar el trabajo a través de múltiples borradores.',
    },
    whyItMatters: {
      en: 'Studies show creativity peaks at age 5 and declines significantly under standard schooling. Creative Lab actively protects this ability. Reframing (seeing both sides) is also the core mechanism of cognitive therapy — children who can reframe setbacks are measurably more resilient.',
      hi: 'अध्ययन दिखाते हैं कि रचनात्मकता 5 साल में चरम पर होती है और मानक स्कूली शिक्षा के तहत काफी कम हो जाती है। क्रिएटिव लैब इस क्षमता को सक्रिय रूप से सुरक्षित करता है।',
      es: 'Los estudios muestran que la creatividad alcanza su máximo a los 5 años y disminuye significativamente con la escolarización estándar. Creative Lab protege activamente esta capacidad.',
    },
    howToSupport: [
      {
        en: 'Play the "5 uses" game anywhere: "What are 5 other uses for this cup/spoon/sock?" — no judging, just naming. Quantity is the goal.',
        hi: '"5 उपयोग" का खेल कहीं भी खेलें: "इस कप/चम्मच/मोज़े के 5 और उपयोग क्या हैं?" — कोई निर्णय नहीं, बस नाम। मात्रा ही लक्ष्य है।',
        es: 'Juega al juego de los "5 usos" en cualquier lugar: "¿Cuáles son 5 usos para esta taza/cuchara/calcetín?" — sin juzgar, solo nombrar. La cantidad es el objetivo.',
      },
      {
        en: 'After any frustration or failure, try: "What\'s the one good thing that came out of this?" — you\'re teaching reframing in real life.',
        hi: 'किसी भी निराशा या विफलता के बाद, प्रयास करें: "इससे एक अच्छी बात क्या निकली?" — आप असल जीवन में पुनर्रूपांकन सिखा रहे हैं।',
        es: 'Después de cualquier frustración o fracaso, prueba: "¿Cuál es la única cosa buena que salió de esto?" — estás enseñando el reencuadre en la vida real.',
      },
      {
        en: 'Celebrate their PROCESS not the output: "I love how you tried three different ways!" is more powerful than "That\'s a great drawing!"',
        hi: 'उनकी प्रक्रिया का जश्न मनाएं, न कि आउटपुट का: "मुझे पसंद है कि तुमने तीन अलग-अलग तरीके आजमाए!" कहना "यह एक अच्छी ड्राइंग है" से ज़्यादा शक्तिशाली है।',
        es: 'Celebra su PROCESO no el resultado: "¡Me encanta cómo probaste tres maneras diferentes!" es más poderoso que "¡Qué buen dibujo!"',
      },
    ],
    conversationStarter: {
      en: '"If you could combine any two animals to make a new one — what would it look like and what could it do that neither can alone?"',
      hi: '"अगर तुम दो जानवर मिलाकर एक नया बना सको — वह कैसा दिखेगा और वह क्या कर सकेगा जो दोनों अकेले नहीं कर सकते?"',
      es: '"Si pudieras combinar dos animales para crear uno nuevo — ¿cómo sería y qué podría hacer que ninguno puede solo?"',
    },
    whatToExpect: {
      en: 'Over time, you\'ll notice your child approaching problems with more "what if" questions, handling criticism of their work more gracefully, and producing more original ideas without waiting for permission or validation.',
      hi: 'समय के साथ, आप देखेंगे कि आपका बच्चा समस्याओं को ज़्यादा "क्या होगा अगर" सवालों के साथ देखने लगेगा, अपने काम की आलोचना को अधिक सुंदरता से संभालेगा।',
      es: 'Con el tiempo, notarás que tu hijo/a aborda los problemas con más preguntas "¿y si...?", maneja las críticas de su trabajo con más gracia y produce ideas más originales sin esperar permiso o validación.',
    },
  },
};

// ── Focus Arena ───────────────────────────────────────────────────────────────

const focusArena: ModuleInsight = {
  moduleId: 'focus-arena',
  emoji: '🎯',
  title: { en: 'Focus Arena', hi: 'फोकस एरीना', es: 'Arena de Enfoque' },
  oneLiner: {
    en: 'Train the "start, stay, finish" brain — one challenge at a time',
    hi: '"शुरू करो, रुको, खत्म करो" वाले दिमाग को ट्रेन करो',
    es: 'Entrena el cerebro "empezar, quedarse, terminar" — un desafío a la vez',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Starting is the most important part! 🚀', hi: 'शुरू करना सबसे ज़रूरी हिस्सा है! 🚀', es: '¡Comenzar es la parte más importante! 🚀' },
      steps: [
        { en: '🎯 Look at the challenge — what\'s the FIRST tiny step?', hi: '🎯 चुनौती देखो — पहला छोटा कदम क्या है?', es: '🎯 Mira el desafío — ¿cuál es el PRIMER pequeño paso?' },
        { en: '✋ Do just that ONE step', hi: '✋ बस वही एक कदम करो', es: '✋ Haz solo ESE un paso' },
        { en: '⭐ You started — that is already amazing!', hi: '⭐ तुमने शुरू किया — यह पहले से ही अद्भुत है!', es: '⭐ ¡Empezaste — eso ya es increíble!' },
        { en: '🏁 Keep going one step at a time', hi: '🏁 एक-एक कदम आगे बढ़ते रहो', es: '🏁 Sigue avanzando un paso a la vez' },
      ],
      cheer: { en: 'You ARE someone who starts things — and that\'s everything! 🌟', hi: 'तुम वह हो जो चीजें शुरू करता है — और यही सब कुछ है! 🌟', es: '¡TÚ eres alguien que empieza las cosas — y eso lo es todo! 🌟' },
    },
    '5-7': {
      tagline: { en: 'Stay focused — you can do it! 🎯', hi: 'ध्यान दो — तुम कर सकते हो! 🎯', es: '¡Mantén el enfoque — puedes hacerlo! 🎯' },
      steps: [
        { en: '👀 Read what you need to finish', hi: '👀 पढ़ो क्या पूरा करना है', es: '👀 Lee qué necesitas terminar' },
        { en: '⏱️ The timer helps you — watch it, don\'t race it', hi: '⏱️ टाइमर तुम्हारी मदद करता है — देखो, दौड़ो मत', es: '⏱️ El temporizador te ayuda — obsérvalo, no compitas con él' },
        { en: '😤 If something distracts you — notice it, then come back', hi: '😤 अगर कुछ ध्यान भटकाए — उसे देखो, फिर वापस आओ', es: '😤 Si algo te distrae — nótalo y vuelve' },
        { en: '🏆 Finishing = you win, no matter what!', hi: '🏆 खत्म करना = तुम जीतते हो, चाहे कुछ भी हो!', es: '🏆 ¡Terminar = ganas, sin importar qué!' },
      ],
      cheer: { en: 'You ARE a focuser — your brain is getting stronger every time! 💪', hi: 'तुम एक ध्यान देने वाले हो — हर बार तुम्हारा दिमाग मजबूत होता है! 💪', es: '¡TÚ eres alguien que se concentra — ¡tu cerebro se fortalece cada vez! 💪' },
    },
    '8-10': {
      tagline: { en: 'Plan → Do → Finish → Show ✅', hi: 'योजना बनाओ → करो → खत्म करो → दिखाओ ✅', es: 'Planifica → Haz → Termina → Muestra ✅' },
      steps: [
        { en: '📋 Read the whole task before starting (planning saves time!)', hi: '📋 शुरू करने से पहले पूरा काम पढ़ो (योजना समय बचाती है!)', es: '📋 Lee toda la tarea antes de empezar (¡planificar ahorra tiempo!)' },
        { en: '⏰ Guess: how long will this take? (then check!)', hi: '⏰ अनुमान लगाओ: इसमें कितना समय लगेगा? (फिर जाँचो!)', es: '⏰ Adivina: ¿cuánto tardará esto? (¡luego comprueba!)' },
        { en: '✅ Do each step in order', hi: '✅ हर कदम क्रम से करो', es: '✅ Haz cada paso en orden' },
        { en: '📣 Present it — even just to yourself', hi: '📣 इसे दिखाओ — भले ही सिर्फ खुद को', es: '📣 Preséntalo — aunque sea solo para ti' },
      ],
      cheer: { en: 'People who finish things change the world — you are becoming one! 🌍', hi: 'जो लोग चीजें खत्म करते हैं वे दुनिया बदलते हैं — तुम वैसे बन रहे हो! 🌍', es: '¡Las personas que terminan las cosas cambian el mundo — estás convirtiéndote en una! 🌍' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Focus Arena trains executive functions — the brain\'s management system: starting tasks, sustaining attention, overriding impulses, switching strategies, and following through to completion. These skills are more predictive of school and life success than IQ.',
      hi: 'फोकस एरीना एग्जीक्यूटिव फंक्शन को ट्रेन करता है — दिमाग की प्रबंधन प्रणाली: कार्य शुरू करना, ध्यान बनाए रखना, आवेगों को नियंत्रित करना, रणनीतियाँ बदलना, और काम पूरा करना।',
      es: 'Focus Arena entrena las funciones ejecutivas — el sistema de gestión del cerebro: iniciar tareas, mantener la atención, controlar impulsos, cambiar estrategias y llevar las cosas a su conclusión.',
    },
    whyItMatters: {
      en: 'The famous "marshmallow test" (delaying gratification) predicts outcomes across health, academic achievement, and financial stability decades later. These executive functions are trainable muscles — they are not fixed traits. The critical window is ages 4-12.',
      hi: 'प्रसिद्ध "मार्शमैलो टेस्ट" (संतुष्टि में देरी) दशकों बाद स्वास्थ्य, शैक्षणिक उपलब्धि और वित्तीय स्थिरता में परिणामों का पूर्वानुमान लगाता है।',
      es: 'El famoso "test del malvavisco" (retrasar la gratificación) predice resultados en salud, logro académico y estabilidad financiera décadas después.',
    },
    howToSupport: [
      {
        en: 'Before any task your child resists, help them find the SMALLEST possible first action: "Open the book" not "do your homework". Starting is the hardest part.',
        hi: 'किसी भी काम से पहले जो आपका बच्चा टालता है, सबसे छोटा पहला कदम खोजने में मदद करें: "किताब खोलो" न कि "होमवर्क करो"। शुरू करना सबसे कठिन हिस्सा है।',
        es: 'Antes de cualquier tarea que tu hijo/a evite, ayúdalo a encontrar la PRIMERA acción más pequeña posible: "Abre el libro", no "haz la tarea". Empezar es la parte más difícil.',
      },
      {
        en: 'For ages 8+: before a task, ask "how long do you think this will take?" — then both of you check the actual time. The gap between guess and reality is the lesson, not a failure.',
        hi: '8+ के लिए: किसी काम से पहले पूछें "तुम्हें लगता है इसमें कितना समय लगेगा?" — फिर दोनों वास्तविक समय जाँचें। अनुमान और वास्तविकता के बीच का अंतर पाठ है, विफलता नहीं।',
        es: 'Para mayores de 8 años: antes de una tarea, pregunta "¿cuánto crees que tardará?" — luego ambos comprueban el tiempo real. La diferencia entre la estimación y la realidad es la lección, no un fracaso.',
      },
      {
        en: 'Celebrate finishing, not perfecting: "You finished that — that\'s the important thing" — done and shown is always better than perfect and hidden.',
        hi: 'खत्म करने का जश्न मनाएं, परफेक्ट करने का नहीं: "तुमने यह पूरा किया — यही मायने रखता है" — खत्म और दिखाया गया हमेशा परफेक्ट और छुपाए गए से बेहतर है।',
        es: 'Celebra terminar, no perfeccionar: "Terminaste eso — eso es lo importante" — terminado y mostrado siempre es mejor que perfecto y oculto.',
      },
    ],
    conversationStarter: {
      en: '"What\'s one thing you started today that you\'re glad you didn\'t give up on?"',
      hi: '"एक चीज़ क्या है जो तुमने आज शुरू की और तुम खुश हो कि तुमने हार नहीं मानी?"',
      es: '"¿Cuál es una cosa que empezaste hoy de la que te alegras de no haber abandonado?"',
    },
    whatToExpect: {
      en: 'You\'ll notice your child beginning tasks with less negotiation, sustaining focus slightly longer each week, and more willingly showing their (imperfect) work rather than hiding it. These changes happen gradually — the brain is literally rewiring.',
      hi: 'आप देखेंगे कि आपका बच्चा कम बातचीत के साथ काम शुरू करने लगेगा, हर हफ्ते थोड़ा लंबे समय तक ध्यान रखेगा, और अपना (अपूर्ण) काम छुपाने के बजाय दिखाने लगेगा।',
      es: 'Notarás que tu hijo/a comienza las tareas con menos negociación, mantiene el enfoque un poco más cada semana y muestra más voluntariamente su trabajo (imperfecto) en lugar de ocultarlo.',
    },
  },
};

// ── Quest Builder ─────────────────────────────────────────────────────────────

const questBuilder: ModuleInsight = {
  moduleId: 'quest-builder',
  emoji: '🗺️',
  title: { en: 'Quest Builder', hi: 'क्वेस्ट बिल्डर', es: 'Constructor de Aventuras' },
  oneLiner: {
    en: 'Multi-step adventures that use ALL your thinking skills together',
    hi: 'बहु-चरण की रोमांचक यात्राएं जो तुम्हारी सभी सोच की क्षमताओं का उपयोग करती हैं',
    es: 'Aventuras de múltiples pasos que usan TODAS tus habilidades de pensamiento juntas',
  },
  childContent: {
    '5-7': {
      tagline: { en: 'Every big problem has steps — let\'s find them! 🗺️', hi: 'हर बड़ी समस्या के कदम होते हैं — चलो ढूंढें! 🗺️', es: '¡Todo gran problema tiene pasos — vamos a encontrarlos! 🗺️' },
      steps: [
        { en: '📖 Read the quest — what problem needs solving?', hi: '📖 क्वेस्ट पढ़ो — कौन सी समस्या हल करनी है?', es: '📖 Lee la aventura — ¿qué problema hay que resolver?' },
        { en: '🎯 Focus on THIS phase — one thing at a time', hi: '🎯 इस चरण पर ध्यान दो — एक बार में एक चीज़', es: '🎯 Concéntrate en ESTA fase — una cosa a la vez' },
        { en: '✅ Finish the phase to move the story forward', hi: '✅ कहानी आगे बढ़ाने के लिए चरण पूरा करो', es: '✅ Termina la fase para avanzar en la historia' },
        { en: '🏁 At the end — you solved a real problem!', hi: '🏁 अंत में — तुमने एक असली समस्या हल की!', es: '🏁 ¡Al final — resolviste un problema real!' },
      ],
      cheer: { en: 'You ARE a problem-solver — real problems need real thinkers like you! 🦸', hi: 'तुम एक समस्या-समाधानकर्ता हो — असली समस्याओं को तुम जैसे असली विचारकों की जरूरत है! 🦸', es: '¡TÚ eres un solucionador de problemas — los problemas reales necesitan pensadores reales como tú! 🦸' },
    },
    '8-10': {
      tagline: { en: 'Feel it → Think it → Plan it → Do it 🧠', hi: 'महसूस करो → सोचो → योजना बनाओ → करो 🧠', es: 'Siéntelo → Piénsalo → Planifícalo → Hazlo 🧠' },
      steps: [
        { en: '💜 Phase 1 might ask: how does the character feel? (EQ)', hi: '💜 चरण 1 पूछ सकता है: पात्र कैसा महसूस करता है? (EQ)', es: '💜 Fase 1 podría preguntar: ¿cómo se siente el personaje? (EQ)' },
        { en: '🧩 Phase 2 might ask: what\'s the logical solution? (LOGIC)', hi: '🧩 चरण 2 पूछ सकता है: तार्किक समाधान क्या है? (LOGIC)', es: '🧩 Fase 2 podría preguntar: ¿cuál es la solución lógica? (LOGIC)' },
        { en: '💡 Phase 3: how would YOU approach it creatively? (CREATIVITY)', hi: '💡 चरण 3: तुम इसे रचनात्मक रूप से कैसे करोगे? (CREATIVITY)', es: '💡 Fase 3: ¿cómo lo enfocarías creativamente? (CREATIVITY)' },
        { en: '🎯 Phase 4: make a plan and present it! (EXEC)', hi: '🎯 चरण 4: एक योजना बनाओ और प्रस्तुत करो! (EXEC)', es: '🎯 Fase 4: ¡haz un plan y preséntalo! (EXEC)' },
      ],
      cheer: { en: 'You just used your whole brain on one real problem — that\'s rare and powerful! 🌟', hi: 'तुमने अभी एक असली समस्या पर अपने पूरे दिमाग का उपयोग किया — यह दुर्लभ और शक्तिशाली है! 🌟', es: '¡Acabas de usar todo tu cerebro en un problema real — eso es raro y poderoso! 🌟' },
    },
    '11-13': {
      tagline: { en: 'Real life needs ALL 4 skills — use them together 🔗', hi: 'असली जीवन को सभी 4 कौशलों की जरूरत है — उन्हें एक साथ उपयोग करो 🔗', es: 'La vida real necesita LAS 4 habilidades — úsalas juntas 🔗' },
      steps: [
        { en: '🗺️ Read the full quest brief before deciding anything', hi: '🗺️ कुछ भी तय करने से पहले पूरा क्वेस्ट ब्रीफ पढ़ो', es: '🗺️ Lee el resumen completo de la aventura antes de decidir nada' },
        { en: '🔀 Notice which phase needs which skill', hi: '🔀 ध्यान दो कौन से चरण को कौन से कौशल की जरूरत है', es: '🔀 Observa qué fase necesita qué habilidad' },
        { en: '💪 Each phase resumes where you left off — your progress is saved', hi: '💪 हर चरण वहाँ से शुरू होता है जहाँ तुमने छोड़ा था — तुम्हारी प्रगति सुरक्षित है', es: '💪 Cada fase continúa donde lo dejaste — tu progreso está guardado' },
        { en: '🎤 The final phase is always: present your thinking', hi: '🎤 अंतिम चरण हमेशा होता है: अपनी सोच प्रस्तुत करो', es: '🎤 La fase final siempre es: presenta tu forma de pensar' },
      ],
      cheer: { en: 'You are becoming someone who can handle real complexity — that is rare! 💡', hi: 'तुम वह बन रहे हो जो असली जटिलता को संभाल सकता है — यह दुर्लभ है! 💡', es: '¡Estás convirtiéndote en alguien que puede manejar la complejidad real — eso es poco común! 💡' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Quest Builder is the integration module — it combines skills from emotional awareness, logical reasoning, creative thinking, and planning into multi-phase story challenges that mirror real-world problems.',
      hi: 'क्वेस्ट बिल्डर एकीकरण मॉड्यूल है — यह भावनात्मक जागरूकता, तार्किक तर्क, रचनात्मक सोच और योजना बनाने के कौशलों को बहु-चरण कहानी चुनौतियों में जोड़ता है।',
      es: 'Quest Builder es el módulo de integración — combina habilidades de conciencia emocional, razonamiento lógico, pensamiento creativo y planificación en desafíos narrativos de múltiples fases que reflejan problemas del mundo real.',
    },
    whyItMatters: {
      en: 'Real problems — a friendship conflict, a school project, a family decision — never come with a label saying "this is an empathy problem" or "this is a planning problem." Quest Builder trains the brain to recognize which skill a situation calls for.',
      hi: 'असली समस्याएं — दोस्ती का टकराव, स्कूल प्रोजेक्ट, परिवार का फैसला — कभी "यह सहानुभूति की समस्या है" का लेबल लेकर नहीं आतीं। क्वेस्ट बिल्डर दिमाग को यह पहचानने के लिए ट्रेन करता है।',
      es: 'Los problemas reales — un conflicto de amistad, un proyecto escolar, una decisión familiar — nunca vienen con una etiqueta que diga "este es un problema de empatía". Quest Builder entrena al cerebro para reconocer qué habilidad necesita cada situación.',
    },
    howToSupport: [
      {
        en: 'When your child encounters a real problem, help them identify what KIND of thinking it needs: "Does this need feelings-thinking, plan-thinking, or idea-thinking?"',
        hi: 'जब आपका बच्चा एक असली समस्या का सामना करे, तो उन्हें पहचानने में मदद करें कि इसे किस प्रकार की सोच की जरूरत है: "क्या इसे भावना-सोच, योजना-सोच, या विचार-सोच की जरूरत है?"',
        es: 'Cuando tu hijo/a se enfrente a un problema real, ayúdalo a identificar qué TIPO de pensamiento necesita: "¿Esto necesita pensamiento-sentimientos, pensamiento-plan o pensamiento-ideas?"',
      },
      {
        en: 'Ask about the quest after a session: "What was the hardest phase — and which kind of thinking did it need?" This builds metacognition.',
        hi: 'सत्र के बाद क्वेस्ट के बारे में पूछें: "सबसे कठिन चरण कौन सा था — और इसे किस प्रकार की सोच की जरूरत थी?" यह मेटाकॉग्निशन बनाता है।',
        es: 'Pregunta sobre la aventura después de la sesión: "¿Cuál fue la fase más difícil — y qué tipo de pensamiento necesitaba?" Esto construye metacognición.',
      },
      {
        en: 'Family "mini-quest": "We have 2 hours and we want to [goal]. Let\'s each suggest one creative idea, then plan the steps together." You\'re building the same skill in real life.',
        hi: 'पारिवारिक "मिनी-क्वेस्ट": "हमारे पास 2 घंटे हैं और हम [लक्ष्य] चाहते हैं। चलो हर कोई एक रचनात्मक विचार सुझाए, फिर एक साथ कदम योजना बनाएं।"',
        es: '"Mini-aventura" familiar: "Tenemos 2 horas y queremos [objetivo]. Cada uno sugiere una idea creativa, luego planeamos los pasos juntos." Estás construyendo la misma habilidad en la vida real.',
      },
    ],
    conversationStarter: {
      en: '"Tell me about the quest — which part needed the most different kind of thinking, and why?"',
      hi: '"मुझे क्वेस्ट के बारे में बताओ — किस हिस्से में सबसे अलग सोच की जरूरत थी, और क्यों?"',
      es: '"Cuéntame sobre la aventura — ¿qué parte necesitó el tipo de pensamiento más diferente, y por qué?"',
    },
    whatToExpect: {
      en: 'Children who play Quest Builder regularly start to approach real-life challenges with a "what phase is this?" mindset — identifying whether a situation calls for empathy, planning, creativity, or focus before jumping in.',
      hi: 'जो बच्चे नियमित रूप से क्वेस्ट बिल्डर खेलते हैं वे असली चुनौतियों को "यह कौन सा चरण है?" मानसिकता के साथ देखने लगते हैं।',
      es: 'Los niños que juegan regularmente a Quest Builder comienzan a abordar los desafíos de la vida real con una mentalidad de "¿qué fase es esta?" — identificando si la situación requiere empatía, planificación, creatividad o enfoque.',
    },
  },
};

// ── Logic Detectives ──────────────────────────────────────────────────────────

const logicDetectives: ModuleInsight = {
  moduleId: 'logic-detectives',
  emoji: '🔍',
  title: { en: 'Logic Detectives', hi: 'लॉजिक डिटेक्टिव्स', es: 'Detectives de Lógica' },
  oneLiner: {
    en: 'Spot patterns, follow clues, and reason your way to any answer',
    hi: 'पैटर्न देखो, सुराग खोजो, और हर जवाब तक तर्क से पहुँचो',
    es: 'Detecta patrones, sigue pistas y razona tu camino hacia cualquier respuesta',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Can you find the pattern? 🌟', hi: 'क्या तुम पैटर्न ढूंढ सकते हो? 🌟', es: '¿Puedes encontrar el patrón? 🌟' },
      steps: [
        { en: '👀 Look at the pictures carefully', hi: '👀 तस्वीरें ध्यान से देखो', es: '👀 Mira las imágenes con cuidado' },
        { en: '🔄 What comes again and again?', hi: '🔄 क्या बार-बार आता है?', es: '🔄 ¿Qué se repite una y otra vez?' },
        { en: '🤔 What should come NEXT?', hi: '🤔 आगे क्या आना चाहिए?', es: '🤔 ¿Qué debería venir DESPUÉS?' },
        { en: '👆 Point to your answer!', hi: '👆 अपना जवाब बताओ!', es: '👆 ¡Señala tu respuesta!' },
      ],
      cheer: { en: 'You ARE a pattern-finder — your brain loves puzzles! 🧩', hi: 'तुम एक पैटर्न खोजने वाले हो — तुम्हारे दिमाग को पहेलियाँ पसंद हैं! 🧩', es: '¡TÚ eres un buscador de patrones — ¡a tu cerebro le encantan los puzzles! 🧩' },
    },
    '5-7': {
      tagline: { en: 'Think like a detective — find the clues! 🕵️', hi: 'जासूस की तरह सोचो — सुराग ढूंढो! 🕵️', es: '¡Piensa como un detective — encuentra las pistas! 🕵️' },
      steps: [
        { en: '🔍 Read the clues one by one', hi: '🔍 एक-एक करके सुराग पढ़ो', es: '🔍 Lee las pistas una por una' },
        { en: '🧮 What does each clue tell you?', hi: '🧮 हर सुराग तुम्हें क्या बताता है?', es: '🧮 ¿Qué te dice cada pista?' },
        { en: '🤝 Put them together — what do ALL the clues point to?', hi: '🤝 उन्हें जोड़ो — सभी सुराग किस ओर इशारा करते हैं?', es: '🤝 Únelas — ¿a qué apuntan TODAS las pistas?' },
        { en: '🎙️ Say your answer out loud — detectives always explain!', hi: '🎙️ अपना जवाब ज़ोर से बोलो — जासूस हमेशा समझाते हैं!', es: '🎙️ Di tu respuesta en voz alta — ¡los detectives siempre explican!' },
      ],
      cheer: { en: 'You ARE a careful thinker — evidence always leads somewhere! 🔎', hi: 'तुम एक सावधान विचारक हो — सबूत हमेशा कहीं न कहीं ले जाते हैं! 🔎', es: '¡TÚ eres un pensador cuidadoso — la evidencia siempre lleva a algún lugar! 🔎' },
    },
    '8-10': {
      tagline: { en: 'Find the flaw, test your idea, prove it 🧪', hi: 'खामी खोजो, अपना विचार परखो, साबित करो 🧪', es: 'Encuentra el fallo, prueba tu idea, demuéstrala 🧪' },
      steps: [
        { en: '📜 Read the scenario — what claim is being made?', hi: '📜 दृश्य पढ़ो — कौन सा दावा किया जा रहा है?', es: '📜 Lee el escenario — ¿qué afirmación se está haciendo?' },
        { en: '❓ What evidence supports it? What contradicts it?', hi: '❓ इसे कौन से सबूत समर्थन देते हैं? क्या विरोधाभास करता है?', es: '❓ ¿Qué evidencia lo apoya? ¿Qué lo contradice?' },
        { en: '🔬 What would you need to know to be sure?', hi: '🔬 निश्चित होने के लिए तुम्हें क्या जानना होगा?', es: '🔬 ¿Qué necesitarías saber para estar seguro/a?' },
        { en: '✅ State your conclusion AND your reason', hi: '✅ अपना निष्कर्ष और अपना कारण बताओ', es: '✅ Indica tu conclusión Y tu razón' },
      ],
      cheer: { en: 'You question assumptions — that is the beginning of every discovery! ⚗️', hi: 'तुम धारणाओं पर सवाल उठाते हो — यही हर खोज की शुरुआत है! ⚗️', es: '¡Cuestionas los supuestos — ese es el comienzo de todo descubrimiento! ⚗️' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Logic Detectives develops reasoning across 18 thinking skills including pattern recognition, cause-and-effect reasoning, classification, hypothesis testing, analogy, argument evaluation, and deductive logic.',
      hi: 'लॉजिक डिटेक्टिव्स 18 सोच कौशलों में तर्क विकसित करता है जिसमें पैटर्न पहचानना, कारण-परिणाम तर्क, वर्गीकरण, परिकल्पना परीक्षण, सादृश्य, तर्क मूल्यांकन और कटौती तर्क शामिल हैं।',
      es: 'Logic Detectives desarrolla el razonamiento en 18 habilidades de pensamiento que incluyen reconocimiento de patrones, razonamiento causa-efecto, clasificación, prueba de hipótesis, analogía y evaluación de argumentos.',
    },
    whyItMatters: {
      en: 'Critical thinking is the skill that distinguishes people who get used from people who drive change. Children who can evaluate evidence, spot assumptions, and reason from principles are far harder to manipulate — and far more capable of solving novel problems.',
      hi: 'आलोचनात्मक सोच वह कौशल है जो उन लोगों को अलग करती है जिनका उपयोग किया जाता है उन लोगों से जो बदलाव लाते हैं।',
      es: 'El pensamiento crítico es la habilidad que distingue a las personas que son utilizadas de las que impulsan el cambio.',
    },
    howToSupport: [
      {
        en: '"Spot the pattern" game: anywhere you see a repeat (tiles, music, words) ask "what\'s the rule here?" — shows that logic is everywhere, not just in textbooks.',
        hi: '"पैटर्न खोजो" का खेल: जहाँ भी आप दोहराव देखें (टाइल, संगीत, शब्द) पूछें "यहाँ नियम क्या है?" — दिखाता है कि तर्क हर जगह है।',
        es: 'Juego de "detectar el patrón": donde veas una repetición (baldosas, música, palabras) pregunta "¿cuál es la regla aquí?" — muestra que la lógica está en todas partes.',
      },
      {
        en: 'When your child states something as fact, gently ask "How do you know that?" — not to challenge them but to practice evidence-based thinking.',
        hi: 'जब आपका बच्चा कुछ तथ्य बताए, तो धीरे से पूछें "तुम्हें यह कैसे पता?" — उन्हें चुनौती देने के लिए नहीं बल्कि साक्ष्य-आधारित सोच का अभ्यास करने के लिए।',
        es: 'Cuando tu hijo/a afirme algo como un hecho, pregunta amablemente "¿Cómo sabes eso?" — no para desafiarlo sino para practicar el pensamiento basado en evidencia.',
      },
    ],
    conversationStarter: {
      en: '"What\'s one thing you thought was true today — and then found out you were wrong? What changed your mind?"',
      hi: '"एक बात क्या है जो तुम आज सही समझते थे — और फिर पता चला कि गलत थे? तुम्हारा मन क्या बदला?"',
      es: '"¿Qué es una cosa que creías verdadera hoy — y luego descubriste que estabas equivocado/a? ¿Qué cambió tu mente?"',
    },
    whatToExpect: {
      en: 'Your child will begin asking "why?" and "how do you know?" more often — even to you. This is the skill working. Embrace it as a sign of growth, not defiance.',
      hi: 'आपका बच्चा "क्यों?" और "तुम्हें कैसे पता?" ज़्यादा बार पूछने लगेगा — यहाँ तक कि आपसे भी। यह कौशल काम कर रहा है।',
      es: 'Tu hijo/a comenzará a preguntar "¿por qué?" y "¿cómo lo sabes?" con más frecuencia — incluso a ti. Esto es la habilidad funcionando. Acéptalo como una señal de crecimiento.',
    },
  },
};

// ── Clock Master ──────────────────────────────────────────────────────────────

const clockMaster: ModuleInsight = {
  moduleId: 'clock-master',
  emoji: '🕐',
  title: { en: 'Clock Master', hi: 'क्लॉक मास्टर', es: 'Maestro del Reloj' },
  oneLiner: {
    en: 'Read clocks, understand time, and connect it to your daily world',
    hi: 'घड़ी पढ़ो, समय समझो, और इसे अपनी दुनिया से जोड़ो',
    es: 'Lee relojes, entiende el tiempo y conéctalo a tu mundo diario',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'The clock tells stories — let\'s read them! ⏰', hi: 'घड़ी कहानियाँ सुनाती है — चलो पढ़ते हैं! ⏰', es: '¡El reloj cuenta historias — vamos a leerlas! ⏰' },
      steps: [
        { en: '🕐 Look at the clock — where is the BIG hand?', hi: '🕐 घड़ी देखो — बड़ी सुई कहाँ है?', es: '🕐 Mira el reloj — ¿dónde está el GRAN puntero?' },
        { en: '🔵 The big hand points to the minutes', hi: '🔵 बड़ी सुई मिनटों की तरफ इशारा करती है', es: '🔵 El gran puntero señala los minutos' },
        { en: '🔴 The small hand points to the hour', hi: '🔴 छोटी सुई घंटों की तरफ इशारा करती है', es: '🔴 El pequeño puntero señala la hora' },
        { en: '✅ Say the time out loud — you can do it!', hi: '✅ समय ज़ोर से बोलो — तुम कर सकते हो!', es: '✅ ¡Di la hora en voz alta — puedes hacerlo!' },
      ],
      cheer: { en: 'You ARE a time reader — every clock has a secret for you! 🌟', hi: 'तुम एक समय पढ़ने वाले हो — हर घड़ी में तुम्हारे लिए एक राज़ है! 🌟', es: '¡TÚ eres un lector del tiempo — ¡cada reloj tiene un secreto para ti! 🌟' },
    },
    '5-7': {
      tagline: { en: 'Master "quarter past", "half past" and more! ⏱️', hi: '"सवा", "आधा" और और भी पर महारत हासिल करो! ⏱️', es: '¡Domina "cuarto pasado", "media" y más! ⏱️' },
      steps: [
        { en: '👁️ Look at where BOTH hands point', hi: '👁️ देखो दोनों सुइयाँ कहाँ इशारा करती हैं', es: '👁️ Mira adónde apuntan AMBOS punteros' },
        { en: '🔢 Count the minutes if unsure (5, 10, 15...)', hi: '🔢 अगर यकीन न हो तो मिनट गिनो (5, 10, 15...)', es: '🔢 Cuenta los minutos si no estás seguro (5, 10, 15...)' },
        { en: '🔊 Say it using words: "quarter past 3" or "half past 7"', hi: '🔊 शब्दों में बोलो: "सवा तीन" या "साढ़े सात"', es: '🔊 Dilo con palabras: "cuarto pasada las 3" o "las 7 y media"' },
        { en: '🎯 Check: does your answer make sense in the day?', hi: '🎯 जाँचो: क्या तुम्हारा जवाब दिन में मायने रखता है?', es: '🎯 Comprueba: ¿tiene sentido tu respuesta en el día?' },
      ],
      cheer: { en: 'Every clock speaks to you now — you are a time master! ⏰', hi: 'अब हर घड़ी तुमसे बात करती है — तुम एक समय मास्टर हो! ⏰', es: '¡Ahora cada reloj te habla — eres un maestro del tiempo! ⏰' },
    },
    '8-10': {
      tagline: { en: 'Time is everywhere — digital, analog, and real life 🌍', hi: 'समय हर जगह है — डिजिटल, एनालॉग, और असली जीवन 🌍', es: 'El tiempo está en todas partes — digital, analógico y vida real 🌍' },
      steps: [
        { en: '🕰️ Read the analog AND digital time', hi: '🕰️ एनालॉग और डिजिटल समय दोनों पढ़ो', es: '🕰️ Lee la hora analógica Y digital' },
        { en: '🔄 Convert between the two formats', hi: '🔄 दोनों प्रारूपों के बीच बदलो', es: '🔄 Convierte entre los dos formatos' },
        { en: '📅 Connect it to real life: "This is when school starts"', hi: '📅 असली जीवन से जोड़ो: "यह वह समय है जब स्कूल शुरू होता है"', es: '📅 Conéctalo a la vida real: "Esto es cuando empieza la escuela"' },
        { en: '⏳ Calculate: how long from now until...?', hi: '⏳ गणना करो: अभी से... तक कितना समय?', es: '⏳ Calcula: ¿cuánto tiempo falta hasta...?' },
      ],
      cheer: { en: 'You understand time — now you can plan your whole day! 📅', hi: 'तुम समय समझते हो — अब तुम अपना पूरा दिन योजना बना सकते हो! 📅', es: '¡Entiendes el tiempo — ahora puedes planificar todo tu día! 📅' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Clock Master teaches time reading across analog, digital, and Roman numeral formats, while connecting temporal concepts (quarter past, half past, 24-hour time) to real-life scheduling and planning.',
      hi: 'क्लॉक मास्टर एनालॉग, डिजिटल और रोमन अंकों के प्रारूपों में समय पढ़ना सिखाता है, साथ ही असली जीवन की कार्यक्रम और योजना से जोड़ता है।',
      es: 'Clock Master enseña a leer el tiempo en formatos analógico, digital y de números romanos, conectando conceptos temporales (cuarto pasado, media) con la planificación de la vida real.',
    },
    whyItMatters: {
      en: 'Time literacy is more than clock-reading — it\'s the foundation of self-management. Children who understand time can make and keep commitments, estimate how long activities take, and plan their day independently.',
      hi: 'समय साक्षरता केवल घड़ी पढ़ने से अधिक है — यह आत्म-प्रबंधन की नींव है। जो बच्चे समय समझते हैं वे वादे कर सकते हैं और निभा सकते हैं।',
      es: 'La alfabetización temporal es más que leer relojes — es la base de la autogestión. Los niños que entienden el tiempo pueden hacer y mantener compromisos.',
    },
    howToSupport: [
      {
        en: 'Point to real clocks throughout the day: "What time does the clock say?" — connects learning to actual life.',
        hi: 'दिन भर असली घड़ियों की ओर इशारा करें: "घड़ी में क्या समय है?" — सीखने को वास्तविक जीवन से जोड़ता है।',
        es: 'Señala relojes reales a lo largo del día: "¿Qué hora dice el reloj?" — conecta el aprendizaje a la vida real.',
      },
      {
        en: 'Make time concrete: "School starts in 15 minutes — that\'s like 3 songs on the radio" or "Dinner is in half an hour — that\'s 30 minutes."',
        hi: 'समय को ठोस बनाएं: "स्कूल 15 मिनट में शुरू होता है — यह रेडियो पर 3 गानों जैसा है" या "खाना आधे घंटे में है — यह 30 मिनट है।"',
        es: 'Haz el tiempo concreto: "La escuela empieza en 15 minutos — eso es como 3 canciones en la radio".',
      },
    ],
    conversationStarter: {
      en: '"If you had to plan our perfect Saturday from morning to night — what time would everything start?"',
      hi: '"अगर तुम्हें सुबह से रात तक हमारा परफेक्ट शनिवार योजना बनानी हो — सब कुछ किस समय शुरू होगा?"',
      es: '"Si tuvieras que planificar nuestro sábado perfecto de mañana a noche — ¿a qué hora empezaría todo?"',
    },
    whatToExpect: {
      en: 'Children move from needing to count every tick of a clock to instantly reading both analog and digital formats. They begin connecting time to real-life context — "that\'s when my favourite show is" — which is the application stage that shows real learning has happened.',
      hi: 'बच्चे घड़ी की हर टिक गिनने से तुरंत एनालॉग और डिजिटल दोनों प्रारूपों को पढ़ने की ओर जाते हैं।',
      es: 'Los niños pasan de necesitar contar cada tic del reloj a leer instantáneamente los formatos analógico y digital.',
    },
  },
};

// ── Hora Española ─────────────────────────────────────────────────────────────

const horaEspanola: ModuleInsight = {
  moduleId: 'hora-espanola',
  emoji: '🕐🇪🇸',
  title: { en: 'Hora Española', hi: 'होरा एस्पान्योला', es: 'Hora Española' },
  oneLiner: {
    en: 'Learn to tell the time in Spanish using a real moving clock',
    hi: 'एक असली चलती घड़ी से स्पेनिश में समय बताना सीखो',
    es: 'Aprende a decir la hora en español usando un reloj que se mueve de verdad',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Move the clock hands — say it in Spanish! 🕐', hi: 'घड़ी की सुइयाँ घुमाओ — स्पेनिश में बोलो! 🕐', es: '¡Mueve las agujas del reloj — dilo en español! 🕐' },
      steps: [
        { en: '👀 Look at the clock on your screen', hi: '👀 अपनी स्क्रीन पर घड़ी देखो', es: '👀 Mira el reloj en tu pantalla' },
        { en: '👉 Drag the hands to show the time asked', hi: '👉 पूछे गए समय को दिखाने के लिए सुइयाँ खींचो', es: '👉 Arrastra las agujas para mostrar la hora que se pide' },
        { en: '🔊 Listen to how it sounds in Spanish', hi: '🔊 सुनो यह स्पेनिश में कैसे सुनाई देता है', es: '🔊 Escucha cómo suena en español' },
        { en: '⭐ Try the next one!', hi: '⭐ अगला करो!', es: '⭐ ¡Prueba el siguiente!' },
      ],
      cheer: { en: 'YOU are a Spanish time explorer — keep going! 🌟', hi: 'तुम एक स्पेनिश समय खोजकर्ता हो — आगे बढ़ते रहो! 🌟', es: '¡TÚ eres un explorador del tiempo en español — sigue adelante! 🌟' },
    },
    '5-7': {
      tagline: { en: 'Say "las tres" and "las siete" like a pro! 🗣️', hi: '"लास त्रेस" और "लास सिएते" एक प्रो की तरह बोलो! 🗣️', es: '¡Di "las tres" y "las siete" como un profesional! 🗣️' },
      steps: [
        { en: '👁️ Look at the clock question carefully', hi: '👁️ घड़ी का सवाल ध्यान से देखो', es: '👁️ Mira la pregunta del reloj con cuidado' },
        { en: '🕐 Set the analog clock to match', hi: '🕐 एनालॉग घड़ी को मिलाने के लिए सेट करो', es: '🕐 Ajusta el reloj analógico para que coincida' },
        { en: '🔤 Say the time in Spanish out loud', hi: '🔤 समय को स्पेनिश में ज़ोर से बोलो', es: '🔤 Di la hora en español en voz alta' },
        { en: '💡 "Son las…" = it\'s… o\'clock!', hi: '💡 "सोन लास..." = यह बज रहे हैं!', es: '💡 "Son las…" = ¡son las… en punto!' },
      ],
      cheer: { en: 'You ARE a Spanish speaker — every clock you read is proof! 💪', hi: 'तुम एक स्पेनिश बोलने वाले हो — तुम जो हर घड़ी पढ़ते हो वह इस बात का सबूत है! 💪', es: '¡TÚ eres hispanohablante — ¡cada reloj que lees es la prueba! 💪' },
    },
    '8-10': {
      tagline: { en: '"Y cuarto", "y media", "menos cuarto" — you\'ve got this! ⏱️', hi: '"वाई क्वार्टो", "वाई मेडिया", "मेनोस क्वार्टो" — तुम यह कर सकते हो! ⏱️', es: '"Y cuarto", "y media", "menos cuarto" — ¡tú puedes! ⏱️' },
      steps: [
        { en: '📖 Read the full time phrase shown', hi: '📖 दिखाया गया पूरा समय वाक्यांश पढ़ो', es: '📖 Lee la frase de tiempo completa que se muestra' },
        { en: '🕰️ Move the clock hands OR type the Spanish phrase', hi: '🕰️ घड़ी की सुइयाँ घुमाओ या स्पेनिश वाक्यांश टाइप करो', es: '🕰️ Mueve las agujas del reloj O escribe la frase en español' },
        { en: '🔄 Convert: "Son las tres y cuarto" = 3:15', hi: '🔄 बदलो: "सोन लास त्रेस वाई क्वार्टो" = 3:15', es: '🔄 Convierte: "Son las tres y cuarto" = 3:15' },
        { en: '✅ Double check — both the clock AND the words match', hi: '✅ दोबारा जाँचो — घड़ी और शब्द दोनों मिलते हैं', es: '✅ Comprueba dos veces — que coincidan el reloj Y las palabras' },
      ],
      cheer: { en: 'Reading time in a second language doubles your brain power! 🧠', hi: 'दूसरी भाषा में समय पढ़ना तुम्हारी दिमागी शक्ति दोगुनी करता है! 🧠', es: '¡Leer la hora en un segundo idioma duplica tu poder mental! 🧠' },
    },
    '11-13': {
      tagline: { en: '24-hour time, Roman numerals, fast recall — master it all! 🏆', hi: '24 घंटे का समय, रोमन अंक, तेज़ याद — सब में महारत हासिल करो! 🏆', es: 'Hora en formato 24 h, números romanos, recuerdo rápido — ¡domínalo todo! 🏆' },
      steps: [
        { en: '⏰ Read the time in whichever format appears', hi: '⏰ जो भी प्रारूप दिखे उसमें समय पढ़ो', es: '⏰ Lee la hora en el formato que aparezca' },
        { en: '🔄 Instantly convert to Spanish words', hi: '🔄 तुरंत स्पेनिश शब्दों में बदलो', es: '🔄 Conviértela al instante en palabras en español' },
        { en: '🎯 Match speed AND accuracy — both matter', hi: '🎯 गति और सटीकता दोनों मिलाओ — दोनों मायने रखते हैं', es: '🎯 Combina velocidad Y precisión — ambas importan' },
        { en: '📝 Review phrases you found tricky — notice patterns', hi: '📝 जो वाक्यांश कठिन लगे उन्हें दोबारा देखो — पैटर्न देखो', es: '📝 Repasa las frases que te resultaron difíciles — observa patrones' },
      ],
      cheer: { en: 'Bilingual time mastery is a rare skill — you ARE building it! ⭐', hi: 'द्विभाषी समय में महारत एक दुर्लभ कौशल है — तुम इसे बना रहे हो! ⭐', es: '¡El dominio bilingüe del tiempo es una habilidad rara — ¡la estás construyendo! ⭐' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Hora Española builds Spanish time vocabulary while practising clock-reading across analog formats, including quarter-past, half-past, and 24-hour time. It teaches children to connect abstract time values to real spoken language.',
      hi: 'होरा एस्पान्योला स्पेनिश समय शब्दावली बनाता है जबकि एनालॉग प्रारूपों में घड़ी पढ़ने का अभ्यास करता है। यह बच्चों को अमूर्त समय मूल्यों को वास्तविक बोली गई भाषा से जोड़ना सिखाता है।',
      es: 'Hora Española desarrolla el vocabulario temporal en español mientras practica la lectura del reloj en formatos analógicos. Enseña a los niños a conectar los valores abstractos del tiempo con el lenguaje hablado real.',
    },
    whyItMatters: {
      en: 'Learning to tell the time in a second language forces a child to hold two cognitive maps simultaneously — this bilingual dual-coding strengthens memory, attention precision, and language flexibility. It\'s also a key building block toward wider Spanish fluency.',
      hi: 'दूसरी भाषा में समय बताना सीखने से बच्चे को एक साथ दो संज्ञानात्मक मानचित्र रखने पड़ते हैं — यह द्विभाषी दोहरी-कोडिंग स्मृति, ध्यान सटीकता और भाषा लचीलेपन को मजबूत करती है।',
      es: 'Aprender a decir la hora en un segundo idioma obliga al niño a mantener dos mapas cognitivos al mismo tiempo — esta doble codificación bilingüe fortalece la memoria, la precisión de la atención y la flexibilidad lingüística.',
    },
    howToSupport: [
      {
        en: 'Point to clocks throughout the day and ask: "How would you say this in Spanish?" — real-world practice is far more powerful than screen time alone.',
        hi: 'दिन भर घड़ियों की ओर इशारा करें और पूछें: "तुम इसे स्पेनिश में कैसे बोलोगे?" — वास्तविक दुनिया का अभ्यास स्क्रीन टाइम से कहीं ज़्यादा शक्तिशाली है।',
        es: 'Señala los relojes a lo largo del día y pregunta: "¿Cómo dirías esto en español?" — la práctica en el mundo real es mucho más poderosa que el tiempo de pantalla solo.',
      },
      {
        en: 'Don\'t correct a mispronounced Spanish phrase — model the correct version naturally: "Yes — son las tres y media!" and move on.',
        hi: 'गलत उच्चारित स्पेनिश वाक्यांश को सुधारने की कोशिश न करें — प्राकृतिक रूप से सही संस्करण का मॉडल करें: "हाँ — सोन लास त्रेस वाई मेडिया!" और आगे बढ़ें।',
        es: 'No corrijas una frase en español mal pronunciada — modela la versión correcta de forma natural: "¡Sí — son las tres y media!" y sigue adelante.',
      },
    ],
    conversationStarter: {
      en: '"If you had to tell someone in Spain what time dinner is at our house — how would you say it?"',
      hi: '"अगर तुम्हें स्पेन में किसी को बताना हो कि हमारे घर रात का खाना किस समय होता है — तुम इसे कैसे कहोगे?"',
      es: '"Si tuvieras que decirle a alguien en España a qué hora es la cena en nuestra casa — ¿cómo lo dirías?"',
    },
    whatToExpect: {
      en: 'Children start by struggling with Spanish pronunciation, then shift to recognising phrases before eventually producing them spontaneously — you\'ll hear your child spontaneously say "son las cuatro" when they spot a clock. That is the goal.',
      hi: 'बच्चे स्पेनिश उच्चारण से जूझते हुए शुरुआत करते हैं, फिर वाक्यांशों को पहचानने की ओर जाते हैं और अंततः उन्हें स्वाभाविक रूप से बोलने लगते हैं।',
      es: 'Los niños comienzan luchando con la pronunciación del español, luego pasan a reconocer frases y finalmente las producen espontáneamente — escucharás a tu hijo/a decir "son las cuatro" al ver un reloj. Ese es el objetivo.',
    },
  },
};

// ── Language Bee ──────────────────────────────────────────────────────────────

const languageBee: ModuleInsight = {
  moduleId: 'languagebee',
  emoji: '🐝',
  title: { en: 'Language Bee', hi: 'लैंग्वेज बी', es: 'Abeja del Lenguaje' },
  oneLiner: {
    en: 'Grow your word power through pictures, sounds, and real sentences',
    hi: 'तस्वीरों, आवाज़ों और असली वाक्यों के ज़रिए अपनी शब्द शक्ति बढ़ाओ',
    es: 'Amplía tu vocabulario con imágenes, sonidos y frases reales',
  },
  childContent: {
    '5-7': {
      tagline: { en: 'Match the word to the picture — you\'re a word detective! 🐝', hi: 'शब्द को तस्वीर से मिलाओ — तुम एक शब्द जासूस हो! 🐝', es: '¡Empareja la palabra con la imagen — eres un detective de palabras! 🐝' },
      steps: [
        { en: '👀 Look at the picture carefully', hi: '👀 तस्वीर ध्यान से देखो', es: '👀 Mira la imagen con cuidado' },
        { en: '🔊 Tap the speaker to hear the word', hi: '🔊 शब्द सुनने के लिए स्पीकर दबाओ', es: '🔊 Toca el altavoz para escuchar la palabra' },
        { en: '👉 Choose the word that matches the picture', hi: '👉 वह शब्द चुनो जो तस्वीर से मेल खाता हो', es: '👉 Elige la palabra que coincide con la imagen' },
        { en: '🌟 Every word you learn is a new superpower!', hi: '🌟 तुम जो हर शब्द सीखते हो वह एक नई महाशक्ति है!', es: '🌟 ¡Cada palabra que aprendes es un nuevo superpoder!' },
      ],
      cheer: { en: 'YOU are a word collector — your brain is full of wonderful words! 🐝', hi: 'तुम एक शब्द संग्रहकर्ता हो — तुम्हारा दिमाग अद्भुत शब्दों से भरा है! 🐝', es: '¡TÚ eres un coleccionista de palabras — ¡tu cerebro está lleno de palabras maravillosas! 🐝' },
    },
    '8-10': {
      tagline: { en: 'Fill the blank — use the word in a real sentence! ✏️', hi: 'रिक्त स्थान भरो — शब्द को असली वाक्य में उपयोग करो! ✏️', es: '¡Rellena el espacio en blanco — usa la palabra en una frase real! ✏️' },
      steps: [
        { en: '📖 Read the full sentence — notice the gap', hi: '📖 पूरा वाक्य पढ़ो — अंतर देखो', es: '📖 Lee la frase completa — nota el hueco' },
        { en: '🤔 Which word fits the meaning of the sentence?', hi: '🤔 वाक्य के अर्थ में कौन सा शब्द फिट बैठता है?', es: '🤔 ¿Qué palabra encaja en el significado de la frase?' },
        { en: '✏️ Pick the word and read the finished sentence', hi: '✏️ शब्द चुनो और पूरा वाक्य पढ़ो', es: '✏️ Elige la palabra y lee la frase completa' },
        { en: '🔁 Repeat the sentence to yourself — it sticks faster!', hi: '🔁 वाक्य को खुद से दोहराओ — यह जल्दी याद रहता है!', es: '🔁 Repite la frase para ti mismo/a — ¡se memoriza más rápido!' },
      ],
      cheer: { en: 'Words in sentences are words you actually OWN — great work! ✍️', hi: 'वाक्यों में शब्द ऐसे शब्द हैं जो तुम्हारे अपने हैं — बहुत अच्छा काम! ✍️', es: '¡Las palabras en frases son palabras que realmente son TUYAS — gran trabajo! ✍️' },
    },
    '11-13': {
      tagline: { en: 'Say it out loud — pronunciation is the final boss 🎙️', hi: 'इसे ज़ोर से बोलो — उच्चारण अंतिम मुकाम है 🎙️', es: 'Dilo en voz alta — la pronunciación es el jefe final 🎙️' },
      steps: [
        { en: '🔊 Listen to the word spoken clearly', hi: '🔊 शब्द को स्पष्ट रूप से बोले जाते हुए सुनो', es: '🔊 Escucha la palabra pronunciada con claridad' },
        { en: '🗣️ Say it — record yourself or just whisper', hi: '🗣️ इसे बोलो — खुद को रिकॉर्ड करो या बस फुसफुसाओ', es: '🗣️ Dilo — grábate o simplemente susúrralo' },
        { en: '🔄 Listen again and notice the difference', hi: '🔄 फिर सुनो और अंतर देखो', es: '🔄 Escucha de nuevo y nota la diferencia' },
        { en: '📝 Use the word in a sentence of your OWN', hi: '📝 अपने खुद के वाक्य में शब्द का उपयोग करो', es: '📝 Usa la palabra en una frase PROPIA' },
      ],
      cheer: { en: 'You ARE a language builder — every word spoken out loud is a real step forward! 🌍', hi: 'तुम एक भाषा निर्माता हो — ज़ोर से बोला गया हर शब्द एक असली कदम आगे है! 🌍', es: '¡TÚ eres un constructor de idiomas — ¡cada palabra dicha en voz alta es un paso real hacia adelante! 🌍' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Language Bee builds vocabulary through four progressive stages: recognising words with images (recognition), recalling words from definitions (recall), using words in sentence context (application), and producing words through speaking (production). This mirrors exactly how linguists describe lasting vocabulary acquisition.',
      hi: 'लैंग्वेज बी चार क्रमिक चरणों के माध्यम से शब्दावली बनाता है: तस्वीरों के साथ शब्द पहचानना, परिभाषाओं से शब्द याद करना, वाक्य संदर्भ में शब्दों का उपयोग करना, और बोलकर शब्द उत्पन्न करना।',
      es: 'Language Bee desarrolla el vocabulario a través de cuatro etapas progresivas: reconocer palabras con imágenes, recordar palabras a partir de definiciones, usar palabras en contexto oracional y producir palabras al hablar.',
    },
    whyItMatters: {
      en: 'Vocabulary breadth is the single strongest predictor of reading comprehension and academic success. Children with richer vocabularies understand more in every subject — not just language class. Each word genuinely learned unlocks dozens of future words.',
      hi: 'शब्दावली की विस्तृतता पढ़ने की समझ और शैक्षणिक सफलता का एकल सबसे मजबूत भविष्यवक्ता है। समृद्ध शब्दावली वाले बच्चे हर विषय में अधिक समझते हैं — न केवल भाषा कक्षा में।',
      es: 'La amplitud del vocabulario es el predictor más fuerte de la comprensión lectora y el éxito académico. Los niños con vocabularios más ricos entienden más en cada asignatura — no solo en la clase de idiomas.',
    },
    howToSupport: [
      {
        en: 'When you encounter a new word anywhere — a book, a sign, a conversation — ask: "Have you heard that word before? What do you think it means?" Curiosity is the engine of vocabulary growth.',
        hi: 'जब भी आप कहीं नया शब्द देखें — किताब, संकेत, बातचीत — पूछें: "क्या तुमने यह शब्द पहले सुना है? तुम्हें क्या लगता है इसका क्या मतलब है?" जिज्ञासा शब्दावली वृद्धि का इंजन है।',
        es: 'Cuando encuentres una palabra nueva en cualquier lugar — un libro, un letrero, una conversación — pregunta: "¿Has escuchado esa palabra antes? ¿Qué crees que significa?" La curiosidad es el motor del crecimiento del vocabulario.',
      },
      {
        en: 'After a session, ask them to use one new word in a real sentence about YOUR day — "Can you use \'curious\' in a sentence about something that happened today?" Using it seals it in long-term memory.',
        hi: 'सत्र के बाद, उनसे आपके दिन के बारे में एक असली वाक्य में एक नया शब्द उपयोग करने के लिए कहें। इसे उपयोग करना इसे दीर्घकालिक स्मृति में मज़बूत करता है।',
        es: 'Después de una sesión, pídeles que usen una nueva palabra en una frase real sobre TU día. Usarla la fija en la memoria a largo plazo.',
      },
    ],
    conversationStarter: {
      en: '"What\'s the most interesting word you learned today — and can you use it in a sentence?"',
      hi: '"आज तुमने सबसे दिलचस्प शब्द कौन सा सीखा — और क्या तुम इसे एक वाक्य में उपयोग कर सकते हो?"',
      es: '"¿Cuál es la palabra más interesante que aprendiste hoy — y puedes usarla en una frase?"',
    },
    whatToExpect: {
      en: 'You\'ll hear your child use new words in conversation somewhat tentatively at first — then more confidently over weeks. You may also notice them asking what unfamiliar words mean — a sign they are now actively attending to language rather than letting unknown words slide past.',
      hi: 'आप सुनेंगे कि आपका बच्चा पहले कुछ संकोच के साथ बातचीत में नए शब्दों का उपयोग करता है — फिर हफ्तों में अधिक आत्मविश्वास के साथ।',
      es: 'Escucharás a tu hijo/a usar nuevas palabras en la conversación con algo de vacilación al principio — luego con más confianza a lo largo de las semanas.',
    },
  },
};

// ── LEGO Builder ──────────────────────────────────────────────────────────────

const legoBuilder: ModuleInsight = {
  moduleId: 'lego',
  emoji: '🧱',
  title: { en: 'LEGO Builder', hi: 'लेगो बिल्डर', es: 'Constructor LEGO' },
  oneLiner: {
    en: 'Follow the blueprint and build something amazing — block by block',
    hi: 'ब्लूप्रिंट का पालन करो और एक-एक ब्लॉक जोड़कर कुछ अद्भुत बनाओ',
    es: 'Sigue el plano y construye algo increíble — bloque a bloque',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Tap the blocks to build your creation! 🧱', hi: 'अपनी रचना बनाने के लिए ब्लॉक्स दबाओ! 🧱', es: '¡Toca los bloques para construir tu creación! 🧱' },
      steps: [
        { en: '🗺️ Look at the shape you need to copy', hi: '🗺️ उस आकार को देखो जिसे तुम्हें कॉपी करना है', es: '🗺️ Mira la forma que necesitas copiar' },
        { en: '🧱 Tap on the matching block colour', hi: '🧱 मिलान करने वाले ब्लॉक रंग पर दबाओ', es: '🧱 Toca en el color del bloque que corresponde' },
        { en: '✅ Each block in the right place fills the shape', hi: '✅ सही जगह पर हर ब्लॉक आकार को भरता है', es: '✅ Cada bloque en el lugar correcto llena la forma' },
        { en: '🎉 When it matches — you built it!', hi: '🎉 जब यह मेल खाता है — तुमने बना लिया!', es: '🎉 Cuando coincida — ¡lo construiste!' },
      ],
      cheer: { en: 'YOU are a real builder — builders make the world! 🏗️', hi: 'तुम एक असली निर्माता हो — निर्माता दुनिया बनाते हैं! 🏗️', es: '¡TÚ eres un constructor real — los constructores hacen el mundo! 🏗️' },
    },
    '5-7': {
      tagline: { en: 'Follow the guide — but YOUR version is special 🌟', hi: 'गाइड का पालन करो — लेकिन तुम्हारा संस्करण ख़ास है 🌟', es: 'Sigue la guía — pero TU versión es especial 🌟' },
      steps: [
        { en: '👁️ Study the target design first', hi: '👁️ पहले लक्ष्य डिज़ाइन का अध्ययन करो', es: '👁️ Estudia primero el diseño objetivo' },
        { en: '🧱 Place each block category by category', hi: '🧱 हर श्रेणी के अनुसार ब्लॉक लगाओ', es: '🧱 Coloca cada bloque categoría por categoría' },
        { en: '🔍 Compare yours to the target — what\'s different?', hi: '🔍 अपने को लक्ष्य से तुलना करो — क्या अलग है?', es: '🔍 Compara el tuyo con el objetivo — ¿qué es diferente?' },
        { en: '🔧 Adjust until it matches — you can do this!', hi: '🔧 तब तक ठीक करो जब तक यह मेल न खाए — तुम यह कर सकते हो!', es: '🔧 Ajusta hasta que coincida — ¡puedes hacerlo!' },
      ],
      cheer: { en: 'You are a careful planner — that\'s what great builders do! 🏆', hi: 'तुम एक सावधान योजनाकार हो — यही महान निर्माता करते हैं! 🏆', es: '¡Eres un planificador cuidadoso — eso es lo que hacen los grandes constructores! 🏆' },
    },
    '8-10': {
      tagline: { en: 'Build it, revisit it, improve it 🔁', hi: 'बनाओ, देखो, सुधारो 🔁', es: 'Constrúyelo, revisítalo, mejóralo 🔁' },
      steps: [
        { en: '📐 Plan before placing: which blocks go first?', hi: '📐 लगाने से पहले योजना बनाओ: कौन से ब्लॉक पहले जाते हैं?', es: '📐 Planifica antes de colocar: ¿qué bloques van primero?' },
        { en: '🧱 Build in layers — base → middle → top', hi: '🧱 परतों में बनाओ — आधार → मध्य → ऊपर', es: '🧱 Construye en capas — base → medio → cima' },
        { en: '🔍 Spot any misplaced blocks using the hint overlay', hi: '🔍 संकेत ओवरले का उपयोग करके गलत ब्लॉक देखो', es: '🔍 Detecta bloques mal colocados con el panel de pistas' },
        { en: '🏁 Complete it — then revisit to make it even better', hi: '🏁 इसे पूरा करो — फिर इसे और बेहतर बनाने के लिए दोबारा देखो', es: '🏁 Complétalo — luego revísalo para mejorarlo aún más' },
      ],
      cheer: { en: 'You think before you place — that\'s the secret of every great architect! 🏛️', hi: 'तुम लगाने से पहले सोचते हो — यही हर महान वास्तुकार का राज़ है! 🏛️', es: '¡Piensas antes de colocar — ese es el secreto de todo gran arquitecto! 🏛️' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'LEGO Builder trains spatial reasoning — the ability to mentally visualise, rotate, and organise objects in space — alongside attention to detail, sequential planning, and the habit of checking work against a reference.',
      hi: 'लेगो बिल्डर स्थानिक तर्क को ट्रेन करता है — मानसिक रूप से वस्तुओं को अंतरिक्ष में कल्पना करने, घुमाने और व्यवस्थित करने की क्षमता — विवरण पर ध्यान, अनुक्रमिक योजना के साथ।',
      es: 'LEGO Builder entrena el razonamiento espacial — la capacidad de visualizar, rotar y organizar mentalmente objetos en el espacio — junto con la atención al detalle y la planificación secuencial.',
    },
    whyItMatters: {
      en: 'Spatial reasoning is consistently linked to achievement in mathematics, engineering, science, and art. Crucially, it is highly trainable — children who practice structured building tasks show measurable gains in mental rotation and geometric reasoning.',
      hi: 'स्थानिक तर्क लगातार गणित, इंजीनियरिंग, विज्ञान और कला में उपलब्धि से जुड़ा हुआ है। महत्वपूर्ण रूप से, यह अत्यधिक प्रशिक्षण योग्य है।',
      es: 'El razonamiento espacial está consistentemente vinculado al logro en matemáticas, ingeniería, ciencias y arte. De manera crucial, es muy entrenable.',
    },
    howToSupport: [
      {
        en: 'Build with physical blocks at home — even simple towers. When they\'re stuck ask "which part is different from what you want?" rather than showing them the answer.',
        hi: 'घर पर असली ब्लॉकों के साथ बनाएं — साधारण टावर भी काम करते हैं। जब वे फंस जाएं तो पूछें "कौन सा हिस्सा उससे अलग है जो तुम चाहते हो?" बजाय जवाब दिखाने के।',
        es: 'Construye con bloques físicos en casa — incluso torres simples. Cuando estén atascados pregunta "¿qué parte es diferente de lo que quieres?" en lugar de mostrarles la respuesta.',
      },
      {
        en: 'Celebrate the process of fixing mistakes: "You spotted that and fixed it — that\'s the most important skill in any kind of building."',
        hi: 'गलतियों को ठीक करने की प्रक्रिया का जश्न मनाएं: "तुमने इसे देखा और ठीक किया — यह किसी भी प्रकार के निर्माण में सबसे महत्वपूर्ण कौशल है।"',
        es: 'Celebra el proceso de corregir errores: "Lo detectaste y lo corregiste — esa es la habilidad más importante en cualquier tipo de construcción."',
      },
    ],
    conversationStarter: {
      en: '"If you could build anything in the world — no limits — what would it be and how would you start?"',
      hi: '"अगर तुम दुनिया में कुछ भी बना सकते हो — कोई सीमा नहीं — वह क्या होगा और तुम कैसे शुरू करोगे?"',
      es: '"Si pudieras construir cualquier cosa en el mundo — sin límites — ¿qué sería y cómo empezarías?"',
    },
    whatToExpect: {
      en: 'Children begin placing blocks randomly, then develop a sense of order — base first, colours grouped, comparing to the target as they go. This self-checking behaviour is exactly what spatial planning looks like in practice.',
      hi: 'बच्चे यादृच्छिक रूप से ब्लॉक लगाना शुरू करते हैं, फिर क्रम की भावना विकसित करते हैं — पहले आधार, रंग समूहीकृत, जाते समय लक्ष्य से तुलना।',
      es: 'Los niños comienzan colocando bloques aleatoriamente, luego desarrollan un sentido del orden: primero la base, colores agrupados, comparando con el objetivo mientras avanzan.',
    },
  },
};

// ── Yoga Kids ─────────────────────────────────────────────────────────────────

const yogaKids: ModuleInsight = {
  moduleId: 'yoga',
  emoji: '🧘',
  title: { en: 'Yoga Kids', hi: 'योगा किड्स', es: 'Yoga para Niños' },
  oneLiner: {
    en: 'Breathe, stretch, and answer the pose quiz — mindfulness in motion',
    hi: 'साँस लो, स्ट्रेच करो, और पोज़ क्विज़ का जवाब दो — गति में माइंडफुलनेस',
    es: 'Respira, estírate y responde el quiz de posturas — mindfulness en movimiento',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Copy the pose — you are a yoga star! 🌟', hi: 'पोज़ कॉपी करो — तुम एक योगा स्टार हो! 🌟', es: '¡Copia la postura — eres una estrella del yoga! 🌟' },
      steps: [
        { en: '👀 Look at the pose in the picture', hi: '👀 तस्वीर में पोज़ देखो', es: '👀 Mira la postura en la imagen' },
        { en: '🧘 Try to make your body look the same', hi: '🧘 अपने शरीर को वैसा ही बनाने की कोशिश करो', es: '🧘 Intenta que tu cuerpo se parezca' },
        { en: '🌬️ Take a BIG slow breath in… and out', hi: '🌬️ एक बड़ी धीमी साँस अंदर लो… और बाहर निकालो', es: '🌬️ Toma una GRAN respiración lenta… y suéltala' },
        { en: '🌈 Hold it for 3 seconds — great job!', hi: '🌈 3 सेकंड के लिए रोको — बहुत अच्छा!', es: '🌈 Mantenla 3 segundos — ¡estupendo!' },
      ],
      cheer: { en: 'Your body is amazing and it does amazing things! 🧘✨', hi: 'तुम्हारा शरीर अद्भुत है और यह अद्भुत चीजें करता है! 🧘✨', es: '¡Tu cuerpo es increíble y hace cosas increíbles! 🧘✨' },
    },
    '5-7': {
      tagline: { en: 'Name the pose AND feel it in your body 🧘', hi: 'पोज़ का नाम जानो और इसे अपने शरीर में महसूस करो 🧘', es: 'Nombra la postura Y siéntela en tu cuerpo 🧘' },
      steps: [
        { en: '🌿 See the yoga character holding a pose', hi: '🌿 योगा पात्र को पोज़ में देखो', es: '🌿 Ve al personaje de yoga sosteniendo una postura' },
        { en: '🤔 What is this pose called? Choose from the options', hi: '🤔 इस पोज़ का क्या नाम है? विकल्पों में से चुनो', es: '🤔 ¿Cómo se llama esta postura? Elige de las opciones' },
        { en: '🧘 Try the pose yourself while you think', hi: '🧘 सोचते समय खुद पोज़ आज़माओ', es: '🧘 Prueba la postura tú mismo/a mientras piensas' },
        { en: '💜 Notice: where do you feel it in your body?', hi: '💜 ध्यान दो: तुम इसे अपने शरीर में कहाँ महसूस करते हो?', es: '💜 Observa: ¿dónde lo sientes en tu cuerpo?' },
      ],
      cheer: { en: 'You ARE a mindful mover — body and brain working together! 🌟', hi: 'तुम एक माइंडफुल मूवर हो — शरीर और दिमाग एक साथ काम कर रहे हैं! 🌟', es: '¡TÚ eres un movedor consciente — ¡cuerpo y cerebro trabajando juntos! 🌟' },
    },
    '8-10': {
      tagline: { en: 'Move, breathe, understand WHY it helpS 💡', hi: 'चलो, साँस लो, समझो यह क्यों मदद करता है 💡', es: 'Muévete, respira, entiende POR QUÉ ayuda 💡' },
      steps: [
        { en: '🧘 Do the pose shown — focus on your breath', hi: '🧘 दिखाया गया पोज़ करो — अपनी साँस पर ध्यान दो', es: '🧘 Haz la postura que se muestra — centra tu respiración' },
        { en: '🤔 Answer: WHY does this pose calm the body?', hi: '🤔 जवाब दो: यह पोज़ शरीर को शांत क्यों करता है?', es: '🤔 Responde: ¿POR QUÉ esta postura calma el cuerpo?' },
        { en: '🌬️ Try deep breathing — notice your heart rate slow', hi: '🌬️ गहरी साँस लेने की कोशिश करो — अपनी हृदय गति धीमी होते देखो', es: '🌬️ Prueba la respiración profunda — nota cómo se ralentiza tu ritmo cardíaco' },
        { en: '💪 Connect: when in REAL life could you use this?', hi: '💪 जोड़ो: असली जीवन में तुम इसका उपयोग कब कर सकते हो?', es: '💪 Conecta: ¿cuándo en la vida REAL podrías usar esto?' },
      ],
      cheer: { en: 'You understand your own body — that\'s rare wisdom for your age! 💜', hi: 'तुम अपने शरीर को समझते हो — यह तुम्हारी उम्र के लिए दुर्लभ ज्ञान है! 💜', es: '¡Entiendes tu propio cuerpo — ¡esa es una sabiduría poco común para tu edad! 💜' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Yoga Kids combines physical body awareness, breathwork, and emotional self-regulation. Children learn named yoga poses, practise mindful breathing, and answer reflective questions about how movement affects their feelings — connecting body and mind explicitly.',
      hi: 'योगा किड्स शारीरिक जागरूकता, श्वास कार्य और भावनात्मक आत्म-नियमन को जोड़ता है। बच्चे नामित योग आसन सीखते हैं, माइंडफुल श्वास का अभ्यास करते हैं, और यह सोचते हैं कि आंदोलन उनकी भावनाओं को कैसे प्रभावित करता है।',
      es: 'Yoga Kids combina la conciencia corporal física, la respiración y la autorregulación emocional. Los niños aprenden posturas de yoga, practican la respiración consciente y responden preguntas reflexivas sobre cómo el movimiento afecta sus sentimientos.',
    },
    whyItMatters: {
      en: 'Self-regulation — the ability to calm oneself when distressed — is one of the most powerful predictors of wellbeing and academic success. Breathwork and body-based practices are among the most evidence-backed methods to build this skill, especially in children aged 4–12.',
      hi: 'आत्म-नियमन — जब परेशान हो तो खुद को शांत करने की क्षमता — कल्याण और शैक्षणिक सफलता का सबसे शक्तिशाली भविष्यवक्ता है।',
      es: 'La autorregulación — la capacidad de calmarse cuando se está angustiado — es uno de los predictores más poderosos del bienestar y el éxito académico.',
    },
    howToSupport: [
      {
        en: 'Before a stressful moment (exam, argument, unfamiliar situation), gently suggest: "Want to try 3 deep breaths like in Yoga Kids?" — you\'re building a real tool for life.',
        hi: 'एक तनावपूर्ण पल से पहले (परीक्षा, बहस, अपरिचित स्थिति), धीरे से सुझाएं: "क्या तुम योगा किड्स की तरह 3 गहरी साँसें लेना चाहते हो?" — आप जीवन के लिए एक असली उपकरण बना रहे हैं।',
        es: 'Antes de un momento estresante (examen, discusión, situación desconocida), sugiere amablemente: "¿Quieres probar 3 respiraciones profundas como en Yoga Kids?" — estás construyendo una herramienta real para la vida.',
      },
      {
        en: 'Do one pose together any time — even silly ones. "Let\'s both do tree pose for 10 seconds" creates a relaxed co-regulation moment that\'s powerful without any pressure.',
        hi: 'किसी भी समय एक साथ एक पोज़ करें — मज़ेदार भी हो सकते हैं। "चलो दोनों 10 सेकंड के लिए ट्री पोज़ करते हैं" एक शांत सह-विनियमन पल बनाता है।',
        es: 'Haz una postura juntos en cualquier momento — incluso las divertidas. "Vamos a hacer la postura del árbol 10 segundos" crea un momento de co-regulación relajado y poderoso.',
      },
    ],
    conversationStarter: {
      en: '"What\'s your favourite yoga pose — and when do you think you could use it in a difficult moment?"',
      hi: '"तुम्हारा पसंदीदा योगा पोज़ कौन सा है — और तुम्हें लगता है कि तुम इसे किसी कठिन पल में कब उपयोग कर सकते हो?"',
      es: '"¿Cuál es tu postura de yoga favorita — y cuándo crees que podrías usarla en un momento difícil?"',
    },
    whatToExpect: {
      en: 'Over time, children begin to self-initiate breathing or movement as a calming strategy — without prompting. You\'ll notice them taking a breath before responding to frustration rather than reacting immediately. This is the skill installed.',
      hi: 'समय के साथ, बच्चे शांत करने की रणनीति के रूप में बिना संकेत के साँस लेना या आंदोलन शुरू करने लगते हैं।',
      es: 'Con el tiempo, los niños comienzan a iniciarse por sí mismos la respiración o el movimiento como estrategia de calma — sin que se les pida.',
    },
  },
};

// ── Santa's Delivery ──────────────────────────────────────────────────────────

const santaDelivery: ModuleInsight = {
  moduleId: 'santa-delivery',
  emoji: '🎅',
  title: { en: "Santa's Delivery", hi: 'सांता की डिलीवरी', es: 'El Reparto de Papá Noel' },
  oneLiner: {
    en: 'Plan the best route — every choice has a consequence',
    hi: 'सबसे अच्छा रास्ता बनाओ — हर चुनाव का एक नतीजा होता है',
    es: 'Planifica la mejor ruta — cada elección tiene una consecuencia',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Help Santa reach all the houses! 🎅', hi: 'सांता को सभी घरों तक पहुँचने में मदद करो! 🎅', es: '¡Ayuda a Papá Noel a llegar a todas las casas! 🎅' },
      steps: [
        { en: '🗺️ Look at the map — where does Santa need to go?', hi: '🗺️ नक्शा देखो — सांता को कहाँ जाना है?', es: '🗺️ Mira el mapa — ¿adónde necesita ir Papá Noel?' },
        { en: '👉 Tap a house to send Santa there', hi: '👉 सांता को वहाँ भेजने के लिए एक घर दबाओ', es: '👉 Toca una casa para enviar a Papá Noel allí' },
        { en: '🎁 Visit every house before time runs out', hi: '🎁 समय समाप्त होने से पहले हर घर पर जाओ', es: '🎁 Visita todas las casas antes de que se acabe el tiempo' },
        { en: '🌟 Did Santa reach everyone? You did it!', hi: '🌟 क्या सांता सबके पास पहुँचा? तुमने यह किया!', es: '🌟 ¿Llegó Papá Noel a todos? ¡Lo lograste!' },
      ],
      cheer: { en: 'You ARE a great helper — Santa needed you today! 🎄', hi: 'तुम एक महान सहायक हो — सांता को आज तुम्हारी ज़रूरत थी! 🎄', es: '¡TÚ eres un gran ayudante — ¡Papá Noel te necesitaba hoy! 🎄' },
    },
    '5-7': {
      tagline: { en: 'Find the shortest path — try different routes! 🗺️', hi: 'सबसे छोटा रास्ता खोजो — अलग-अलग रास्ते आज़माओ! 🗺️', es: '¡Encuentra el camino más corto — prueba rutas diferentes! 🗺️' },
      steps: [
        { en: '👀 Look at ALL the houses before starting', hi: '👀 शुरू करने से पहले सभी घरों को देखो', es: '👀 Mira TODAS las casas antes de empezar' },
        { en: '🤔 Which house is closest to start with?', hi: '🤔 शुरू करने के लिए कौन सा घर सबसे पास है?', es: '🤔 ¿Qué casa está más cerca para empezar?' },
        { en: '🛤️ Try a route — then try a shorter one', hi: '🛤️ एक रास्ता आज़माओ — फिर एक छोटा रास्ता आज़माओ', es: '🛤️ Prueba una ruta — luego prueba una más corta' },
        { en: '✅ Complete all deliveries — route matters!', hi: '✅ सभी डिलीवरी पूरी करो — रास्ता मायने रखता है!', es: '✅ Completa todas las entregas — ¡la ruta importa!' },
      ],
      cheer: { en: 'You ARE a path planner — every explorer plans before they go! 🧭', hi: 'तुम एक रास्ता योजनाकार हो — हर खोजकर्ता जाने से पहले योजना बनाता है! 🧭', es: '¡TÚ eres un planificador de rutas — ¡todo explorador planifica antes de ir! 🧭' },
    },
    '8-10': {
      tagline: { en: 'Weather, blocked roads, time pressure — plan around them! ⛈️', hi: 'मौसम, बंद सड़कें, समय का दबाव — इनके आसपास योजना बनाओ! ⛈️', es: 'Clima, carreteras bloqueadas, presión de tiempo — ¡planifica alrededor de ellos! ⛈️' },
      steps: [
        { en: '🗺️ Scan the whole map — note blocked paths', hi: '🗺️ पूरे नक्शे को स्कैन करो — बंद रास्ते नोट करो', es: '🗺️ Escanea todo el mapa — anota los caminos bloqueados' },
        { en: '⛈️ Weather changes the route — adapt as you go', hi: '⛈️ मौसम रास्ता बदलता है — जाते समय अनुकूलन करो', es: '⛈️ El clima cambia la ruta — adáptate mientras avanzas' },
        { en: '⏱️ Time is limited — prioritise furthest houses first', hi: '⏱️ समय सीमित है — पहले सबसे दूर के घरों को प्राथमिकता दो', es: '⏱️ El tiempo es limitado — prioriza primero las casas más lejanas' },
        { en: '🎯 Review: what would you change about your route?', hi: '🎯 समीक्षा करो: तुम अपने रास्ते के बारे में क्या बदलोगे?', es: '🎯 Revisa: ¿qué cambiarías de tu ruta?' },
      ],
      cheer: { en: 'Real-world planning always has obstacles — you are learning to handle them! 🌟', hi: 'असली दुनिया की योजना में हमेशा बाधाएं होती हैं — तुम उनसे निपटना सीख रहे हो! 🌟', es: '¡La planificación del mundo real siempre tiene obstáculos — estás aprendiendo a manejarlos! 🌟' },
    },
    '11-13': {
      tagline: { en: 'Budget + vehicles + time = optimise everything 🚀', hi: 'बजट + वाहन + समय = सब कुछ अनुकूलित करो 🚀', es: 'Presupuesto + vehículos + tiempo = optimízalo todo 🚀' },
      steps: [
        { en: '💰 Check your budget — each vehicle has a cost', hi: '💰 अपना बजट जाँचो — हर वाहन की एक लागत होती है', es: '💰 Comprueba tu presupuesto — cada vehículo tiene un costo' },
        { en: '🚗 Choose the right vehicle for each house (speed vs. distance)', hi: '🚗 हर घर के लिए सही वाहन चुनो (गति बनाम दूरी)', es: '🚗 Elige el vehículo correcto para cada casa (velocidad vs. distancia)' },
        { en: '🗺️ Plan the full multi-vehicle route before starting', hi: '🗺️ शुरू करने से पहले पूरे मल्टी-वाहन रास्ते की योजना बनाओ', es: '🗺️ Planifica la ruta completa de múltiples vehículos antes de empezar' },
        { en: '🔄 Adjust when the unexpected happens — it always does!', hi: '🔄 अप्रत्याशित होने पर समायोजन करो — यह हमेशा होता है!', es: '🔄 Ajusta cuando ocurra lo inesperado — ¡siempre sucede!' },
      ],
      cheer: { en: 'Multi-variable thinking is what engineers and managers do every day — you\'re practising it! 💡', hi: 'बहु-चर सोच वह है जो इंजीनियर और प्रबंधक हर दिन करते हैं — तुम इसका अभ्यास कर रहे हो! 💡', es: '¡El pensamiento multivariable es lo que ingenieros y gestores hacen cada día — ¡estás practicándolo! 💡' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: "Santa's Delivery develops strategic planning through route optimisation — children must consider multiple variables (distance, obstacles, time, resources) simultaneously to find the most effective path. This is applied logical thinking embedded in joyful, low-stakes gameplay.",
      hi: 'सांता की डिलीवरी रूट ऑप्टिमाइज़ेशन के माध्यम से रणनीतिक योजना विकसित करती है — बच्चों को सबसे प्रभावी रास्ता खोजने के लिए एक साथ कई चर (दूरी, बाधाएं, समय, संसाधन) पर विचार करना होता है।',
      es: "El Reparto de Papá Noel desarrolla la planificación estratégica mediante la optimización de rutas — los niños deben considerar múltiples variables simultáneamente para encontrar el camino más efectivo.",
    },
    whyItMatters: {
      en: 'Planning under constraints — deciding what to do first, what to skip, and how to recover from an unexpected obstacle — is a core executive function used in every area of adult life. Younger children develop this through spatial exploration; older children layer on resource constraint and time management.',
      hi: 'बाधाओं के तहत योजना बनाना — पहले क्या करना है, क्या छोड़ना है, और अप्रत्याशित बाधा से कैसे उबरना है — एक मूल कार्यकारी कार्य है।',
      es: 'Planificar bajo restricciones — decidir qué hacer primero, qué omitir y cómo recuperarse de un obstáculo inesperado — es una función ejecutiva central usada en todas las áreas de la vida adulta.',
    },
    howToSupport: [
      {
        en: 'Before any family trip, invite your child to plan the route: "We need to go to the shops, the park, and pick up Grandma. What order would you do it in?" — real planning, real practice.',
        hi: 'किसी भी पारिवारिक यात्रा से पहले, अपने बच्चे को रास्ता योजना बनाने के लिए आमंत्रित करें: "हमें दुकान, पार्क जाना है, और दादी को लेना है। तुम किस क्रम में करोगे?"',
        es: 'Antes de cualquier excursión familiar, invita a tu hijo/a a planificar la ruta: "Necesitamos ir a las tiendas, al parque y recoger a la abuela. ¿En qué orden lo harías?"',
      },
      {
        en: 'When they get stuck on a route, resist showing the answer — instead ask: "What if you started from the other end?" Getting unstuck independently builds confidence for every future problem.',
        hi: 'जब वे रास्ते पर फंस जाएं, तो जवाब दिखाने से बचें — इसके बजाय पूछें: "क्या होगा अगर तुम दूसरे छोर से शुरू करो?" स्वतंत्र रूप से रुकावट से उबरना हर भविष्य की समस्या के लिए आत्मविश्वास बनाता है।',
        es: 'Cuando estén atascados en una ruta, evita mostrar la respuesta — en cambio pregunta: "¿Y si empezaras por el otro extremo?" Desatascarse de forma independiente genera confianza para cada problema futuro.',
      },
    ],
    conversationStarter: {
      en: '"If Santa had to avoid three blocked roads on your route — how would you change your plan?"',
      hi: '"अगर सांता को तुम्हारे रास्ते पर तीन बंद सड़कों से बचना हो — तुम अपनी योजना कैसे बदलोगे?"',
      es: '"Si Papá Noel tuviera que evitar tres carreteras bloqueadas en tu ruta — ¿cómo cambiarías tu plan?"',
    },
    whatToExpect: {
      en: "You'll notice your child starting to preview a full situation before acting — rather than jumping in and reacting. They'll also become more comfortable saying 'I need to rethink this' when a plan isn't working — which is exactly the mental flexibility that serves them for life.",
      hi: 'आप देखेंगे कि आपका बच्चा कार्य करने से पहले एक पूरी स्थिति का पूर्वावलोकन करने लगेगा — बजाय कूदने और प्रतिक्रिया देने के।',
      es: "Notarás que tu hijo/a comienza a previsualizar una situación completa antes de actuar — en lugar de saltar y reaccionar. También se sentirá más cómodo/a diciendo 'necesito repensar esto' cuando un plan no funciona.",
    },
  },
};

// ── Spanish Sudoku ─────────────────────────────────────────────────────────────

const spanishSudoku: ModuleInsight = {
  moduleId: 'sudoku',
  emoji: '🧩',
  title: { en: 'Spanish Sudoku', hi: 'स्पेनिश सुडोकू', es: 'Sudoku Español' },
  oneLiner: {
    en: 'Fill the grid using Spanish words — logic + language in one puzzle',
    hi: 'स्पेनिश शब्दों का उपयोग करके ग्रिड भरो — एक पहेली में तर्क + भाषा',
    es: 'Rellena la cuadrícula con palabras en español — lógica + idioma en un solo puzzle',
  },
  childContent: {
    '5-7': {
      tagline: { en: 'Each Spanish word goes in only ONE place — find it! 🧩', hi: 'हर स्पेनिश शब्द केवल एक जगह जाता है — इसे ढूंढो! 🧩', es: '¡Cada palabra española va en UN solo lugar — encuéntralo! 🧩' },
      steps: [
        { en: '👀 Look at the words already in the grid', hi: '👀 ग्रिड में पहले से मौजूद शब्द देखो', es: '👀 Mira las palabras que ya están en la cuadrícula' },
        { en: '🔍 Find a row or column with only ONE empty space', hi: '🔍 केवल एक खाली जगह वाली पंक्ति या स्तंभ ढूंढो', es: '🔍 Encuentra una fila o columna con solo UN espacio vacío' },
        { en: '🤔 Which word is missing from that line?', hi: '🤔 उस पंक्ति से कौन सा शब्द गायब है?', es: '🤔 ¿Qué palabra falta en esa línea?' },
        { en: '✅ Drag it in — and say it out loud in Spanish!', hi: '✅ इसे खींचो — और इसे स्पेनिश में ज़ोर से बोलो!', es: '✅ Arrástrala — ¡y dila en voz alta en español!' },
      ],
      cheer: { en: 'YOU can do logic AND Spanish at the same time — that\'s double power! 💪', hi: 'तुम एक साथ तर्क और स्पेनिश दोनों कर सकते हो — यह दोगुनी शक्ति है! 💪', es: '¡TÚ puedes hacer lógica Y español al mismo tiempo — eso es doble poder! 💪' },
    },
    '8-10': {
      tagline: { en: 'No word can repeat in a row, column, or box 🔒', hi: 'एक पंक्ति, स्तंभ, या बॉक्स में कोई शब्द दोहरा नहीं सकता 🔒', es: 'Ninguna palabra puede repetirse en una fila, columna o caja 🔒' },
      steps: [
        { en: '📖 Read all the Spanish words in this puzzle set', hi: '📖 इस पहेली सेट में सभी स्पेनिश शब्द पढ़ो', es: '📖 Lee todas las palabras en español de este conjunto de puzzle' },
        { en: '🔍 Find the most constrained cell — fewest options', hi: '🔍 सबसे सीमित सेल ढूंढो — कम से कम विकल्प', es: '🔍 Encuentra la celda más restringida — menos opciones' },
        { en: '🧮 Eliminate: row + column + box can\'t repeat', hi: '🧮 हटाओ: पंक्ति + स्तंभ + बॉक्स दोहरा नहीं सकते', es: '🧮 Elimina: fila + columna + caja no pueden repetirse' },
        { en: '✅ Place + say the Spanish word — both parts matter!', hi: '✅ स्पेनिश शब्द रखो + बोलो — दोनों हिस्से मायने रखते हैं!', es: '✅ Coloca + di la palabra en español — ¡ambas partes importan!' },
      ],
      cheer: { en: 'Combining language and logic builds a uniquely powerful brain! 🧠', hi: 'भाषा और तर्क को जोड़ना एक विशिष्ट शक्तिशाली दिमाग बनाता है! 🧠', es: '¡Combinar idioma y lógica construye un cerebro excepcionalmente poderoso! 🧠' },
    },
    '11-13': {
      tagline: { en: 'Advanced grids: contradiction chains → elimination → answer 🎯', hi: 'उन्नत ग्रिड: विरोधाभास श्रृंखलाएं → उन्मूलन → उत्तर 🎯', es: 'Cuadrículas avanzadas: cadenas de contradicción → eliminación → respuesta 🎯' },
      steps: [
        { en: '🧩 Scan the full grid before placing anything', hi: '🧩 कुछ भी रखने से पहले पूरे ग्रिड को स्कैन करो', es: '🧩 Escanea la cuadrícula completa antes de colocar nada' },
        { en: '🔗 Use candidate tracking — which options are left per cell?', hi: '🔗 उम्मीदवार ट्रैकिंग का उपयोग करो — प्रति सेल कितने विकल्प बचे हैं?', es: '🔗 Usa el seguimiento de candidatos — ¿qué opciones quedan por celda?' },
        { en: '⛔ Eliminate impossibles — what\'s left must be right', hi: '⛔ असंभव को हटाओ — जो बचा वह सही होना चाहिए', es: '⛔ Elimina los imposibles — lo que queda debe ser correcto' },
        { en: '🌍 Say every placed word in Spanish — fluency builds in the gaps!', hi: '🌍 हर रखे गए शब्द को स्पेनिश में बोलो — धाराप्रवाहता अंतराल में बनती है!', es: '🌍 Di cada palabra colocada en español — ¡la fluidez se construye en los espacios!' },
      ],
      cheer: { en: 'You think in BOTH languages at once — that is a remarkable mind! 🌟', hi: 'तुम एक साथ दोनों भाषाओं में सोचते हो — यह एक उल्लेखनीय दिमाग है! 🌟', es: '¡Piensas en AMBOS idiomas a la vez — esa es una mente notable! 🌟' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Spanish Sudoku merges constraint-based logical reasoning with Spanish vocabulary acquisition. Every puzzle requires children to use deduction, elimination, and spatial logic — simultaneously exposing them to Spanish words they must read, recognise, and eventually say aloud.',
      hi: 'स्पेनिश सुडोकू बाधा-आधारित तार्किक तर्क को स्पेनिश शब्दावली अधिग्रहण के साथ जोड़ता है। हर पहेली में बच्चों को कटौती, उन्मूलन और स्थानिक तर्क का उपयोग करना होता है।',
      es: 'Spanish Sudoku fusiona el razonamiento lógico basado en restricciones con la adquisición de vocabulario en español. Cada puzzle requiere que los niños usen deducción, eliminación y lógica espacial.',
    },
    whyItMatters: {
      en: 'Sudoku is one of the most evidence-backed tools for developing logical deduction and working memory in children. Adding a language layer means the cognitive work is doubled — children must hold the grid constraints in mind while retrieving and recognising foreign language words.',
      hi: 'सुडोकू बच्चों में तार्किक कटौती और कार्यशील स्मृति विकसित करने के लिए सबसे साक्ष्य-समर्थित उपकरणों में से एक है।',
      es: 'Sudoku es una de las herramientas más respaldadas por evidencia para desarrollar la deducción lógica y la memoria de trabajo en niños.',
    },
    howToSupport: [
      {
        en: 'Play a simple Sudoku together on paper — even just a 4×4 grid. "If this row already has sun, moon, and star — what must go last?" Walking through the reasoning out loud is the whole lesson.',
        hi: 'कागज़ पर एक साधारण सुडोकू एक साथ खेलें — यहाँ तक कि 4×4 ग्रिड भी। "अगर इस पंक्ति में पहले से सूरज, चाँद और तारा है — आखिरी में क्या होना चाहिए?" जोर से तर्क से चलना ही पूरा पाठ है।',
        es: 'Juega a un Sudoku simple juntos en papel — incluso una cuadrícula 4×4. "Si esta fila ya tiene sol, luna y estrella — ¿qué debe ir en último lugar?" Razonar en voz alta es toda la lección.',
      },
      {
        en: 'After a session, point to any word from the puzzle and ask: "What\'s that in Spanish?" — real recall from real play consolidates vocabulary far better than flashcards.',
        hi: 'सत्र के बाद, पहेली से किसी भी शब्द की ओर इशारा करें और पूछें: "यह स्पेनिश में क्या है?" — असली खेल से असली स्मरण फ्लैशकार्ड से कहीं बेहतर शब्दावली को मजबूत करता है।',
        es: 'Después de una sesión, señala cualquier palabra del puzzle y pregunta: "¿Cómo es en español?" — el recuerdo real del juego real consolida el vocabulario mucho mejor que las tarjetas de memoria.',
      },
    ],
    conversationStarter: {
      en: '"How do you figure out where a word goes — what do you look at first when you\'re stuck?"',
      hi: '"तुम कैसे पता लगाते हो कि एक शब्द कहाँ जाएगा — जब तुम फंसे हो तो तुम पहले क्या देखते हो?"',
      es: '"¿Cómo averiguas dónde va una palabra — qué miras primero cuando estás atascado/a?"',
    },
    whatToExpect: {
      en: "You'll see your child move from random guessing to systematic scanning — checking rows, columns, and boxes before placing. That shift from guessing to deducing is the entire point. In Spanish vocabulary, expect passive recognition to grow steadily, with active production appearing a few weeks after consistent play.",
      hi: 'आप देखेंगे कि आपका बच्चा यादृच्छिक अनुमान से व्यवस्थित स्कैनिंग की ओर जाएगा — रखने से पहले पंक्तियों, स्तंभों और बक्सों की जाँच करेगा।',
      es: 'Verás que tu hijo/a pasa de adivinar aleatoriamente a hacer un escaneo sistemático — comprobando filas, columnas y cajas antes de colocar.',
    },
  },
};

// ── Time Quest ─────────────────────────────────────────────────────────────────

const timeQuest: ModuleInsight = {
  moduleId: 'time-quest',
  emoji: '⏳🌍',
  title: { en: 'Time Quest', hi: 'टाइम क्वेस्ट', es: 'La Búsqueda del Tiempo' },
  oneLiner: {
    en: 'Journey through 5 magical worlds where every adventure teaches time',
    hi: '5 जादुई दुनियाओं की यात्रा करो जहाँ हर रोमांच समय सिखाता है',
    es: 'Viaja por 5 mundos mágicos donde cada aventura enseña el tiempo',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'The Rhythm Garden is waking up — what time is it? 🌱', hi: 'रिदम गार्डन जाग रहा है — क्या समय है? 🌱', es: '¡El Jardín del Ritmo se está despertando — ¿qué hora es? 🌱' },
      steps: [
        { en: '🌸 Enter the Rhythm Garden world', hi: '🌸 रिदम गार्डन की दुनिया में प्रवेश करो', es: '🌸 Entra al mundo del Jardín del Ritmo' },
        { en: '👀 Watch the clock character move', hi: '👀 घड़ी के पात्र को चलते देखो', es: '👀 Observa moverse al personaje del reloj' },
        { en: '👉 Tap the right time to help the plants grow', hi: '👉 पौधों को उगाने में मदद करने के लिए सही समय दबाओ', es: '👉 Toca la hora correcta para ayudar a las plantas a crecer' },
        { en: '🌟 The garden blooms — you helped!', hi: '🌟 बगीचा खिलता है — तुमने मदद की!', es: '🌟 ¡El jardín florece — tú ayudaste!' },
      ],
      cheer: { en: 'YOU are a Time Traveller — every world needs you! ⏳', hi: 'तुम एक टाइम ट्रैवेलर हो — हर दुनिया को तुम्हारी ज़रूरत है! ⏳', es: '¡TÚ eres un Viajero del Tiempo — ¡cada mundo te necesita! ⏳' },
    },
    '5-7': {
      tagline: { en: 'The Clock Kingdom awaits — read the time, save the day! 🏰', hi: 'क्लॉक किंगडम इंतज़ार कर रहा है — समय पढ़ो, दिन बचाओ! 🏰', es: '¡El Reino del Reloj te espera — lee la hora, ¡salva el día! 🏰' },
      steps: [
        { en: '🏰 Enter the Clock Kingdom — meet your guide', hi: '🏰 क्लॉक किंगडम में प्रवेश करो — अपने गाइड से मिलो', es: '🏰 Entra al Reino del Reloj — conoce a tu guía' },
        { en: '🕐 Read the clock the Kingdom shows you', hi: '🕐 किंगडम जो घड़ी दिखाता है उसे पढ़ो', es: '🕐 Lee el reloj que te muestra el Reino' },
        { en: '✨ Choose the matching time phrase', hi: '✨ मिलान करने वाला समय वाक्यांश चुनो', es: '✨ Elige la frase de tiempo que coincida' },
        { en: '🎉 The story continues when you get it right!', hi: '🎉 सही होने पर कहानी आगे बढ़ती है!', es: '🎉 ¡La historia continúa cuando lo aciertas!' },
      ],
      cheer: { en: 'Every clock you read opens the next chapter — keep reading! 📖', hi: 'तुम जो हर घड़ी पढ़ते हो वह अगला अध्याय खोलती है — पढ़ते रहो! 📖', es: '¡Cada reloj que lees abre el siguiente capítulo — sigue leyendo! 📖' },
    },
    '8-10': {
      tagline: { en: 'The Gear Factory is broken — fix it using time! ⚙️', hi: 'गियर फैक्ट्री टूट गई है — समय का उपयोग करके इसे ठीक करो! ⚙️', es: '¡La Fábrica de Engranajes está rota — arréglala usando el tiempo! ⚙️' },
      steps: [
        { en: '⚙️ The factory needs machines started at exact times', hi: '⚙️ फैक्ट्री को मशीनों को सटीक समय पर शुरू करने की ज़रूरत है', es: '⚙️ La fábrica necesita que las máquinas se inicien a horas exactas' },
        { en: '🕰️ Read both analog AND digital clocks to find the right time', hi: '🕰️ सही समय खोजने के लिए एनालॉग और डिजिटल दोनों घड़ियाँ पढ़ो', es: '🕰️ Lee relojes tanto analógicos COMO digitales para encontrar la hora correcta' },
        { en: '⏱️ Calculate time gaps: "The machine starts in 25 minutes — it\'s 2:35 now, so..."', hi: '⏱️ समय अंतराल गणना करो: "मशीन 25 मिनट में शुरू होती है — अभी 2:35 है, तो..."', es: '⏱️ Calcula intervalos de tiempo: "La máquina arranca en 25 minutos — son las 2:35 ahora, así que..."' },
        { en: '✅ Set the correct time — watch the factory come alive!', hi: '✅ सही समय सेट करो — फैक्ट्री को जीवंत होते देखो!', es: '✅ Ajusta la hora correcta — ¡mira cómo la fábrica cobra vida!' },
      ],
      cheer: { en: 'You just used maths AND time reading together — that\'s serious brain work! 💪', hi: 'तुमने अभी गणित और समय पढ़ना एक साथ उपयोग किया — यह गंभीर दिमागी काम है! 💪', es: '¡Acabas de usar matemáticas Y lectura del tiempo juntos — eso es trabajo mental serio! 💪' },
    },
    '11-13': {
      tagline: { en: 'Time Zones, schedules, and global clocks — the Chrono Lab awaits 🌐', hi: 'टाइम ज़ोन, शेड्यूल और वैश्विक घड़ियाँ — क्रोनो लैब इंतज़ार कर रही है 🌐', es: 'Zonas horarias, horarios y relojes globales — el Laboratorio Chrono te espera 🌐' },
      steps: [
        { en: '🌍 Read the world clock — which city is it in?', hi: '🌍 विश्व घड़ी पढ़ो — यह किस शहर में है?', es: '🌍 Lee el reloj mundial — ¿en qué ciudad está?' },
        { en: '🔄 Convert: if it\'s 3 pm in London, what is it in Mumbai / New York?', hi: '🔄 बदलो: अगर लंदन में 3 बजे हैं, तो मुंबई / न्यूयॉर्क में क्या है?', es: '🔄 Convierte: si son las 3 de la tarde en Londres, ¿qué hora es en Bombay / Nueva York?' },
        { en: '📅 Schedule a meeting so EVERYONE can attend', hi: '📅 एक बैठक शेड्यूल करो ताकि सभी भाग ले सकें', es: '📅 Programa una reunión para que TODOS puedan asistir' },
        { en: '💡 Notice: time zones create real problems — and real solutions!', hi: '💡 ध्यान दो: टाइम ज़ोन असली समस्याएं पैदा करते हैं — और असली समाधान भी!', es: '💡 Nota: ¡los husos horarios crean problemas reales — y soluciones reales!' },
      ],
      cheer: { en: 'You are thinking globally — with time skills to match! 🌍⏰', hi: 'तुम वैश्विक स्तर पर सोच रहे हो — मिलते-जुलते समय कौशल के साथ! 🌍⏰', es: '¡Estás pensando globalmente — ¡con habilidades de tiempo a la altura! 🌍⏰' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Time Quest uses narrative adventure across five themed worlds to teach every dimension of time literacy — from basic clock-reading to time calculations, scheduling, global time zones, and real-life planning. Each world adds a layer of complexity while keeping the child inside an engaging story.',
      hi: 'टाइम क्वेस्ट पाँच थीम वाली दुनियाओं में कथा रोमांच का उपयोग करके समय साक्षरता के हर आयाम को सिखाता है — बुनियादी घड़ी पढ़ने से लेकर समय गणना, शेड्यूलिंग, वैश्विक टाइम ज़ोन तक।',
      es: 'Time Quest usa la aventura narrativa a través de cinco mundos temáticos para enseñar todas las dimensiones de la alfabetización temporal — desde la lectura básica del reloj hasta los cálculos de tiempo, la programación y las zonas horarias globales.',
    },
    whyItMatters: {
      en: 'Time literacy unlocks independence — children who can read, calculate, and plan with time can manage their own schedules, keep commitments, and eventually manage projects. It also underpins mathematics: fractions, ratios, and number lines all connect directly to clock skills.',
      hi: 'समय साक्षरता स्वतंत्रता को अनलॉक करती है — जो बच्चे समय के साथ पढ़, गणना और योजना बना सकते हैं वे अपना शेड्यूल प्रबंधित कर सकते हैं। यह गणित को भी रेखांकित करता है।',
      es: 'La alfabetización temporal desbloquea la independencia — los niños que pueden leer, calcular y planificar con el tiempo pueden gestionar sus propios horarios. También sustenta las matemáticas.',
    },
    howToSupport: [
      {
        en: 'Add time to everyday planning: "It\'s 10:15 now and we leave at 11:00 — how many minutes do you have?" — low-pressure, real-world calculation.',
        hi: 'रोज़मर्रा की योजना में समय जोड़ें: "अभी 10:15 है और हम 11:00 बजे निकलते हैं — तुम्हारे पास कितने मिनट हैं?" — कम दबाव, वास्तविक दुनिया की गणना।',
        es: 'Añade el tiempo a la planificación diaria: "Son las 10:15 y salimos a las 11:00 — ¿cuántos minutos tienes?" — cálculo real sin presión.',
      },
      {
        en: 'Ask about the Time Quest world after sessions: "What world did you visit — and what time problem did you solve there?" — narrative recall strengthens both memory and comprehension.',
        hi: 'सत्र के बाद टाइम क्वेस्ट की दुनिया के बारे में पूछें: "तुम किस दुनिया में गए — और वहाँ तुमने कौन सी समय समस्या हल की?" — कथा स्मरण स्मृति और समझ दोनों को मजबूत करता है।',
        es: 'Pregunta sobre el mundo de Time Quest después de las sesiones: "¿Qué mundo visitaste — y qué problema de tiempo resolviste allí?" — el recuerdo narrativo fortalece tanto la memoria como la comprensión.',
      },
    ],
    conversationStarter: {
      en: '"If you had to plan a video call with a friend in Japan and another in Brazil — how would you find a time that works for everyone?"',
      hi: '"अगर तुम्हें जापान में एक दोस्त और ब्राज़ील में एक और दोस्त के साथ वीडियो कॉल की योजना बनानी हो — तुम सबके लिए काम करने वाला समय कैसे खोजोगे?"',
      es: '"Si tuvieras que planificar una videollamada con un amigo en Japón y otro en Brasil — ¿cómo encontrarías una hora que funcione para todos?"',
    },
    whatToExpect: {
      en: 'Children naturally begin connecting time to their own daily life — "practice starts at 5:30 so I need to leave in 40 minutes" — showing that the skill is transferring. Older children start to ask questions about time zones and global schedules spontaneously.',
      hi: 'बच्चे स्वाभाविक रूप से समय को अपने दैनिक जीवन से जोड़ने लगते हैं — "अभ्यास 5:30 बजे शुरू होता है इसलिए मुझे 40 मिनट में निकलना होगा"।',
      es: 'Los niños comienzan a conectar naturalmente el tiempo con su propia vida diaria — "la práctica empieza a las 5:30 así que necesito salir en 40 minutos".',
    },
  },
};

// ── Tower of Hanoi ─────────────────────────────────────────────────────────────

const towerHanoi: ModuleInsight = {
  moduleId: 'tower-hanoi',
  emoji: '🗼🧱',
  title: { en: 'Tower Hanoi', hi: 'हनोई टावर', es: 'Torre de Hanói' },
  oneLiner: {
    en: 'Move the bricks — big can never go on small — think before you move',
    hi: 'ईंटें हिलाओ — बड़ी कभी छोटी पर नहीं जाएगी — हिलाने से पहले सोचो',
    es: 'Mueve los ladrillos — los grandes nunca van encima de los pequeños — piensa antes de mover',
  },
  childContent: {
    '3-5': {
      tagline: { en: 'Big bricks go UNDER — never on top of small ones! 🧱', hi: 'बड़ी ईंटें नीचे जाती हैं — कभी छोटी के ऊपर नहीं! 🧱', es: '¡Los ladrillos grandes van DEBAJO — nunca encima de los pequeños! 🧱' },
      steps: [
        { en: '👀 Look at the bricks on the peg', hi: '👀 खूंटी पर ईंटें देखो', es: '👀 Mira los ladrillos en el palo' },
        { en: '🤔 Remember: BIG bricks cannot go on SMALL ones', hi: '🤔 याद रखो: बड़ी ईंटें छोटी पर नहीं जा सकतीं', es: '🤔 Recuerda: los ladrillos GRANDES no pueden ir sobre los PEQUEÑOS' },
        { en: '👉 Tap a brick, then tap where it should go', hi: '👉 एक ईंट दबाओ, फिर वहाँ दबाओ जहाँ यह जानी चाहिए', es: '👉 Toca un ladrillo, luego toca donde debe ir' },
        { en: '🏆 Move all bricks to the last peg — you win!', hi: '🏆 सभी ईंटें आखिरी खूंटी पर ले जाओ — तुम जीतते हो!', es: '🏆 ¡Mueve todos los ladrillos al último palo — ¡ganas!' },
      ],
      cheer: { en: 'YOU are a careful planner — every good builder thinks first! 🏗️', hi: 'तुम एक सावधान योजनाकार हो — हर अच्छा निर्माता पहले सोचता है! 🏗️', es: '¡TÚ eres un planificador cuidadoso — ¡todo buen constructor piensa primero! 🏗️' },
    },
    '5-7': {
      tagline: { en: 'Plan 3 moves ahead — that\'s the secret! 🔮', hi: '3 कदम आगे की योजना बनाओ — यही रहस्य है! 🔮', es: '¡Planifica 3 movimientos hacia adelante — ese es el secreto! 🔮' },
      steps: [
        { en: '🔮 Before any move, ask: what does this make possible NEXT?', hi: '🔮 किसी भी कदम से पहले पूछो: यह आगे क्या संभव बनाता है?', es: '🔮 Antes de cualquier movimiento, pregunta: ¿qué hace posible esto en el SIGUIENTE?' },
        { en: '🧮 The middle peg is your helper — use it!', hi: '🧮 बीच की खूंटी तुम्हारी सहायक है — इसका उपयोग करो!', es: '🧮 El palo del medio es tu ayudante — ¡úsalo!' },
        { en: '⛔ If you\'re stuck, you might need to move a brick back — that\'s allowed!', hi: '⛔ अगर तुम फंस गए हो, तो तुम्हें एक ईंट वापस हिलानी पड़ सकती है — यह ठीक है!', es: '⛔ Si estás atascado/a, puede que necesites mover un ladrillo hacia atrás — ¡está permitido!' },
        { en: '✅ Fewer moves = better thinking — aim to beat your last try!', hi: '✅ कम कदम = बेहतर सोच — अपनी आखिरी कोशिश से बेहतर करने का लक्ष्य रखो!', es: '✅ Menos movimientos = mejor pensamiento — ¡intenta superar tu último intento!' },
      ],
      cheer: { en: 'You think ahead — that is what mathematicians and chess players do! ♟️', hi: 'तुम आगे सोचते हो — यही गणितज्ञ और शतरंज खिलाड़ी करते हैं! ♟️', es: '¡Piensas con antelación — eso es lo que hacen los matemáticos y los ajedrecistas! ♟️' },
    },
    '8-10': {
      tagline: { en: 'Find the minimum — every extra move you cut shows mastery 🎯', hi: 'न्यूनतम खोजो — हर अतिरिक्त कदम जो तुम काटते हो वह महारत दिखाता है 🎯', es: 'Encuentra el mínimo — cada movimiento extra que eliminas demuestra maestría 🎯' },
      steps: [
        { en: '📐 Think about the full solution before touching anything', hi: '📐 कुछ भी छूने से पहले पूरे समाधान के बारे में सोचो', es: '📐 Piensa en la solución completa antes de tocar nada' },
        { en: '🔢 Count your moves — can you do it in fewer the second time?', hi: '🔢 अपने कदम गिनो — क्या तुम दूसरी बार कम में कर सकते हो?', es: '🔢 Cuenta tus movimientos — ¿puedes hacerlo en menos la segunda vez?' },
        { en: '🔁 Notice: the pattern repeats — once you see it, every size becomes easy', hi: '🔁 ध्यान दो: पैटर्न दोहराता है — एक बार देखने के बाद, हर आकार आसान हो जाता है', es: '🔁 Nota: el patrón se repite — una vez que lo ves, cada tamaño se vuelve fácil' },
        { en: '💡 Try to explain the rule to someone — can you teach it?', hi: '💡 किसी को नियम समझाने की कोशिश करो — क्या तुम इसे सिखा सकते हो?', es: '💡 Intenta explicar la regla a alguien — ¿puedes enseñársela?' },
      ],
      cheer: { en: 'You found the optimal path — that IS mathematical thinking in action! 🧮', hi: 'तुमने इष्टतम रास्ता पाया — यही क्रिया में गणितीय सोच है! 🧮', es: '¡Encontraste el camino óptimo — ¡eso ES el pensamiento matemático en acción! 🧮' },
    },
    '11-13': {
      tagline: { en: 'Recursive thinking: the puzzle solves itself once you see the pattern 🧠', hi: 'रिकर्सिव सोच: पहेली खुद हल होती है एक बार जब तुम पैटर्न देखते हो 🧠', es: 'Pensamiento recursivo: el puzzle se resuelve solo una vez que ves el patrón 🧠' },
      steps: [
        { en: '🔍 Notice: solving 4 disks uses the same pattern as 3 — why?', hi: '🔍 ध्यान दो: 4 डिस्क हल करना 3 जैसा ही पैटर्न उपयोग करता है — क्यों?', es: '🔍 Nota: resolver 4 discos usa el mismo patrón que 3 — ¿por qué?' },
        { en: '🧮 Write out the steps before you start — then follow your own plan', hi: '🧮 शुरू करने से पहले कदम लिखो — फिर अपनी योजना का पालन करो', es: '🧮 Escribe los pasos antes de empezar — luego sigue tu propio plan' },
        { en: '🔁 The trick: move n-1 disks to the helper, move the biggest, then again', hi: '🔁 चाल: n-1 डिस्क हेल्पर पर ले जाओ, सबसे बड़े को हिलाओ, फिर दोबारा', es: '🔁 El truco: mueve n-1 discos al ayudante, mueve el más grande, luego repite' },
        { en: '💡 Can you explain it as a rule? If you can, you UNDERSTAND it!', hi: '💡 क्या तुम इसे एक नियम के रूप में समझा सकते हो? अगर हाँ, तो तुम इसे समझते हो!', es: '💡 ¿Puedes explicarlo como una regla? ¡Si puedes, lo ENTIENDES!' },
      ],
      cheer: { en: 'Recursive thinking is the foundation of computer science and mathematics — you are learning it by playing! 🖥️', hi: 'रिकर्सिव सोच कंप्यूटर साइंस और गणित की नींव है — तुम खेलकर इसे सीख रहे हो! 🖥️', es: '¡El pensamiento recursivo es la base de la informática y las matemáticas — lo estás aprendiendo jugando! 🖥️' },
    },
  },
  parentContent: {
    whatItDevelops: {
      en: 'Tower of Hanoi is one of the most powerful tools in cognitive training — it builds sequential planning, multi-step problem decomposition, patience under constraint, and the ability to reason about recursive patterns. These are the exact skills tested in computational thinking and advanced mathematics.',
      hi: 'हनोई टावर संज्ञानात्मक प्रशिक्षण में सबसे शक्तिशाली उपकरणों में से एक है — यह अनुक्रमिक योजना, बहु-चरण समस्या विघटन, बाधा के तहत धैर्य और पुनरावर्ती पैटर्न के बारे में तर्क करने की क्षमता बनाता है।',
      es: 'La Torre de Hanói es una de las herramientas más potentes del entrenamiento cognitivo — desarrolla la planificación secuencial, la descomposición de problemas en múltiples pasos, la paciencia bajo restricciones y la capacidad de razonar sobre patrones recursivos.',
    },
    whyItMatters: {
      en: 'The Tower of Hanoi has been used in neurological research for decades as a measure of frontal lobe executive function. Children who can plan multiple moves ahead — holding a goal state in mind while managing sub-goals — are practising the same mental machinery used in coding, chess, science, and complex decision-making.',
      hi: 'हनोई टावर का उपयोग दशकों से न्यूरोलॉजिकल शोध में फ्रंटल लोब कार्यकारी कार्य के माप के रूप में किया गया है।',
      es: 'La Torre de Hanói se ha utilizado en investigación neurológica durante décadas como medida de la función ejecutiva del lóbulo frontal.',
    },
    howToSupport: [
      {
        en: 'Play with a physical version — 3 glasses and 3 coins work perfectly. Let your child set it up and solve it while you watch. Ask "what are you thinking about?" not "what are you going to do?" — it encourages verbalising the plan.',
        hi: 'एक भौतिक संस्करण के साथ खेलें — 3 गिलास और 3 सिक्के बिल्कुल काम करते हैं। अपने बच्चे को इसे सेट करने और हल करने दें जबकि आप देखें। "तुम क्या सोच रहे हो?" पूछें "तुम क्या करने वाले हो?" नहीं।',
        es: 'Juega con una versión física — 3 vasos y 3 monedas funcionan perfectamente. Deja que tu hijo/a lo configure y lo resuelva mientras observas. Pregunta "¿en qué estás pensando?" no "¿qué vas a hacer?".',
      },
      {
        en: 'When they get stuck, don\'t solve it for them — instead ask: "What needs to happen BEFORE you can move the big one?" This question teaches problem decomposition.',
        hi: 'जब वे फंस जाएं, तो उनके लिए इसे हल न करें — इसके बजाय पूछें: "बड़े को हिलाने से पहले क्या होना चाहिए?" यह सवाल समस्या विघटन सिखाता है।',
        es: 'Cuando se queden atascados, no lo resuelvas por ellos — en cambio pregunta: "¿Qué necesita pasar ANTES de que puedas mover el grande?" Esta pregunta enseña la descomposición de problemas.',
      },
    ],
    conversationStarter: {
      en: '"You solved it — can you describe the rule you used in ONE sentence?"',
      hi: '"तुमने इसे हल कर लिया — क्या तुम एक वाक्य में उस नियम का वर्णन कर सकते हो जो तुमने उपयोग किया?"',
      es: '"Lo resolviste — ¿puedes describir la regla que usaste en UNA sola frase?"',
    },
    whatToExpect: {
      en: 'Initially, children make random moves and get stuck often. Within a few sessions, they slow down and start looking ahead — you\'ll notice a visible pause before each move as they think. That pause is the executive function growing. Older children will begin to notice the recursive pattern independently — a genuine mathematical insight.',
      hi: 'शुरू में, बच्चे यादृच्छिक कदम उठाते हैं और अक्सर फंस जाते हैं। कुछ सत्रों के भीतर, वे धीमे हो जाते हैं और आगे देखना शुरू करते हैं।',
      es: 'Inicialmente, los niños hacen movimientos aleatorios y se quedan atascados con frecuencia. En pocas sesiones, se ralentizan y empiezan a mirar hacia adelante — notarás una pausa visible antes de cada movimiento mientras piensan.',
    },
  },
};

// ── Registry ──────────────────────────────────────────────────────────────────

export const MODULE_INSIGHTS: Record<string, ModuleInsight> = {
  'think-feel': thinkFeel,
  'creative-lab': creativeLab,
  'focus-arena': focusArena,
  'quest-builder': questBuilder,
  'logic-detectives': logicDetectives,
  'clock-master': clockMaster,
  'hora-espanola': horaEspanola,
  'languagebee': languageBee,
  'lego': legoBuilder,
  'yoga': yogaKids,
  'santa-delivery': santaDelivery,
  'sudoku': spanishSudoku,
  'time-quest': timeQuest,
  'tower-hanoi': towerHanoi,
};

export function getModuleInsight(moduleId: string): ModuleInsight | null {
  return MODULE_INSIGHTS[moduleId] ?? null;
}

