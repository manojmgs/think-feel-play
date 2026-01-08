import { MultiLangQuestion } from '../multiLangQuestions';

export const thinkFeelQuestions: MultiLangQuestion[] = [
  // ==================== EASY (5-8 Years) ====================
  {
    id: 'tf-easy-1',
    story: {
      en: '🧸 Tommy lost his favorite teddy bear at the park.',
      es: '🧸 Tommy perdió su osito de peluche favorito en el parque.',
      hi: '🧸 टॉमी ने पार्क में अपना पसंदीदा टेडी बियर खो दिया।',
    },
    question: {
      en: 'How do you think Tommy feels?',
      es: '¿Cómo crees que se siente Tommy?',
      hi: 'आपको क्या लगता है टॉमी कैसा महसूस कर रहा है?',
    },
    options: [
      {
        text: { en: 'Happy', es: 'Feliz', hi: 'खुश' },
        emoji: '😊',
        isCorrect: false,
        feedback: {
          en: 'Think about how you would feel if you lost something special.',
          es: 'Piensa en cómo te sentirías si perdieras algo especial.',
          hi: 'सोचो अगर तुम कुछ खास खो दो तो कैसा लगेगा।',
        },
        wrongReason: {
          en: 'Losing something special makes us feel sad, not happy. Tommy loved his teddy bear!',
          es: 'Perder algo especial nos hace sentir tristes, no felices. ¡Tommy amaba su osito!',
          hi: 'कुछ खास खोने से हम दुखी होते हैं, खुश नहीं। टॉमी को अपना टेडी बियर बहुत पसंद था!',
        },
      },
      {
        text: { en: 'Sad', es: 'Triste', hi: 'उदास' },
        emoji: '😢',
        isCorrect: true,
        feedback: {
          en: 'Great job! Losing something we love makes us feel sad.',
          es: '¡Muy bien! Perder algo que amamos nos hace sentir tristes.',
          hi: 'शाबाश! जो हम प्यार करते हैं उसे खोने से हम उदास हो जाते हैं।',
        },
      },
      {
        text: { en: 'Angry', es: 'Enojado', hi: 'गुस्सा' },
        emoji: '😠',
        isCorrect: false,
        feedback: {
          en: 'He might feel a little angry, but mostly he would feel...',
          es: 'Puede que se sienta un poco enojado, pero sobre todo se sentiría...',
          hi: 'वह थोड़ा गुस्सा हो सकता है, लेकिन ज्यादातर वह महसूस करेगा...',
        },
        wrongReason: {
          en: 'While Tommy might be a little upset, losing a loved toy mostly makes us feel sad and miss it.',
          es: 'Aunque Tommy puede estar un poco molesto, perder un juguete querido nos hace sentir tristes.',
          hi: 'हालांकि टॉमी थोड़ा परेशान हो सकता है, प्यारा खिलौना खोने से हम उदास होते हैं।',
        },
      },
      {
        text: { en: 'Sleepy', es: 'Soñoliento', hi: 'नींद' },
        emoji: '😴',
        isCorrect: false,
        feedback: {
          en: 'Losing a teddy bear would make him feel something different.',
          es: 'Perder un osito lo haría sentir algo diferente.',
          hi: 'टेडी बियर खोने से वह कुछ अलग महसूस करेगा।',
        },
        wrongReason: {
          en: 'Being sleepy is about being tired. Losing something special creates a different feeling in our heart.',
          es: 'Tener sueño es estar cansado. Perder algo especial crea un sentimiento diferente.',
          hi: 'नींद आना थकान से होता है। कुछ खास खोने से दिल में अलग भावना आती है।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-2',
    story: {
      en: "🎂 It's Maya's birthday and she got a big cake with candles!",
      es: '🎂 ¡Es el cumpleaños de Maya y recibió un pastel grande con velas!',
      hi: '🎂 आज माया का जन्मदिन है और उसे मोमबत्तियों वाला बड़ा केक मिला!',
    },
    question: {
      en: 'How does Maya probably feel?',
      es: '¿Cómo se siente Maya probablemente?',
      hi: 'माया शायद कैसा महसूस कर रही है?',
    },
    options: [
      {
        text: { en: 'Excited', es: 'Emocionada', hi: 'उत्साहित' },
        emoji: '🤩',
        isCorrect: true,
        feedback: {
          en: 'Yes! Birthdays are exciting and make us feel happy!',
          es: '¡Sí! ¡Los cumpleaños son emocionantes y nos hacen felices!',
          hi: 'हाँ! जन्मदिन रोमांचक होते हैं और हमें खुश करते हैं!',
        },
      },
      {
        text: { en: 'Scared', es: 'Asustada', hi: 'डरी हुई' },
        emoji: '😨',
        isCorrect: false,
        feedback: {
          en: 'Birthday cakes are fun, not scary!',
          es: '¡Los pasteles de cumpleaños son divertidos, no dan miedo!',
          hi: 'जन्मदिन के केक मज़ेदार होते हैं, डरावने नहीं!',
        },
        wrongReason: {
          en: 'Birthday cakes with candles are meant for celebration! There is nothing to be scared of.',
          es: '¡Los pasteles con velas son para celebrar! No hay nada que temer.',
          hi: 'मोमबत्तियों वाले केक जश्न के लिए होते हैं! डरने की कोई बात नहीं।',
        },
      },
      {
        text: { en: 'Bored', es: 'Aburrida', hi: 'ऊबी हुई' },
        emoji: '😐',
        isCorrect: false,
        feedback: {
          en: 'Getting a cake is usually very exciting!',
          es: '¡Recibir un pastel suele ser muy emocionante!',
          hi: 'केक पाना आमतौर पर बहुत रोमांचक होता है!',
        },
        wrongReason: {
          en: 'Birthdays are special days with cake and celebrations. Most kids find this exciting, not boring!',
          es: 'Los cumpleaños son días especiales. ¡La mayoría de los niños lo encuentran emocionante!',
          hi: 'जन्मदिन खास दिन होते हैं। ज्यादातर बच्चों को यह रोमांचक लगता है!',
        },
      },
      {
        text: { en: 'Worried', es: 'Preocupada', hi: 'चिंतित' },
        emoji: '😟',
        isCorrect: false,
        feedback: {
          en: 'Birthday surprises are usually happy moments.',
          es: 'Las sorpresas de cumpleaños suelen ser momentos felices.',
          hi: 'जन्मदिन के सरप्राइज आमतौर पर खुशी के पल होते हैं।',
        },
        wrongReason: {
          en: 'Getting a birthday cake is a happy surprise! There is no reason to worry.',
          es: '¡Recibir un pastel es una sorpresa feliz! No hay razón para preocuparse.',
          hi: 'जन्मदिन का केक पाना एक खुशी का सरप्राइज है! चिंता की कोई बात नहीं।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-3',
    story: {
      en: '🎁 Sam received a gift he didn\'t like.',
      es: '🎁 Sam recibió un regalo que no le gustó.',
      hi: '🎁 सैम को एक ऐसा उपहार मिला जो उसे पसंद नहीं आया।',
    },
    question: {
      en: 'What is a polite way for Sam to react?',
      es: '¿Cuál es una forma educada de reaccionar para Sam?',
      hi: 'सैम के लिए प्रतिक्रिया देने का विनम्र तरीका क्या है?',
    },
    options: [
      {
        text: { en: 'Say "Thank you"', es: 'Decir "Gracias"', hi: '"धन्यवाद" कहें' },
        emoji: '🙏',
        isCorrect: true,
        feedback: {
          en: 'Saying thank you shows appreciation for the thought behind the gift.',
          es: 'Decir gracias muestra aprecio por el pensamiento detrás del regalo.',
          hi: 'धन्यवाद कहना उपहार के पीछे की सोच के लिए प्रशंसा दिखाता है।',
        },
      },
      {
        text: { en: 'Throw it away', es: 'Tirarlo', hi: 'इसे फेंक दें' },
        emoji: '🗑️',
        isCorrect: false,
        feedback: {
          en: 'Throwing a gift away is hurtful to the person who gave it.',
          es: 'Tirar un regalo es hiriente para la persona que lo dio.',
          hi: 'उपहार फेंकना देने वाले व्यक्ति के लिए दुखद है।',
        },
        wrongReason: {
          en: 'Even if we don\'t like a gift, we should respect the giver\'s feelings.',
          es: 'Incluso si no nos gusta un regalo, debemos respetar los sentimientos del donante.',
          hi: 'भले ही हमें उपहार पसंद न हो, हमें देने वाले की भावनाओं का सम्मान करना चाहिए।',
        },
      },
      {
        text: { en: 'Say "I hate it"', es: 'Decir "Lo odio"', hi: '"मुझे यह नफरत है" कहें' },
        emoji: '😠',
        isCorrect: false,
        feedback: {
          en: 'That would make the giver feel very sad.',
          es: 'Eso haría que el donante se sintiera muy triste.',
          hi: 'इससे देने वाले को बहुत दुख होगा।',
        },
        wrongReason: {
          en: 'It is important to be kind, even when we are disappointed.',
          es: 'Es importante ser amable, incluso cuando estamos decepcionados.',
          hi: 'निराश होने पर भी दयालु होना महत्वपूर्ण है।',
        },
      },
      {
        text: { en: 'Cry loudly', es: 'Llorar fuerte', hi: 'जोर से रोएं' },
        emoji: '😭',
        isCorrect: false,
        feedback: {
          en: 'Crying might make others uncomfortable.',
          es: 'Llorar podría incomodar a los demás.',
          hi: 'रोने से दूसरों को असहजता हो सकती है।',
        },
        wrongReason: {
          en: 'We can feel disappointed inside but still act politely outside.',
          es: 'Podemos sentirnos decepcionados por dentro pero actuar educadamente por fuera.',
          hi: 'हम अंदर से निराश महसूस कर सकते हैं लेकिन बाहर से विनम्रता से व्यवहार कर सकते हैं।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-4',
    story: {
      en: '🐕 A dog is wagging its tail and jumping up and down.',
      es: '🐕 Un perro está moviendo la cola y saltando arriba y abajo.',
      hi: '🐕 एक कुत्ता अपनी पूंछ हिला रहा है और ऊपर-नीचे कूद रहा है।',
    },
    question: {
      en: 'How is the dog feeling?',
      es: '¿Cómo se siente el perro?',
      hi: 'कुत्ता कैसा महसूस कर रहा है?',
    },
    options: [
      {
        text: { en: 'Happy', es: 'Feliz', hi: 'खुश' },
        emoji: '🐶',
        isCorrect: true,
        feedback: {
          en: 'Yes! Wagging tails usually mean a happy dog.',
          es: '¡Sí! Mover la cola generalmente significa un perro feliz.',
          hi: 'हाँ! पूंछ हिलाने का मतलब आमतौर पर खुश कुत्ता होता है।',
        },
      },
      {
        text: { en: 'Angry', es: 'Enojado', hi: 'गुस्सा' },
        emoji: '😠',
        isCorrect: false,
        feedback: {
          en: 'An angry dog might growl, not wag its tail happily.',
          es: 'Un perro enojado podría gruñir, no mover la cola felizmente.',
          hi: 'एक गुस्से वाला कुत्ता गुर्रा सकता है, खुशी से पूंछ नहीं हिलाएगा।',
        },
        wrongReason: {
          en: 'Body language tells us how someone feels. Jumping and wagging are happy signs.',
          es: 'El lenguaje corporal nos dice cómo se siente alguien. Saltar y mover la cola son signos de felicidad.',
          hi: 'शारीरिक भाषा हमें बताती है कि कोई कैसा महसूस करता है। कूदना और हिलाना खुशी के संकेत हैं।',
        },
      },
      {
        text: { en: 'Sad', es: 'Triste', hi: 'उदास' },
        emoji: '😢',
        isCorrect: false,
        feedback: {
          en: 'A sad dog would probably lie down quietly.',
          es: 'Un perro triste probablemente se acostaría en silencio.',
          hi: 'एक उदास कुत्ता शायद चुपचाप लेट जाएगा।',
        },
        wrongReason: {
          en: 'Sadness usually makes us less active, not jumping around.',
          es: 'La tristeza generalmente nos hace menos activos, no saltando.',
          hi: 'उदासी आमतौर पर हमें कम सक्रिय बनाती है, इधर-उधर कूदने वाला नहीं।',
        },
      },
      {
        text: { en: 'Scared', es: 'Asustado', hi: 'डरा हुआ' },
        emoji: '😨',
        isCorrect: false,
        feedback: {
          en: 'A scared dog might hide or tuck its tail.',
          es: 'Un perro asustado podría esconderse o meter la cola.',
          hi: 'एक डरा हुआ कुत्ता छिप सकता है या अपनी पूंछ दबा सकता है।',
        },
        wrongReason: {
          en: 'Fear makes us want to hide or run away, not play.',
          es: 'El miedo nos hace querer escondernos o huir, no jugar.',
          hi: 'डर हमें छिपाना या भागना चाहता है, खेलना नहीं।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-5',
    story: {
      en: '🌧️ It is raining outside and we cannot go to the park.',
      es: '🌧️ Está lloviendo afuera y no podemos ir al parque.',
      hi: '🌧️ बाहर बारिश हो रही है और हम पार्क नहीं जा सकते।',
    },
    question: {
      en: 'How might we feel?',
      es: '¿Cómo podríamos sentirnos?',
      hi: 'हम कैसा महसूस कर सकते हैं?',
    },
    options: [
      {
        text: { en: 'Disappointed', es: 'Decepcionado', hi: 'निराश' },
        emoji: '😞',
        isCorrect: true,
        feedback: {
          en: 'It is okay to feel disappointed when plans change.',
          es: 'Está bien sentirse decepcionado cuando los planes cambian.',
          hi: 'योजनाएँ बदलने पर निराश महसूस करना ठीक है।',
        },
      },
      {
        text: { en: 'Happy', es: 'Feliz', hi: 'खुश' },
        emoji: '😃',
        isCorrect: false,
        feedback: {
          en: 'Usually, missing out on fun makes us sad, not happy.',
          es: 'Por lo general, perderse la diversión nos pone tristes, no felices.',
          hi: 'आमतौर पर, मज़ा न कर पाने से हम दुखी होते हैं, खुश नहीं।',
        },
        wrongReason: {
          en: 'Most people feel sad when they cannot do what they wanted.',
          es: 'La mayoría de las personas se sienten tristes cuando no pueden hacer lo que querían.',
          hi: 'ज्यादातर लोग तब दुखी होते हैं जब वे वह नहीं कर पाते जो वे चाहते थे।',
        },
      },
      {
        text: { en: 'Scared', es: 'Asustado', hi: 'डरा हुआ' },
        emoji: '😨',
        isCorrect: false,
        feedback: {
          en: 'Rain is just water, it is not scary.',
          es: 'La lluvia es solo agua, no da miedo.',
          hi: 'बारिश सिर्फ पानी है, यह डरावना नहीं है।',
        },
        wrongReason: {
          en: 'Unless there is a big storm, rain itself is not scary.',
          es: 'A menos que haya una gran tormenta, la lluvia en sí no da miedo.',
          hi: 'जब तक कोई बड़ा तूफान न हो, बारिश अपने आप में डरावनी नहीं होती।',
        },
      },
      {
        text: { en: 'Hungry', es: 'Hambriento', hi: 'भूखा' },
        emoji: '😋',
        isCorrect: false,
        feedback: {
          en: 'Rain does not make us hungry.',
          es: 'La lluvia no nos da hambre.',
          hi: 'बारिश से हमें भूख नहीं लगती।',
        },
        wrongReason: {
          en: 'Feeling hungry comes from needing food, not from the weather.',
          es: 'Sentir hambre proviene de necesitar comida, no del clima.',
          hi: 'भूख लगना भोजन की आवश्यकता से आता है, मौसम से नहीं।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-6',
    story: {
      en: '🎨 Your friend drew a picture but made a mistake.',
      es: '🎨 Tu amigo hizo un dibujo pero cometió un error.',
      hi: '🎨 आपके दोस्त ने एक चित्र बनाया लेकिन एक गलती कर दी।',
    },
    question: {
      en: 'What is a kind thing to say?',
      es: '¿Qué es algo amable para decir?',
      hi: 'कहने के लिए एक दयालु बात क्या है?',
    },
    options: [
      {
        text: { en: 'It looks terrible', es: 'Se ve terrible', hi: 'यह भयानक लग रहा है' },
        emoji: '👎',
        isCorrect: false,
        feedback: {
          en: 'That is mean and would hurt their feelings.',
          es: 'Eso es malo y heriría sus sentimientos.',
          hi: 'यह मतलबी है और उनकी भावनाओं को चोट पहुँचाएगा।',
        },
        wrongReason: {
          en: 'We should try to encourage our friends, not make them feel bad.',
          es: 'Debemos tratar de animar a nuestros amigos, no hacerlos sentir mal.',
          hi: 'हमें अपने दोस्तों को प्रोत्साहित करने की कोशिश करनी चाहिए, उन्हें बुरा महसूस नहीं कराना चाहिए।',
        },
      },
      {
        text: { en: 'You can fix it!', es: '¡Puedes arreglarlo!', hi: 'आप इसे ठीक कर सकते हैं!' },
        emoji: '💪',
        isCorrect: true,
        feedback: {
          en: 'Encouraging words help friends keep trying.',
          es: 'Las palabras de aliento ayudan a los amigos a seguir intentándolo.',
          hi: 'प्रोत्साहित करने वाले शब्द दोस्तों को कोशिश करते रहने में मदद करते हैं।',
        },
      },
      {
        text: { en: 'I draw better', es: 'Yo dibujo mejor', hi: 'मैं बेहतर चित्र बनाता हूँ' },
        emoji: '😎',
        isCorrect: false,
        feedback: {
          en: 'Bragging is not polite.',
          es: 'Presumir no es educado.',
          hi: 'डींग मारना विनम्र नहीं है।',
        },
        wrongReason: {
          en: 'Comparing yourself to others can make them feel small.',
          es: 'Compararte con los demás puede hacerlos sentir pequeños.',
          hi: 'दूसरों से अपनी तुलना करने से वे छोटा महसूस कर सकते हैं।',
        },
      },
      {
        text: { en: 'Give up', es: 'Ríndete', hi: 'हार मान लो' },
        emoji: '🛑',
        isCorrect: false,
        feedback: {
          en: 'We should tell friends to keep going, not stop.',
          es: 'Deberíamos decirles a los amigos que sigan adelante, no que se detengan.',
          hi: 'हमें दोस्तों को आगे बढ़ते रहने के लिए कहना चाहिए, रुकने के लिए नहीं।',
        },
        wrongReason: {
          en: 'Mistakes are how we learn. Giving up stops learning.',
          es: 'Los errores son la forma en que aprendemos. Rendirse detiene el aprendizaje.',
          hi: 'गलतियाँ हम कैसे सीखते हैं। हार मानने से सीखना रुक जाता है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-7',
    story: {
      en: '👵 Grandma is carrying heavy bags.',
      es: '👵 La abuela lleva bolsas pesadas.',
      hi: '👵 दादी भारी बैग ले जा रही हैं।',
    },
    question: {
      en: 'What should you do?',
      es: '¿Qué deberías hacer?',
      hi: 'आपको क्या करना चाहिए?',
    },
    options: [
      {
        text: { en: 'Watch her', es: 'Mirarla', hi: 'उसे देखें' },
        emoji: '👀',
        isCorrect: false,
        feedback: {
          en: 'Just watching does not help.',
          es: 'Solo mirar no ayuda.',
          hi: 'सिर्फ देखने से मदद नहीं मिलती।',
        },
        wrongReason: {
          en: 'If someone needs help, we should offer it, not just stare.',
          es: 'Si alguien necesita ayuda, debemos ofrecerla, no solo mirar.',
          hi: 'अगर किसी को मदद की ज़रूरत है, तो हमें इसे पेश करना चाहिए, न कि सिर्फ घूरना चाहिए।',
        },
      },
      {
        text: { en: 'Ask to help', es: 'Pedir ayudar', hi: 'मदद करने के लिए पूछें' },
        emoji: '🤝',
        isCorrect: true,
        feedback: {
          en: 'Helping others is very kind and thoughtful.',
          es: 'Ayudar a los demás es muy amable y considerado.',
          hi: 'दूसरों की मदद करना बहुत दयालु और विचारशील है।',
        },
      },
      {
        text: { en: 'Run away', es: 'Huir', hi: 'भाग जाओ' },
        emoji: '🏃',
        isCorrect: false,
        feedback: {
          en: 'Running away is not helpful.',
          es: 'Huir no es útil.',
          hi: 'भागना मददगार नहीं है।',
        },
        wrongReason: {
          en: 'We should try to be helpful family members.',
          es: 'Debemos tratar de ser miembros útiles de la familia.',
          hi: 'हमें मददगार परिवार के सदस्य बनने की कोशिश करनी चाहिए।',
        },
      },
      {
        text: { en: 'Laugh', es: 'Reír', hi: 'हँसें' },
        emoji: '😆',
        isCorrect: false,
        feedback: {
          en: 'It is not funny when someone is struggling.',
          es: 'No es gracioso cuando alguien está luchando.',
          hi: 'जब कोई संघर्ष कर रहा होता है तो यह मज़ेदार नहीं होता है।',
        },
        wrongReason: {
          en: 'Laughing at someone working hard is rude.',
          es: 'Reírse de alguien que trabaja duro es grosero.',
          hi: 'कड़ी मेहनत करने वाले किसी व्यक्ति पर हँसना असभ्य है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-8',
    story: {
      en: '🧩 You and your brother want to play with the same toy.',
      es: '🧩 Tú y tu hermano quieren jugar con el mismo juguete.',
      hi: '🧩 आप और आपका भाई एक ही खिलौने के साथ खेलना चाहते हैं।',
    },
    question: {
      en: 'What is a fair solution?',
      es: '¿Cuál es una solución justa?',
      hi: 'एक निष्पक्ष समाधान क्या है?',
    },
    options: [
      {
        text: { en: 'Take turns', es: 'Turnarse', hi: 'बारी-बारी से लें' },
        emoji: '🔄',
        isCorrect: true,
        feedback: {
          en: 'Taking turns means everyone gets to play.',
          es: 'Turnarse significa que todos pueden jugar.',
          hi: 'बारी-बारी से लेने का मतलब है कि सभी को खेलने को मिलता है।',
        },
      },
      {
        text: { en: 'Keep it all', es: 'Quedárselo todo', hi: 'सब रख लो' },
        emoji: '✊',
        isCorrect: false,
        feedback: {
          en: 'That is not fair to your brother.',
          es: 'Eso no es justo para tu hermano.',
          hi: 'यह आपके भाई के लिए उचित नहीं है।',
        },
        wrongReason: {
          en: 'Sharing is caring. Keeping it all makes the other person sad.',
          es: 'Compartir es demostrar interés. Quedárselo todo pone triste a la otra persona.',
          hi: 'साझा करना देखभाल करना है। सब कुछ रखने से दूसरा व्यक्ति दुखी होता है।',
        },
      },
      {
        text: { en: 'Break it', es: 'Romperlo', hi: 'इसे तोड़ दो' },
        emoji: '🔨',
        isCorrect: false,
        feedback: {
          en: 'If you break it, no one can play.',
          es: 'Si lo rompes, nadie puede jugar.',
          hi: 'यदि आप इसे तोड़ते हैं, तो कोई भी नहीं खेल सकता है।',
        },
        wrongReason: {
          en: 'Breaking toys is wasteful and mean.',
          es: 'Romper juguetes es un desperdicio y es malo.',
          hi: 'खिलौने तोड़ना बेकार और मतलबी है।',
        },
      },
      {
        text: { en: 'Hide it', es: 'Esconderlo', hi: 'इसे छिपाएं' },
        emoji: '🙈',
        isCorrect: false,
        feedback: {
          en: 'Hiding it is not sharing.',
          es: 'Esconderlo no es compartir.',
          hi: 'इसे छिपाना साझा करना नहीं है।',
        },
        wrongReason: {
          en: 'It is better to solve the problem than to hide from it.',
          es: 'Es mejor resolver el problema que esconderse de él.',
          hi: 'समस्या से छिपने की तुलना में उसे हल करना बेहतर है।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-9',
    story: {
      en: '🗣️ Someone is talking while the teacher is speaking.',
      es: '🗣️ Alguien está hablando mientras el maestro está hablando.',
      hi: '🗣️ जब शिक्षक बोल रहे होते हैं तो कोई बात कर रहा होता है।',
    },
    question: {
      en: 'Is this respectful?',
      es: '¿Es esto respetuoso?',
      hi: 'क्या यह सम्मानजनक है?',
    },
    options: [
      {
        text: { en: 'No', es: 'No', hi: 'नहीं' },
        emoji: '❌',
        isCorrect: true,
        feedback: {
          en: 'We should listen when others are speaking.',
          es: 'Debemos escuchar cuando otros están hablando.',
          hi: 'जब दूसरे बोल रहे हों तो हमें सुनना चाहिए।',
        },
      },
      {
        text: { en: 'Yes', es: 'Sí', hi: 'हाँ' },
        emoji: '✅',
        isCorrect: false,
        feedback: {
          en: 'Interrupting is not polite.',
          es: 'Interrumpir no es educado.',
          hi: 'बीच में बोलना विनम्र नहीं है।',
        },
        wrongReason: {
          en: 'Respect means listening and waiting for your turn.',
          es: 'El respeto significa escuchar y esperar tu turno.',
          hi: 'सम्मान का अर्थ है सुनना और अपनी बारी का इंतजार करना।',
        },
      },
      {
        text: { en: 'Maybe', es: 'Tal vez', hi: 'शायद' },
        emoji: '🤷',
        isCorrect: false,
        feedback: {
          en: 'It is usually not respectful to talk over others.',
          es: 'Por lo general, no es respetuoso hablar por encima de los demás.',
          hi: 'आमतौर पर दूसरों के ऊपर बात करना सम्मानजनक नहीं होता है।',
        },
        wrongReason: {
          en: 'Unless it is an emergency, we should be quiet and listen.',
          es: 'A menos que sea una emergencia, debemos estar callados y escuchar.',
          hi: 'जब तक कोई आपात स्थिति न हो, हमें शांत रहना चाहिए और सुनना चाहिए।',
        },
      },
      {
        text: { en: 'Only if loud', es: 'Solo si es fuerte', hi: 'केवल अगर जोर से' },
        emoji: '🔊',
        isCorrect: false,
        feedback: {
          en: 'Even quiet talking can be distracting.',
          es: 'Incluso hablar en voz baja puede distraer.',
          hi: 'धीमी बात भी विचलित करने वाली हो सकती है।',
        },
        wrongReason: {
          en: 'Any talking can stop others from hearing the teacher.',
          es: 'Cualquier conversación puede impedir que otros escuchen al maestro.',
          hi: 'कोई भी बात दूसरों को शिक्षक को सुनने से रोक सकती है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'tf-easy-10',
    story: {
      en: '🏆 Your team lost the soccer game.',
      es: '🏆 Tu equipo perdió el partido de fútbol.',
      hi: '🏆 आपकी टीम सॉकर गेम हार गई।',
    },
    question: {
      en: 'What is good sportsmanship?',
      es: '¿Qué es el buen espíritu deportivo?',
      hi: 'अच्छी खेल भावना क्या है?',
    },
    options: [
      {
        text: { en: 'Say "Good game"', es: 'Decir "Buen juego"', hi: '"अच्छा खेल" कहें' },
        emoji: '🤝',
        isCorrect: true,
        feedback: {
          en: 'Congratulating the other team is very grown up.',
          es: 'Felicitar al otro equipo es muy maduro.',
          hi: 'दूसरी टीम को बधाई देना बहुत परिपक्व है।',
        },
      },
      {
        text: { en: 'Yell at team', es: 'Gritarle al equipo', hi: 'टीम पर चिल्लाओ' },
        emoji: '🤬',
        isCorrect: false,
        feedback: {
          en: 'Yelling makes teammates feel bad.',
          es: 'Gritar hace que los compañeros de equipo se sientan mal.',
          hi: 'चिल्लाने से साथियों को बुरा लगता है।',
        },
        wrongReason: {
          en: 'We win and lose as a team. We should support each other.',
          es: 'Ganamos y perdemos como equipo. Debemos apoyarnos mutuamente.',
          hi: 'हम एक टीम के रूप में जीतते और हारते हैं। हमें एक-दूसरे का समर्थन करना चाहिए।',
        },
      },
      {
        text: { en: 'Cry on field', es: 'Llorar en el campo', hi: 'मैदान पर रोना' },
        emoji: '😢',
        isCorrect: false,
        feedback: {
          en: 'It is okay to be sad, but we should try to be strong.',
          es: 'Está bien estar triste, pero debemos tratar de ser fuertes.',
          hi: 'दुखी होना ठीक है, लेकिन हमें मजबूत होने की कोशिश करनी चाहिए।',
        },
        wrongReason: {
          en: 'Good sportsmanship means handling loss with grace.',
          es: 'El buen espíritu deportivo significa manejar la pérdida con gracia.',
          hi: 'अच्छी खेल भावना का मतलब है हार को शालीनता से संभालना।',
        },
      },
      {
        text: { en: 'Pop the ball', es: 'Reventar la pelota', hi: 'गेंद को फोड़ो' },
        emoji: '📌',
        isCorrect: false,
        feedback: {
          en: 'That ruins the game for everyone.',
          es: 'Eso arruina el juego para todos.',
          hi: 'यह सभी के लिए खेल को बर्बाद कर देता है।',
        },
        wrongReason: {
          en: 'Being angry does not change the score. We should respect the game.',
          es: 'Estar enojado no cambia el marcador. Debemos respetar el juego.',
          hi: 'गुस्सा होने से स्कोर नहीं बदलता। हमें खेल का सम्मान करना चाहिए।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  // ==================== MEDIUM (9-12 Years) ====================
  {
    id: 'tf-medium-1',
    story: {
      en: '🏫 Sarah sees a new student sitting alone at lunch.',
      es: '🏫 Sarah ve a un estudiante nuevo sentado solo en el almuerzo.',
      hi: '🏫 सारा लंच में एक नए छात्र को अकेले बैठे देखती है।',
    },
    question: {
      en: 'What is the kindest thing Sarah can do?',
      es: '¿Qué es lo más amable que puede hacer Sarah?',
      hi: 'सारा सबसे दयालु काम क्या कर सकती है?',
    },
    options: [
      {
        text: { en: 'Ignore him', es: 'Ignorarlo', hi: 'उसे अनदेखा करें' },
        emoji: '😶',
        isCorrect: false,
        feedback: {
          en: 'Ignoring someone can make them feel lonely.',
          es: 'Ignorar a alguien puede hacerlo sentir solo.',
          hi: 'किसी को अनदेखा करने से वह अकेला महसूस कर सकता है।',
        },
        wrongReason: {
          en: 'Ignoring someone who is alone doesn\'t help them feel welcome. It might make them feel invisible.',
          es: 'Ignorar a alguien que está solo no ayuda a que se sienta bienvenido. Puede hacer que se sienta invisible.',
          hi: 'अकेले व्यक्ति को अनदेखा करने से उसे स्वागत महसूस नहीं होता। इससे उसे अदृश्य महसूस हो सकता है।',
        },
      },
      {
        text: { en: 'Invite him to sit', es: 'Invitarlo a sentarse', hi: 'उसे बैठने के लिए आमंत्रित करें' },
        emoji: '👋',
        isCorrect: true,
        feedback: {
          en: 'That is very kind! Including others makes everyone feel good.',
          es: '¡Eso es muy amable! Incluir a otros hace que todos se sientan bien.',
          hi: 'यह बहुत दयालु है! दूसरों को शामिल करने से सभी को अच्छा लगता है।',
        },
      },
      {
        text: { en: 'Laugh at him', es: 'Reírse de él', hi: 'उस पर हँसें' },
        emoji: '😆',
        isCorrect: false,
        feedback: {
          en: 'Laughing at someone is hurtful and mean.',
          es: 'Reírse de alguien es hiriente y cruel.',
          hi: 'किसी पर हँसना दुखद और मतलबी है।',
        },
        wrongReason: {
          en: 'Laughing at someone creates sadness and hurt feelings. Kindness builds friendship.',
          es: 'Reírse de alguien crea tristeza y sentimientos heridos. La amabilidad construye amistad.',
          hi: 'किसी पर हँसने से दुख और चोट पहुँचती है। दयालुता दोस्ती बनाती है।',
        },
      },
      {
        text: { en: 'Tell the teacher', es: 'Decirle al maestro', hi: 'शिक्षक को बताएं' },
        emoji: '👩‍🏫',
        isCorrect: false,
        feedback: {
          en: 'The teacher can help, but Sarah can be a friend directly.',
          es: 'El maestro puede ayudar, pero Sarah puede ser una amiga directamente.',
          hi: 'शिक्षक मदद कर सकता है, लेकिन सारा सीधे दोस्त बन सकती है।',
        },
        wrongReason: {
          en: 'While telling a teacher isn\'t bad, inviting him herself shows personal kindness and friendship.',
          es: 'Aunque decirle a un maestro no es malo, invitarlo ella misma muestra amabilidad personal y amistad.',
          hi: 'शिक्षक को बताना बुरा नहीं है, लेकिन उसे खुद आमंत्रित करना व्यक्तिगत दयालुता और दोस्ती दिखाता है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'medium',
    ageGroup: '9-12',
  },
  // ==================== HARD (College/Adult) ====================
  {
    id: 'tf-hard-1',
    story: {
      en: '💼 Your colleague presents an idea that you know won\'t work because of budget constraints.',
      es: '💼 Tu colega presenta una idea que sabes que no funcionará debido a restricciones presupuestarias.',
      hi: '💼 आपका सहकर्मी एक विचार प्रस्तुत करता है जो आप जानते हैं कि बजट की कमी के कारण काम नहीं करेगा।',
    },
    question: {
      en: 'What is the most constructive way to respond?',
      es: '¿Cuál es la forma más constructiva de responder?',
      hi: 'प्रतिक्रिया देने का सबसे रचनात्मक तरीका क्या है?',
    },
    options: [
      {
        text: { en: 'Interrupt immediately', es: 'Interrumpir inmediatamente', hi: 'तुरंत बीच में रोकें' },
        emoji: '✋',
        isCorrect: false,
        feedback: {
          en: 'Interrupting can be seen as disrespectful and dismissive.',
          es: 'Interrumpir puede verse como una falta de respeto y despectivo.',
          hi: 'बीच में रोकना अपमानजनक और खारिज करने वाला माना जा सकता है।',
        },
        wrongReason: {
          en: 'Interrupting stops the flow of ideas and can damage professional relationships. It\'s better to listen first.',
          es: 'Interrumpir detiene el flujo de ideas y puede dañar las relaciones profesionales. Es mejor escuchar primero.',
          hi: 'बीच में रोकने से विचारों का प्रवाह रुक जाता है और पेशेवर रिश्तों को नुकसान पहुंच सकता है। पहले सुनना बेहतर है।',
        },
      },
      {
        text: { en: 'Listen, then explain constraints', es: 'Escuchar, luego explicar restricciones', hi: 'सुनें, फिर बाधाओं को समझाएं' },
        emoji: '👂',
        isCorrect: true,
        feedback: {
          en: 'Excellent. Validating their effort before addressing the issue maintains morale.',
          es: 'Excelente. Validar su esfuerzo antes de abordar el problema mantiene la moral.',
          hi: 'बहुत बढ़िया। मुद्दे को संबोधित करने से पहले उनके प्रयास को मान्य करना मनोबल बनाए रखता है।',
        },
      },
      {
        text: { en: 'Laugh at the idea', es: 'Reírse de la idea', hi: 'विचार पर हँसें' },
        emoji: '😂',
        isCorrect: false,
        feedback: {
          en: 'Mocking ideas creates a toxic work environment.',
          es: 'Burlarse de las ideas crea un ambiente de trabajo tóxico.',
          hi: 'विचारों का मजाक उड़ाना एक विषाक्त कार्य वातावरण बनाता है।',
        },
        wrongReason: {
          en: 'Laughing at a colleague\'s suggestion is unprofessional and discourages future innovation.',
          es: 'Reírse de la sugerencia de un colega es poco profesional y desalienta la innovación futura.',
          hi: 'सहकर्मी के सुझाव पर हँसना अव्यवसायिक है और भविष्य के नवाचार को हतोत्साहित करता है।',
        },
      },
      {
        text: { en: 'Stay silent', es: 'Mantenerse en silencio', hi: 'चुप रहें' },
        emoji: '🤐',
        isCorrect: false,
        feedback: {
          en: 'Silence might let the team pursue an unviable path.',
          es: 'El silencio podría dejar que el equipo siga un camino inviable.',
          hi: 'चुप्पी टीम को एक अव्यवहारिक रास्ते पर ले जा सकती है।',
        },
        wrongReason: {
          en: 'Staying silent when you have critical information (budget constraints) is passive and unhelpful to the project\'s success.',
          es: 'Mantenerse en silencio cuando tienes información crítica (restricciones presupuestarias) es pasivo y no ayuda al éxito del proyecto.',
          hi: 'जब आपके पास महत्वपूर्ण जानकारी (बजट की कमी) हो तो चुप रहना निष्क्रिय है और परियोजना की सफलता में मददगार नहीं है।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-2',
    story: {
      en: '👔 You are interviewing a candidate who is very nervous.',
      es: '👔 Estás entrevistando a un candidato que está muy nervioso.',
      hi: '👔 आप एक उम्मीदवार का साक्षात्कार ले रहे हैं जो बहुत घबराया हुआ है।',
    },
    question: {
      en: 'How can you help them perform their best?',
      es: '¿Cómo puedes ayudarlos a rendir al máximo?',
      hi: 'आप उन्हें अपना सर्वश्रेष्ठ प्रदर्शन करने में कैसे मदद कर सकते हैं?',
    },
    options: [
      {
        text: { en: 'Rush them', es: 'Apurarlos', hi: 'उन्हें जल्दी करें' },
        emoji: '⏱️',
        isCorrect: false,
        feedback: {
          en: 'Pressure increases anxiety.',
          es: 'La presión aumenta la ansiedad.',
          hi: 'दबाव चिंता बढ़ाता है।',
        },
        wrongReason: {
          en: 'Rushing a nervous person will likely make them make more mistakes.',
          es: 'Apurar a una persona nerviosa probablemente hará que cometa más errores.',
          hi: 'घबराए हुए व्यक्ति को जल्दी करने से वे अधिक गलतियाँ कर सकते हैं।',
        },
      },
      {
        text: { en: 'Offer water and a smile', es: 'Ofrecer agua y una sonrisa', hi: 'पानी और मुस्कान दें' },
        emoji: '😊',
        isCorrect: true,
        feedback: {
          en: 'Small gestures of kindness reduce tension.',
          es: 'Los pequeños gestos de amabilidad reducen la tensión.',
          hi: 'दयालुता के छोटे इशारे तनाव को कम करते हैं।',
        },
      },
      {
        text: { en: 'End the interview', es: 'Terminar la entrevista', hi: 'साक्षात्कार समाप्त करें' },
        emoji: '🚪',
        isCorrect: false,
        feedback: {
          en: 'That is unfair to the candidate.',
          es: 'Eso es injusto para el candidato.',
          hi: 'यह उम्मीदवार के लिए अनुचित है।',
        },
        wrongReason: {
          en: 'Nerves are normal. Give them a chance to settle in.',
          es: 'Los nervios son normales. Dales la oportunidad de calmarse.',
          hi: 'घबराहट सामान्य है। उन्हें व्यवस्थित होने का मौका दें।',
        },
      },
      {
        text: { en: 'Check your phone', es: 'Revisar tu teléfono', hi: 'अपना फोन चेक करें' },
        emoji: '📱',
        isCorrect: false,
        feedback: {
          en: 'That is disrespectful and distracting.',
          es: 'Eso es irrespetuoso y distrae.',
          hi: 'यह अपमानजनक और विचलित करने वाला है।',
        },
        wrongReason: {
          en: 'Checking your phone shows disinterest and increases the candidate\'s anxiety.',
          es: 'Revisar tu teléfono muestra desinterés y aumenta la ansiedad del candidato.',
          hi: 'अपना फोन चेक करना अरुचि दिखाता है और उम्मीदवार की चिंता बढ़ाता है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-3',
    story: {
      en: '📉 Your team missed a critical deadline.',
      es: '📉 Tu equipo no cumplió con una fecha límite crítica.',
      hi: '📉 आपकी टीम एक महत्वपूर्ण समय सीमा से चूक गई।',
    },
    question: {
      en: 'What is the most effective leadership approach?',
      es: '¿Cuál es el enfoque de liderazgo más efectivo?',
      hi: 'सबसे प्रभावी नेतृत्व दृष्टिकोण क्या है?',
    },
    options: [
      {
        text: { en: 'Blame the intern', es: 'Culpar al pasante', hi: 'इंटर्न को दोष दें' },
        emoji: '👉',
        isCorrect: false,
        feedback: {
          en: 'Scapegoating destroys trust.',
          es: 'Buscar chivos expiatorios destruye la confianza.',
          hi: 'बलि का बकरा बनाना विश्वास को नष्ट करता है।',
        },
        wrongReason: {
          en: 'Leaders take responsibility. Blaming others creates a toxic culture.',
          es: 'Los líderes asumen la responsabilidad. Culpar a otros crea una cultura tóxica.',
          hi: 'नेता जिम्मेदारी लेते हैं। दूसरों को दोष देना एक विषाक्त संस्कृति बनाता है।',
        },
      },
      {
        text: { en: 'Analyze the root cause', es: 'Analizar la causa raíz', hi: 'मूल कारण का विश्लेषण करें' },
        emoji: '🔍',
        isCorrect: true,
        feedback: {
          en: 'Understanding "why" prevents future failures.',
          es: 'Entender el "por qué" previene fallas futuras.',
          hi: '"क्यों" को समझना भविष्य की विफलताओं को रोकता है।',
        },
      },
      {
        text: { en: 'Ignore it', es: 'Ignorarlo', hi: 'इसे अनदेखा करें' },
        emoji: '🙈',
        isCorrect: false,
        feedback: {
          en: 'Ignoring problems leads to more problems.',
          es: 'Ignorar los problemas conduce a más problemas.',
          hi: 'समस्याओं को अनदेखा करने से और समस्याएं पैदा होती हैं।',
        },
        wrongReason: {
          en: 'A missed deadline is a symptom of a process issue that needs addressing.',
          es: 'Una fecha límite perdida es un síntoma de un problema de proceso que debe abordarse.',
          hi: 'छूटी हुई समय सीमा एक प्रक्रिया समस्या का लक्षण है जिसे संबोधित करने की आवश्यकता है।',
        },
      },
      {
        text: { en: 'Yell at everyone', es: 'Gritarle a todos', hi: 'सब पर चिल्लाओ' },
        emoji: '📢',
        isCorrect: false,
        feedback: {
          en: 'Fear does not improve performance.',
          es: 'El miedo no mejora el rendimiento.',
          hi: 'डर प्रदर्शन में सुधार नहीं करता है।',
        },
        wrongReason: {
          en: 'Yelling demoralizes the team and reduces productivity.',
          es: 'Gritar desmoraliza al equipo y reduce la productividad.',
          hi: 'चिल्लाने से टीम का मनोबल गिरता है और उत्पादकता कम होती है।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-4',
    story: {
      en: '💬 A friend reveals a secret that could harm them.',
      es: '💬 Un amigo revela un secreto que podría dañarlos.',
      hi: '💬 एक दोस्त एक रहस्य बताता है जो उन्हें नुकसान पहुंचा सकता है।',
    },
    question: {
      en: 'How do you balance loyalty and safety?',
      es: '¿Cómo equilibras la lealtad y la seguridad?',
      hi: 'आप वफादारी और सुरक्षा को कैसे संतुलित करते हैं?',
    },
    options: [
      {
        text: { en: 'Keep it secret', es: 'Mantenerlo en secreto', hi: 'इसे गुप्त रखें' },
        emoji: '🤐',
        isCorrect: false,
        feedback: {
          en: 'Safety comes first.',
          es: 'La seguridad es lo primero.',
          hi: 'सुरक्षा पहले आती है।',
        },
        wrongReason: {
          en: 'If someone is in danger, keeping a secret can be harmful. Seek professional help.',
          es: 'Si alguien está en peligro, guardar un secreto puede ser perjudicial. Busca ayuda profesional.',
          hi: 'यदि कोई खतरे में है, तो रहस्य रखना हानिकारक हो सकता है। पेशेवर मदद लें।',
        },
      },
      {
        text: { en: 'Seek professional help', es: 'Buscar ayuda profesional', hi: 'पेशेवर मदद लें' },
        emoji: '🆘',
        isCorrect: true,
        feedback: {
          en: 'Protecting a life is the highest form of friendship.',
          es: 'Proteger una vida es la forma más alta de amistad.',
          hi: 'जीवन की रक्षा करना दोस्ती का सबसे ऊंचा रूप है।',
        },
      },
      {
        text: { en: 'Gossip about it', es: 'Chismear sobre ello', hi: 'इसके बारे में गपशप करें' },
        emoji: '🗣️',
        isCorrect: false,
        feedback: {
          en: 'Gossiping betrays trust.',
          es: 'Chismear traiciona la confianza.',
          hi: 'गपशप विश्वासघात करती है।',
        },
        wrongReason: {
          en: 'Spreading rumors is hurtful and unhelpful.',
          es: 'Difundir rumores es hiriente e inútil.',
          hi: 'अफवाहें फैलाना दुखद और अनुपयोगी है।',
        },
      },
      {
        text: { en: 'Judge them', es: 'Juzgarlos', hi: 'उन्हें जज करें' },
        emoji: '⚖️',
        isCorrect: false,
        feedback: {
          en: 'Judgment pushes people away.',
          es: 'El juicio aleja a las personas.',
          hi: 'निर्णय लोगों को दूर धकेल देता है।',
        },
        wrongReason: {
          en: 'They need support, not criticism.',
          es: 'Necesitan apoyo, no críticas.',
          hi: 'उन्हें समर्थन की जरूरत है, आलोचना की नहीं।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-5',
    story: {
      en: '📧 You receive an email with a tone that seems angry.',
      es: '📧 Recibes un correo electrónico con un tono que parece enojado.',
      hi: '📧 आपको एक ईमेल मिलता है जिसका स्वर गुस्से वाला लगता है।',
    },
    question: {
      en: 'What is the best first step?',
      es: '¿Cuál es el mejor primer paso?',
      hi: 'सबसे अच्छा पहला कदम क्या है?',
    },
    options: [
      {
        text: { en: 'Reply angrily', es: 'Responder enojado', hi: 'गुस्से में जवाब दें' },
        emoji: '😠',
        isCorrect: false,
        feedback: {
          en: 'Escalating conflict is unprofessional.',
          es: 'Escalar el conflicto es poco profesional.',
          hi: 'संघर्ष को बढ़ाना अव्यवसायिक है।',
        },
        wrongReason: {
          en: 'Responding with anger usually makes the situation worse.',
          es: 'Responder con ira generalmente empeora la situación.',
          hi: 'गुस्से से जवाब देने से आमतौर पर स्थिति और खराब हो जाती है।',
        },
      },
      {
        text: { en: 'Wait and re-read', es: 'Esperar y volver a leer', hi: 'प्रतीक्षा करें और फिर से पढ़ें' },
        emoji: '⏳',
        isCorrect: true,
        feedback: {
          en: 'Tone is hard to read in text. Cooling off helps.',
          es: 'El tono es difícil de leer en el texto. Calmarse ayuda.',
          hi: 'टेक्स्ट में टोन पढ़ना मुश्किल है। शांत होने से मदद मिलती है।',
        },
      },
      {
        text: { en: 'Delete it', es: 'Eliminarlo', hi: 'इसे हटा दें' },
        emoji: '🗑️',
        isCorrect: false,
        feedback: {
          en: 'Ignoring work emails is not a solution.',
          es: 'Ignorar los correos electrónicos de trabajo no es una solución.',
          hi: 'काम के ईमेल को अनदेखा करना कोई समाधान नहीं है।',
        },
        wrongReason: {
          en: 'You need to address the content of the email professionally.',
          es: 'Necesitas abordar el contenido del correo electrónico profesionalmente.',
          hi: 'आपको ईमेल की सामग्री को पेशेवर रूप से संबोधित करने की आवश्यकता है।',
        },
      },
      {
        text: { en: 'Forward to everyone', es: 'Reenviar a todos', hi: 'सभी को फॉरवर्ड करें' },
        emoji: '📨',
        isCorrect: false,
        feedback: {
          en: 'Public shaming is toxic.',
          es: 'La humillación pública es tóxica.',
          hi: 'सार्वजनिक शर्मिंदगी विषाक्त है।',
        },
        wrongReason: {
          en: 'Keep the conflict private between you and the sender.',
          es: 'Mantén el conflicto privado entre tú y el remitente.',
          hi: 'संघर्ष को अपने और प्रेषक के बीच निजी रखें।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-6',
    story: {
      en: '🔄 A long-term project is failing despite hard work.',
      es: '🔄 Un proyecto a largo plazo está fallando a pesar del trabajo duro.',
      hi: '🔄 कड़ी मेहनत के बावजूद एक दीर्घकालिक परियोजना विफल हो रही है।',
    },
    question: {
      en: 'What is the sunk cost fallacy?',
      es: '¿Qué es la falacia del costo hundido?',
      hi: 'डूब लागत भ्रांति क्या है?',
    },
    options: [
      {
        text: { en: 'Keep spending because you already spent', es: 'Seguir gastando porque ya gastaste', hi: 'खर्च करते रहें क्योंकि आपने पहले ही खर्च कर दिया है' },
        emoji: '💸',
        isCorrect: false,
        feedback: {
          en: 'This is the definition of the fallacy, not the solution.',
          es: 'Esta es la definición de la falacia, no la solución.',
          hi: 'यह भ्रांति की परिभाषा है, समाधान नहीं।',
        },
        wrongReason: {
          en: 'Continuing just because of past investment leads to more loss.',
          es: 'Continuar solo por la inversión pasada conduce a más pérdidas.',
          hi: 'सिर्फ पिछले निवेश के कारण जारी रखने से और नुकसान होता है।',
        },
      },
      {
        text: { en: 'Evaluate future value only', es: 'Evaluar el valor futuro solamente', hi: 'केवल भविष्य के मूल्य का मूल्यांकन करें' },
        emoji: '📈',
        isCorrect: true,
        feedback: {
          en: 'Correct. Decisions should be based on future prospects.',
          es: 'Correcto. Las decisiones deben basarse en las perspectivas futuras.',
          hi: 'सही। निर्णय भविष्य की संभावनाओं पर आधारित होने चाहिए।',
        },
      },
      {
        text: { en: 'Work harder blindly', es: 'Trabajar más duro ciegamente', hi: 'आंख बंद करके कड़ी मेहनत करें' },
        emoji: '😓',
        isCorrect: false,
        feedback: {
          en: 'Effort does not guarantee success if the direction is wrong.',
          es: 'El esfuerzo no garantiza el éxito si la dirección es incorrecta.',
          hi: 'यदि दिशा गलत है तो प्रयास सफलता की गारंटी नहीं देता है।',
        },
        wrongReason: {
          en: 'You need to work smarter, not just harder.',
          es: 'Necesitas trabajar de manera más inteligente, no solo más duro.',
          hi: 'आपको केवल कड़ी मेहनत नहीं, बल्कि होशियारी से काम करने की जरूरत है।',
        },
      },
      {
        text: { en: 'Blame the market', es: 'Culpar al mercado', hi: 'बाजार को दोष दें' },
        emoji: '📉',
        isCorrect: false,
        feedback: {
          en: 'External factors matter, but internal decisions are key.',
          es: 'Los factores externos importan, pero las decisiones internas son clave.',
          hi: 'बाहरी कारक मायने रखते हैं, लेकिन आंतरिक निर्णय महत्वपूर्ण हैं।',
        },
        wrongReason: {
          en: 'Focus on what you can control.',
          es: 'Concéntrate en lo que puedes controlar.',
          hi: 'उस पर ध्यान दें जिसे आप नियंत्रित कर सकते हैं।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-7',
    story: {
      en: '🗣️ You are in a heated political debate with a family member.',
      es: '🗣️ Estás en un acalorado debate político con un miembro de la familia.',
      hi: '🗣️ आप परिवार के किसी सदस्य के साथ तीखी राजनीतिक बहस में हैं।',
    },
    question: {
      en: 'What is the goal of a healthy conversation?',
      es: '¿Cuál es el objetivo de una conversación saludable?',
      hi: 'एक स्वस्थ बातचीत का लक्ष्य क्या है?',
    },
    options: [
      {
        text: { en: 'To win', es: 'Ganar', hi: 'जीतना' },
        emoji: '🏆',
        isCorrect: false,
        feedback: {
          en: 'Conversations are not battles.',
          es: 'Las conversaciones no son batallas.',
          hi: 'बातचीत लड़ाई नहीं है।',
        },
        wrongReason: {
          en: 'Trying to "win" usually damages the relationship.',
          es: 'Tratar de "ganar" generalmente daña la relación.',
          hi: '"जीतने" की कोशिश आमतौर पर रिश्ते को नुकसान पहुंचाती है।',
        },
      },
      {
        text: { en: 'To understand', es: 'Entender', hi: 'समझना' },
        emoji: '🤝',
        isCorrect: true,
        feedback: {
          en: 'Understanding builds connection even without agreement.',
          es: 'La comprensión construye conexión incluso sin acuerdo.',
          hi: 'समझ बिना सहमति के भी संबंध बनाती है।',
        },
      },
      {
        text: { en: 'To shout louder', es: 'Gritar más fuerte', hi: 'जोर से चिल्लाना' },
        emoji: '📢',
        isCorrect: false,
        feedback: {
          en: 'Volume does not make you right.',
          es: 'El volumen no te da la razón.',
          hi: 'आवाज़ आपको सही नहीं बनाती।',
        },
        wrongReason: {
          en: 'Shouting shuts down communication.',
          es: 'Gritar cierra la comunicación.',
          hi: 'चिल्लाने से संचार बंद हो जाता है।',
        },
      },
      {
        text: { en: 'To mock them', es: 'Burlarse de ellos', hi: 'उनका मजाक उड़ाना' },
        emoji: '🤡',
        isCorrect: false,
        feedback: {
          en: 'Mockery is destructive.',
          es: 'La burla es destructiva.',
          hi: 'मजाक विनाशकारी है।',
        },
        wrongReason: {
          en: 'Respect is essential for any dialogue.',
          es: 'El respeto es esencial para cualquier diálogo.',
          hi: 'किसी भी संवाद के लिए सम्मान आवश्यक है।',
        },
      },
    ],
    skill: 'empathy',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-8',
    story: {
      en: '💼 You made a mistake that cost the company money.',
      es: '💼 Cometiste un error que le costó dinero a la empresa.',
      hi: '💼 आपने एक गलती की जिससे कंपनी को पैसे का नुकसान हुआ।',
    },
    question: {
      en: 'What shows professional maturity?',
      es: '¿Qué demuestra madurez profesional?',
      hi: 'पेशेवर परिपक्वता क्या दर्शाता है?',
    },
    options: [
      {
        text: { en: 'Hide the evidence', es: 'Ocultar la evidencia', hi: 'सबूत छिपाएं' },
        emoji: '🕵️',
        isCorrect: false,
        feedback: {
          en: 'Cover-ups usually get discovered.',
          es: 'Los encubrimientos suelen ser descubiertos.',
          hi: 'कवर-अप आमतौर पर खोजे जाते हैं।',
        },
        wrongReason: {
          en: 'Unethical behavior can ruin your career.',
          es: 'El comportamiento poco ético puede arruinar tu carrera.',
          hi: 'अनैतिक व्यवहार आपके करियर को बर्बाद कर सकता है।',
        },
      },
      {
        text: { en: 'Own it and propose a fix', es: 'Admitirlo y proponer una solución', hi: 'इसे स्वीकार करें और एक सुधार का प्रस्ताव दें' },
        emoji: '🛠️',
        isCorrect: true,
        feedback: {
          en: 'Accountability and problem-solving are highly valued.',
          es: 'La responsabilidad y la resolución de problemas son muy valoradas.',
          hi: 'जवाबदेही और समस्या-समाधान को अत्यधिक महत्व दिया जाता है।',
        },
      },
      {
        text: { en: 'Quit immediately', es: 'Renunciar inmediatamente', hi: 'तुरंत छोड़ दें' },
        emoji: '🏃',
        isCorrect: false,
        feedback: {
          en: 'Running away does not solve the issue.',
          es: 'Huir no resuelve el problema.',
          hi: 'भागने से समस्या हल नहीं होती।',
        },
        wrongReason: {
          en: 'Face the challenge. It is a learning opportunity.',
          es: 'Enfrenta el desafío. Es una oportunidad de aprendizaje.',
          hi: 'चुनौती का सामना करें। यह सीखने का अवसर है।',
        },
      },
      {
        text: { en: 'Blame the software', es: 'Culpar al software', hi: 'सॉफ्टवेयर को दोष दें' },
        emoji: '💻',
        isCorrect: false,
        feedback: {
          en: 'Excuses look weak.',
          es: 'Las excusas parecen débiles.',
          hi: 'बहाने कमजोर लगते हैं।',
        },
        wrongReason: {
          en: 'Even if tools failed, you are responsible for the output.',
          es: 'Incluso si las herramientas fallaron, eres responsable del resultado.',
          hi: 'भले ही उपकरण विफल हो गए हों, आप आउटपुट के लिए जिम्मेदार हैं।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-9',
    story: {
      en: '🧘 You feel overwhelmed by social media comparisons.',
      es: '🧘 Te sientes abrumado por las comparaciones en las redes sociales.',
      hi: '🧘 आप सोशल मीडिया तुलनाओं से अभिभूत महसूस करते हैं।',
    },
    question: {
      en: 'What is a healthy perspective?',
      es: '¿Cuál es una perspectiva saludable?',
      hi: 'एक स्वस्थ दृष्टिकोण क्या है?',
    },
    options: [
      {
        text: { en: 'Everyone is perfect but me', es: 'Todos son perfectos menos yo', hi: 'मेरे अलावा सब परफेक्ट हैं' },
        emoji: '😔',
        isCorrect: false,
        feedback: {
          en: 'Social media is a highlight reel, not reality.',
          es: 'Las redes sociales son un carrete de momentos destacados, no la realidad.',
          hi: 'सोशल मीडिया एक हाइलाइट रील है, वास्तविकता नहीं।',
        },
        wrongReason: {
          en: 'Comparing your behind-the-scenes to someone\'s highlights is unfair.',
          es: 'Comparar tu detrás de escena con los momentos destacados de alguien es injusto.',
          hi: 'अपने पर्दे के पीछे की तुलना किसी के हाइलाइट्स से करना अनुचित है।',
        },
      },
      {
        text: { en: 'Curate my feed for positivity', es: 'Curar mi feed para positividad', hi: 'सकारात्मकता के लिए मेरी फ़ीड को क्यूरेट करें' },
        emoji: '✨',
        isCorrect: true,
        feedback: {
          en: 'You control what you consume.',
          es: 'Tú controlas lo que consumes.',
          hi: 'आप जो उपभोग करते हैं उसे नियंत्रित करते हैं।',
        },
      },
      {
        text: { en: 'Post fake photos', es: 'Publicar fotos falsas', hi: 'नकली तस्वीरें पोस्ट करें' },
        emoji: '📸',
        isCorrect: false,
        feedback: {
          en: 'Faking it increases insecurity.',
          es: 'Fingirlo aumenta la inseguridad.',
          hi: 'नकली होने से असुरक्षा बढ़ती है।',
        },
        wrongReason: {
          en: 'Authenticity builds real connection.',
          es: 'La autenticidad construye una conexión real.',
          hi: 'प्रामाणिकता वास्तविक संबंध बनाती है।',
        },
      },
      {
        text: { en: 'Troll others', es: 'Trollear a otros', hi: 'दूसरों को ट्रोल करें' },
        emoji: '👹',
        isCorrect: false,
        feedback: {
          en: 'Negativity breeds negativity.',
          es: 'La negatividad engendra negatividad.',
          hi: 'नकारात्मकता नकारात्मकता को जन्म देती है।',
        },
        wrongReason: {
          en: 'Bringing others down does not lift you up.',
          es: 'Derribar a otros no te eleva.',
          hi: 'दूसरों को नीचे लाने से आप ऊपर नहीं उठते।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'hard',
    ageGroup: 'college',
  },
  {
    id: 'tf-hard-10',
    story: {
      en: '🌍 You want to make a difference in the world but feel small.',
      es: '🌍 Quieres hacer una diferencia en el mundo pero te sientes pequeño.',
      hi: '🌍 आप दुनिया में बदलाव लाना चाहते हैं लेकिन छोटा महसूस करते हैं।',
    },
    question: {
      en: 'What is a constructive mindset?',
      es: '¿Cuál es una mentalidad constructiva?',
      hi: 'एक रचनात्मक मानसिकता क्या है?',
    },
    options: [
      {
        text: { en: 'Give up', es: 'Ríndete', hi: 'हार मान लो' },
        emoji: '🏳️',
        isCorrect: false,
        feedback: {
          en: 'Apathy changes nothing.',
          es: 'La apatía no cambia nada.',
          hi: 'उदासीनता कुछ नहीं बदलती।',
        },
        wrongReason: {
          en: 'Every big change started small.',
          es: 'Todo gran cambio comenzó pequeño.',
          hi: 'हर बड़ा बदलाव छोटा शुरू हुआ।',
        },
      },
      {
        text: { en: 'Think global, act local', es: 'Piensa global, actúa local', hi: 'वैश्विक सोचें, स्थानीय कार्य करें' },
        emoji: '🌱',
        isCorrect: true,
        feedback: {
          en: 'Small actions ripple outwards.',
          es: 'Las pequeñas acciones se propagan hacia afuera.',
          hi: 'छोटी क्रियाएं बाहर की ओर फैलती हैं।',
        },
      },
      {
        text: { en: 'Wait for fame', es: 'Esperar la fama', hi: 'प्रसिद्धि का इंतजार करें' },
        emoji: '⭐',
        isCorrect: false,
        feedback: {
          en: 'You do not need to be famous to be impactful.',
          es: 'No necesitas ser famoso para ser impactante.',
          hi: 'प्रभावशाली होने के लिए आपको प्रसिद्ध होने की आवश्यकता नहीं है।',
        },
        wrongReason: {
          en: 'Impact happens in daily interactions.',
          es: 'El impacto ocurre en las interacciones diarias.',
          hi: 'प्रभाव दैनिक बातचीत में होता है।',
        },
      },
      {
        text: { en: 'Complain online', es: 'Quejarse en línea', hi: 'ऑनलाइन शिकायत करें' },
        emoji: '⌨️',
        isCorrect: false,
        feedback: {
          en: 'Action speaks louder than words.',
          es: 'La acción habla más fuerte que las palabras.',
          hi: 'कार्रवाई शब्दों से जोर से बोलती है।',
        },
        wrongReason: {
          en: 'Complaining without action is passive.',
          es: 'Quejarse sin acción es pasivo.',
          hi: 'बिना कार्रवाई के शिकायत करना निष्क्रिय है।',
        },
      },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
    ageGroup: 'college',
  },
];
