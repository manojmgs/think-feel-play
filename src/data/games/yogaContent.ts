import { SupportedLanguage } from '@/contexts/LanguageContext';
import { MultiLangQuestion } from '../multiLangQuestions';

export interface YogaPose {
  id: string;
  name: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  animal: string; // "Lion", "Cat", "Tree"
  emoji: string;
  duration: number; // Seconds to hold
  instruction: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  benefit: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
  difficulty: 'easy' | 'medium' | 'hard';
  color: string;
}

export const yogaPoses: YogaPose[] = [
  // ==================== EASY (Calm & Simple) ====================
  {
    id: 'pose-tree',
    name: {
      en: 'Tree Pose',
      es: 'Postura del Árbol',
      hi: 'वृक्षासन (पेड़)',
    },
    animal: 'Tree',
    emoji: '🌳',
    duration: 10,
    instruction: {
      en: 'Stand tall on one leg. Place your other foot on your ankle or calf. Grow your branches (arms) to the sky!',
      es: 'Párate derecho sobre una pierna. Coloca tu otro pie en tu tobillo o pantorrilla. ¡Crece tus ramas (brazos) hacia el cielo!',
      hi: 'एक पैर पर सीधे खड़े हो जाओ। अपना दूसरा पैर अपनी टखने या पिंडली पर रखें। अपनी शाखाओं (भुजाओं) को आकाश की ओर बढ़ाएं!',
    },
    benefit: {
      en: 'Helps you focus and find balance.',
      es: 'Te ayuda a concentrarte y encontrar el equilibrio.',
      hi: 'आपको ध्यान केंद्रित करने और संतुलन खोजने में मदद करता है।',
    },
    difficulty: 'easy',
    color: 'bg-green-100 border-green-400',
  },
  {
    id: 'pose-cat',
    name: {
      en: 'Cat Pose',
      es: 'Postura del Gato',
      hi: 'मार्जारी आसन (बिल्ली)',
    },
    animal: 'Cat',
    emoji: '🐈',
    duration: 15,
    instruction: {
      en: 'On hands and knees, round your back like an angry cat. Meow softly and breathe out.',
      es: 'Sobre manos y rodillas, redondea tu espalda como un gato enojado. Maúlla suavemente y exhala.',
      hi: 'हाथों और घुटनों पर, अपनी पीठ को एक गुस्से वाली बिल्ली की तरह गोल करें। धीरे से म्याऊ करें और सांस छोड़ें।',
    },
    benefit: {
      en: 'Stretches your back and neck.',
      es: 'Estira tu espalda y cuello.',
      hi: 'आपकी पीठ और गर्दन को स्ट्रेच करता है।',
    },
    difficulty: 'easy',
    color: 'bg-orange-100 border-orange-400',
  },
  {
    id: 'pose-butterfly',
    name: {
      en: 'Butterfly Pose',
      es: 'Postura de la Mariposa',
      hi: 'तितली आसन',
    },
    animal: 'Butterfly',
    emoji: '🦋',
    duration: 20,
    instruction: {
      en: 'Sit and put your feet together. Flap your knees gently like butterfly wings.',
      es: 'Siéntate y junta tus pies. Aletea tus rodillas suavemente como alas de mariposa.',
      hi: 'बैठें और अपने पैरों को एक साथ रखें। अपने घुटनों को तितली के पंखों की तरह धीरे से फड़फड़ाएं।',
    },
    benefit: {
      en: 'Opens up your hips and calms you down.',
      es: 'Abre tus caderas y te calma.',
      hi: 'आपके कूल्हों को खोलता है और आपको शांत करता है।',
    },
    difficulty: 'easy',
    color: 'bg-pink-100 border-pink-400',
  },
  {
    id: 'pose-snake',
    name: {
      en: 'Cobra Pose',
      es: 'Postura de la Cobra',
      hi: 'भुजंगासन (कोबरा)',
    },
    animal: 'Snake',
    emoji: '🐍',
    duration: 15,
    instruction: {
      en: 'Lie on your tummy. Place hands under shoulders and lift your chest. Hiss like a snake! Sssss...',
      es: 'Acuéstate boca abajo. Pon las manos bajo los hombros y levanta el pecho. ¡Sisea como una serpiente! Sssss...',
      hi: 'अपने पेट के बल लेटें। हाथों को कंधों के नीचे रखें और अपनी छाती को उठाएं। सांप की तरह फुफकारें! श्श्श्...',
    },
    benefit: {
      en: 'Makes your back strong.',
      es: 'Fortalece tu espalda.',
      hi: 'आपकी पीठ को मजबूत बनाता है।',
    },
    difficulty: 'easy',
    color: 'bg-emerald-100 border-emerald-400',
  },

  // ==================== MEDIUM (Active & Balance) ====================
  {
    id: 'pose-dog',
    name: {
      en: 'Downward Dog',
      es: 'Perro Boca Abajo',
      hi: 'अधोमुख श्वानासन (कुत्ता)',
    },
    animal: 'Dog',
    emoji: '🐕',
    duration: 20,
    instruction: {
      en: 'Hands and feet on the ground. Lift your hips high like a triangle. Wag your tail!',
      es: 'Manos y pies en el suelo. Levanta tus caderas alto como un triángulo. ¡Mueve tu cola!',
      hi: 'हाथ और पैर जमीन पर। अपने कूल्हों को त्रिकोण की तरह ऊपर उठाएं। अपनी पूंछ हिलाओ!',
    },
    benefit: {
      en: 'Energizes your whole body.',
      es: 'Energiza todo tu cuerpo.',
      hi: 'आपके पूरे शरीर को ऊर्जावान बनाता है।',
    },
    difficulty: 'medium',
    color: 'bg-yellow-100 border-yellow-400',
  },
  {
    id: 'pose-lion',
    name: {
      en: 'Lion Pose',
      es: 'Postura del León',
      hi: 'सिंहासन (शेर)',
    },
    animal: 'Lion',
    emoji: '🦁',
    duration: 10,
    instruction: {
      en: 'Sit on your heels. Hands on knees. Take a deep breath, stick out tongue and ROAR!',
      es: 'Siéntate sobre tus talones. Manos en las rodillas. ¡Respira hondo, saca la lengua y RUGE!',
      hi: 'अपनी एड़ी पर बैठें। घुटनों पर हाथ। गहरी सांस लें, जीभ बाहर निकालें और दहाड़ें!',
    },
    benefit: {
      en: 'Lets out all your frustration and energy.',
      es: 'Deja salir toda tu frustración y energía.',
      hi: 'आपकी सारी हताशा और ऊर्जा को बाहर निकालता है।',
    },
    difficulty: 'medium',
    color: 'bg-orange-100 border-orange-500',
  },
  {
    id: 'pose-frog',
    name: {
      en: 'Frog Pose',
      es: 'Postura de la Rana',
      hi: 'मंडुकासन (मेंढक)',
    },
    animal: 'Frog',
    emoji: '🐸',
    duration: 15,
    instruction: {
      en: 'Squat down with feet wide. Hands on floor inside legs. Jump like a frog! Ribbit!',
      es: 'Ponte en cuclillas con los pies separados. Manos en el suelo entre las piernas. ¡Salta como una rana! ¡Croac!',
      hi: 'पैर चौड़े करके नीचे बैठें। पैरों के अंदर फर्श पर हाथ। मेंढक की तरह कूदो! टर्र-टर्र!',
    },
    benefit: {
      en: 'Strong legs and flexible hips.',
      es: 'Piernas fuertes y caderas flexibles.',
      hi: 'मजबूत पैर और लचीले कूल्हे।',
    },
    difficulty: 'medium',
    color: 'bg-green-100 border-green-500',
  },

  // ==================== HARD (Focus & Strength) ====================
  {
    id: 'pose-eagle',
    name: {
      en: 'Eagle Pose',
      es: 'Postura del Águila',
      hi: 'गरुड़ासन (चील)',
    },
    animal: 'Eagle',
    emoji: '🦅',
    duration: 25,
    instruction: {
      en: 'Wrap one leg around the other. Wrap arms together too. Squeeze tight and focus!',
      es: 'Envuelve una pierna alrededor de la otra. Envuelve los brazos también. ¡Aprieta fuerte y concéntrate!',
      hi: 'एक पैर को दूसरे के चारों ओर लपेटें। बाहों को भी एक साथ लपेटें। कसकर दबाएं और ध्यान केंद्रित करें!',
    },
    benefit: {
      en: 'Amazing focus and strong ankles.',
      es: 'Enfoque increíble y tobillos fuertes.',
      hi: 'अद्भुत फोकस और मजबूत टखने।',
    },
    difficulty: 'hard',
    color: 'bg-blue-100 border-blue-400',
  },
  {
    id: 'pose-warrior',
    name: {
      en: 'Warrior Pose',
      es: 'Postura del Guerrero',
      hi: 'वीरभद्रासन (योद्धा)',
    },
    animal: 'Warrior',
    emoji: '⚔️',
    duration: 30,
    instruction: {
      en: 'Legs wide, one knee bent. Arms out strong. You are brave and powerful!',
      es: 'Piernas separadas, una rodilla doblada. Brazos fuertes hacia afuera. ¡Eres valiente y poderoso!',
      hi: 'पैर चौड़े, एक घुटना मुड़ा हुआ। भुजाएँ बाहर की ओर मजबूत। आप बहादुर और शक्तिशाली हैं!',
    },
    benefit: {
      en: 'Makes you feel confident and strong.',
      es: 'Te hace sentir seguro y fuerte.',
      hi: 'आपको आत्मविश्वास और मजबूत महसूस कराता है।',
    },
    difficulty: 'hard',
    color: 'bg-red-100 border-red-400',
  },
    {
    id: 'pose-boat',
    name: {
      en: 'Boat Pose',
      es: 'Postura del Barco',
      hi: 'नौकासन (नाव)',
    },
    animal: 'Boat',
    emoji: '🚤',
    duration: 15,
    instruction: {
      en: 'Sit and balance on your bottom. Lift legs and arms. Float on the water!',
      es: 'Siéntate y balancéate sobre tu trasero. Levanta piernas y brazos. ¡Flota en el agua!',
      hi: 'बैठें और अपने कूल्हों पर संतुलन बनाएं। पैर और हाथ उठाएं। पानी पर तैरें!',
    },
    benefit: {
      en: 'Strong tummy muscles.',
      es: 'Músculos del estómago fuertes.',
      hi: 'पेट की मजबूत मांसपेशियां।',
    },
    difficulty: 'hard',
    color: 'bg-blue-200 border-blue-500',
  },
];

export const logicQuizQuestions: MultiLangQuestion[] = [
  {
    id: 'logic-yoga-1',
    story: {
      en: 'Feelings detective: You feel very angry and want to shout!',
      es: 'Detective de sentimientos: ¡Te sientes muy enojado y quieres gritar!',
      hi: 'भावना जासूस: आप बहुत गुस्से में हैं और चिल्लाना चाहते हैं!',
    },
    question: {
      en: 'Which yoga pose helps you let out a big ROAR and feel better?',
      es: '¿Qué postura de yoga te ayuda a soltar un gran RUGIDO y sentirte mejor?',
      hi: 'कौन सा योग आसन आपको जोर से दहाड़ने और बेहतर महसूस करने में मदद करता है?',
    },
    options: [
      {
        text: { en: 'Lion Pose', es: 'Postura del León', hi: 'सिंहासन (शेर)' },
        emoji: '🦁',
        isCorrect: true,
        feedback: {
          en: 'Yes! Roaring like a lion lets the anger out safely.',
          es: '¡Sí! Rugir como un león deja salir la ira de forma segura.',
          hi: 'हाँ! शेर की तरह दहाड़ने से गुस्सा सुरक्षित रूप से बाहर निकल जाता है।',
        },
      },
      {
        text: { en: 'Butterfly Pose', es: 'Postura de la Mariposa', hi: 'तितली आसन' },
        emoji: '🦋',
        isCorrect: false,
        feedback: {
          en: 'Butterflies are too quiet for big anger.',
          es: 'Las mariposas son demasiado silenciosas para una gran ira.',
          hi: 'बड़े गुस्से के लिए तितलियाँ बहुत शांत होती हैं।',
        },
        wrongReason: {
          en: 'When we are angry, we have lots of energy to let out. Gentle flapping helps later, but first we need to roar!',
          es: 'Cuando estamos enojados, tenemos mucha energía para soltar. ¡El aleteo suave ayuda más tarde, लेकिन primero necesitamos rugir!',
          hi: 'जब हम गुस्से में होते हैं, तो हमारे पास बाहर निकालने के लिए बहुत सारी ऊर्जा होती है। कोमल फड़फड़ाहट बाद में मदद करती है, लेकिन पहले हमें दहाड़ने की जरूरत है!',
        },
      },
      {
        text: { en: 'Tree Pose', es: 'Postura del Árbol', hi: 'वृक्षासन (पेड़)' },
        emoji: '🌳',
        isCorrect: false,
        feedback: {
          en: 'It is hard to stand still when you want to shout.',
          es: 'Es difícil quedarse quieto cuando quieres gritar.',
          hi: 'जब आप चिल्लाना चाहते हैं तो स्थिर खड़े रहना मुश्किल है।',
        },
        wrongReason: {
          en: 'Tree pose is for focus. Lion pose is for big feelings.',
          es: 'La postura del árbol es para concentrarse. La postura del león es para grandes sentimientos.',
          hi: 'वृक्षासन ध्यान के लिए है। सिंहासन बड़ी भावनाओं के लिए है।',
        },
      },
      {
        text: { en: 'Mouse Pose', es: 'Postura del Ratón', hi: 'चूहा आसन' },
        emoji: '🐁',
        isCorrect: false,
        feedback: {
          en: 'Mice are quiet and hide.',
          es: 'Los ratones son tranquilos y se esconden.',
          hi: 'चूहे शांत होते हैं और छिप जाते हैं।',
        },
        wrongReason: {
          en: 'Hiding your anger usually makes it grow. Let it out with a roar!',
          es: 'Ocultar tu ira generalmente la hace crecer. ¡Déjala salir con un rugido!',
          hi: 'अपने गुस्से को छिपाने से आमतौर पर यह बढ़ता है। इसे दहाड़ के साथ बाहर निकालो!',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-yoga-2',
    story: {
      en: 'Focus detective: Your mind is jumping around like a monkey.',
      es: 'Detective de enfoque: Tu mente está saltando como un mono.',
      hi: 'फोकस जासूस: आपका दिमाग बंदर की तरह इधर-उधर कूद रहा है।',
    },
    question: {
      en: 'You need to do homework. Which pose helps you be still and steady?',
      es: 'Necesitas hacer la tarea. ¿Qué postura te ayuda a estar quieto y firme?',
      hi: 'आपको होमवर्क करना है। कौन सा आसन आपको स्थिर और दृढ़ रहने में मदद करता है?',
    },
    options: [
      {
        text: { en: 'Tree Pose', es: 'Postura del Árbol', hi: 'वृक्षासन (पेड़)' },
        emoji: '🌳',
        isCorrect: true,
        feedback: {
          en: 'Correct! Trees have strong roots and do not move.',
          es: '¡Correcto! Los árboles tienen raíces fuertes y no se mueven.',
          hi: 'सही! पेड़ों की जड़ें मजबूत होती हैं और वे हिलते नहीं हैं।',
        },
      },
      {
        text: { en: 'Frog Pose', es: 'Postura de la Rana', hi: 'मंडुकासन (मेंढक)' },
        emoji: '🐸',
        isCorrect: false,
        feedback: {
          en: 'Frogs love to jump!',
          es: '¡A las ranas les encanta saltar!',
          hi: 'मेंढकों को कूदना पसंद है!',
        },
        wrongReason: {
          en: 'If you want to focus, jumping around might be distracting right now.',
          es: 'Si quieres concentrarte, saltar puede distraerte ahora mismo.',
          hi: 'यदि आप ध्यान केंद्रित करना चाहते हैं, तो इधर-उधर कूदना अभी विचलित करने वाला हो सकता है।',
        },
      },
      {
        text: { en: 'Dog Pose', es: 'Perro Boca Abajo', hi: 'अधोमुख श्वानासन' },
        emoji: '🐕',
        isCorrect: false,
        feedback: {
          en: 'Dogs are playful and active.',
          es: 'Los perros son juguetones y activos.',
          hi: 'कुत्ते चंचल और सक्रिय होते हैं।',
        },
        wrongReason: {
          en: 'Downward dog gives energy, but Tree pose gives stability.',
          es: 'El perro boca abajo da energía, pero la postura del árbol da estabilidad.',
          hi: 'अधोमुख श्वानासन ऊर्जा देता है, लेकिन वृक्षासन स्थिरता देता है।',
        },
      },
      {
        text: { en: 'Boat Pose', es: 'Postura del Barco', hi: 'नौकासन (नाव)' },
        emoji: '🚤',
        isCorrect: false,
        feedback: {
          en: 'Boats float and rock on water.',
          es: 'Los barcos flotan y se mecen en el agua.',
          hi: 'नावें पानी पर तैरती हैं और हिलती हैं।',
        },
        wrongReason: {
          en: 'Balancing on your bottom is hard work! Standing on one leg helps root your mind.',
          es: '¡Equilibrarse sobre tu trasero es trabajo duro! Pararse sobre una pierna ayuda a enraizar tu mente.',
          hi: 'अपने कूल्हों पर संतुलन बनाना कठिन काम है! एक पैर पर खड़े होने से आपके दिमाग को स्थिर करने में मदद मिलती है।',
        },
      },
    ],
    skill: 'logic', // Logic of choosing the right tool
    difficulty: 'medium',
    ageGroup: '9-12',
  },
  {
    id: 'logic-yoga-3',
    story: {
      en: 'Confidence detective: You are nervous about a big game or show.',
      es: 'Detective de confianza: Estás nervioso por un gran juego o espectáculo.',
      hi: 'आत्मविश्वास जासूस: आप एक बड़े खेल या शो को लेकर घबराए हुए हैं।',
    },
    question: {
      en: 'You want to feel strong and brave. Which pose should you pick?',
      es: 'Quieres sentirte fuerte y valiente. ¿Qué postura deberías elegir?',
      hi: 'आप मजबूत और बहादुर महसूस करना चाहते हैं। आपको कौन सा आसन चुनना चाहिए?',
    },
    options: [
      {
        text: { en: 'Warrior Pose', es: 'Postura del Guerrero', hi: 'वीरभद्रासन (योद्धा)' },
        emoji: '⚔️',
        isCorrect: true,
        feedback: {
          en: 'Yes! Warriors are brave and stand strong.',
          es: '¡Sí! Los guerreros son valientes y se mantienen fuertes.',
          hi: 'हाँ! योद्धा बहादुर होते हैं और मजबूती से खड़े होते हैं।',
        },
      },
      {
        text: { en: 'Child\'s Pose', es: 'Postura del Niño', hi: 'बालासन (बच्चा)' },
        emoji: '👶',
        isCorrect: false,
        feedback: {
          en: 'That helps you rest.',
          es: 'Eso te ayuda a descansar.',
          hi: 'यह आपको आराम करने में मदद करता है।',
        },
        wrongReason: {
          en: 'Curling up is good for hiding or resting, but standing wide makes you feel powerful.',
          es: 'Acurrucarse es bueno para esconderse o descansar, pero pararse con las piernas abiertas te hace sentir poderoso.',
          hi: 'सिकुड़ना छिपने या आराम करने के लिए अच्छा है, लेकिन चौड़ा खड़ा होना आपको शक्तिशाली महसूस कराता है।',
        },
      },
      {
        text: { en: 'Turtle Pose', es: 'Postura de la Tortuga', hi: 'कूड़ेसन (कछुआ)' },
        emoji: '🐢',
        isCorrect: false,
        feedback: {
          en: 'Turtles go inside their shells.',
          es: 'Las tortugas entran en sus caparazones.',
          hi: 'कछुए अपने खोल के अंदर जाते हैं।',
        },
        wrongReason: {
          en: 'We want to show the world we are ready, not hide away!',
          es: '¡Queremos mostrarle al mundo que estamos listos, no escondernos!',
          hi: 'हम दुनिया को दिखाना चाहते हैं कि हम तैयार हैं, छिपना नहीं!',
        },
      },
      {
        text: { en: 'Flower Pose', es: 'Postura de la Flor', hi: 'पुष्पासन (फूल)' },
        emoji: '🌸',
        isCorrect: false,
        feedback: {
          en: 'Flowers are beautiful and gentle.',
          es: 'Las flores son hermosas y delicadas.',
          hi: 'फूल सुंदर और कोमल होते हैं।',
        },
        wrongReason: {
          en: 'Being gentle is nice, but today we need the strength of a Warrior!',
          es: '¡Ser gentil es agradable, pero hoy necesitamos la fuerza de un Guerrero!',
          hi: 'कोमल होना अच्छा है, लेकिन आज हमें एक योद्धा की ताकत चाहिए!',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'medium', // Requres matching feeling to action
    ageGroup: '9-12',
  },
];
