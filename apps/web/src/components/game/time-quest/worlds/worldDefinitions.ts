/**
 * WORLD DEFINITIONS — TIME QUEST: The Chrono World
 *
 * Five worlds, each age-gated per Piaget stages (PEDAGOGY_REFERENCE §2.1).
 * Community Crisis scenarios replace "boss fights" — child is the expert.
 *
 * Design law: Identity first. Skills second.
 * "You are becoming a Time Architect" — not "You scored enough points."
 */
import type { IdentityRankInfo, WorldDefinition } from '../types/core';

// ─── IDENTITY RANK DEFINITIONS ───────────────────────────────────────────────

export const IDENTITY_RANKS: Record<string, IdentityRankInfo> = {
  'time-apprentice': {
    id: 'time-apprentice',
    title: { en: 'Time Apprentice', hi: 'समय शिक्षार्थी', es: 'Aprendiz del Tiempo' },
    description: { en: 'Your journey through time begins here!', hi: 'समय के माध्यम से तुम्हारी यात्रा यहाँ से शुरू होती है!' },
    emoji: '🌱',
    worldRequired: null,
  },
  'rhythm-keeper': {
    id: 'rhythm-keeper',
    title: { en: 'Rhythm Keeper', hi: 'लय रक्षक', es: 'Guardián del Ritmo' },
    description: { en: 'You understand the rhythm of the day — morning, afternoon, evening, night!', hi: 'तुम दिन की लय समझते हो — सुबह, दोपहर, शाम, रात!' },
    emoji: '🌿',
    worldRequired: 'rhythm-garden',
  },
  'clock-keeper': {
    id: 'clock-keeper',
    title: { en: 'Clock Keeper', hi: 'घड़ी रक्षक', es: 'Guardián del Reloj' },
    description: { en: 'You can read any clock in Clock Town — analog, digital, and beyond!', hi: 'तुम क्लॉक टाउन की कोई भी घड़ी पढ़ सकते हो — एनालॉग, डिजिटल, और भी!' },
    emoji: '🕐',
    worldRequired: 'clock-town',
  },
  'time-inventor': {
    id: 'time-inventor',
    title: { en: 'Time Inventor', hi: 'समय आविष्कारक', es: 'Inventor del Tiempo' },
    description: { en: 'You calculate durations, plan schedules, and master every format of time!', hi: 'तुम अवधि गणना, शेड्यूल योजना, और समय के हर प्रारूप में माहिर हो!' },
    emoji: '⚙️',
    worldRequired: 'inventors-workshop',
  },
  'time-ambassador': {
    id: 'time-ambassador',
    title: { en: 'Time Ambassador', hi: 'समय राजदूत', es: 'Embajador del Tiempo' },
    description: { en: 'You coordinate time across nations — UTC, timezones, and DST hold no secrets!', hi: 'तुम राष्ट्रों के पार समय समन्वय करते हो — UTC, समय क्षेत्र, और DST तुम्हारे लिए कोई रहस्य नहीं!' },
    emoji: '🌍',
    worldRequired: 'time-nations',
  },
  'time-architect': {
    id: 'time-architect',
    title: { en: 'Time Architect', hi: 'समय वास्तुकार', es: 'Arquitecto del Tiempo' },
    description: { en: 'You design time systems. You think in UTC, seasons, and life timelines. You ARE a Time Architect.', hi: 'तुम समय प्रणालियाँ डिज़ाइन करते हो। तुम UTC, मौसम और जीवन समयरेखा में सोचते हो। तुम एक समय वास्तुकार हो।' },
    emoji: '⏳',
    worldRequired: 'chrono-systems-lab',
  },
};

// ─── WORLD DEFINITIONS ───────────────────────────────────────────────────────

export const WORLD_DEFINITIONS: Record<string, WorldDefinition> = {

  // ══════════════════════════════════════════════════════════════════════════
  // 🌱 WORLD 1 — THE RHYTHM GARDEN (Ages 3-5)
  // Piaget: Preoperational — concrete, physical, sequential
  // Erikson: Initiative vs Guilt — "I can make things happen!"
  // ══════════════════════════════════════════════════════════════════════════
  'rhythm-garden': {
    id: 'rhythm-garden',
    name: { en: 'The Rhythm Garden', hi: 'लय का बगीचा', es: 'El Jardín del Ritmo' },
    theme: { en: 'Nature, Routines, Emotions', hi: 'प्रकृति, दिनचर्या, भावनाएँ', es: 'Naturaleza, Rutinas, Emociones' },
    narrative: {
      en: 'In the Rhythm Garden, every flower blooms at the right time. Morning, afternoon, evening, night — the garden keeps the beat of the day!',
      hi: 'लय के बगीचे में हर फूल सही समय पर खिलता है। सुबह, दोपहर, शाम, रात — बगीचा दिन की लय बनाए रखता है!',
      es: 'En el Jardín del Ritmo, cada flor florece a su tiempo. ¡Mañana, tarde, noche — el jardín mantiene el ritmo del día!',
    },
    identityIntro: {
      en: 'You are becoming a RHYTHM KEEPER — someone who understands the natural flow of every day! 🌿',
      hi: 'तुम एक लय रक्षक बन रहे हो — कोई जो हर दिन के प्राकृतिक प्रवाह को समझता है! 🌿',
      es: '¡Te estás convirtiendo en un GUARDIÁN DEL RITMO — alguien que entiende el flujo natural de cada día! 🌿',
    },
    emoji: '🌱',
    color: 'bg-gradient-to-br from-green-400 to-emerald-600',
    bgPattern: 'bg-green-50',
    minAge: 3,
    maxAge: 5,
    levelMin: 0,
    levelMax: 0,
    skills: ['time-concept', 'time-sequence-basic'],
    rankEarned: 'rhythm-keeper',
    crisis: {
      id: 'crisis-w1-garden-jumble',
      worldId: 'rhythm-garden',
      emoji: '🌸',
      title: {
        en: '🌸 The Garden Needs You!',
        hi: '🌸 बगीचे को तुम्हारी ज़रूरत है!',
        es: '🌸 ¡El Jardín te Necesita!',
      },
      narrative: {
        en: "Oh no! A storm came through the Rhythm Garden and mixed up the day. Morning things are happening at night. Breakfast is at bedtime! The flowers are confused. Can you help put the day back in order?",
        hi: 'अरे नहीं! एक तूफान लय के बगीचे से गुज़रा और दिन को उलट-पुलट कर दिया। सुबह की चीज़ें रात को हो रही हैं। सोने के समय नाश्ता हो रहा है! फूल भ्रमित हैं। क्या तुम दिन को वापस सही क्रम में रखने में मदद करोगे?',
        es: '¡Oh no! Una tormenta pasó por el Jardín del Ritmo y mezcló el día. ¡Las cosas de la mañana están pasando de noche! ¿Puedes ayudar a poner el día en orden?',
      },
      challenge: {
        en: 'Put the activities back in the right order — wake up, breakfast, school, lunch, play, dinner, sleep!',
        hi: 'गतिविधियों को वापस सही क्रम में रखो — जागना, नाश्ता, स्कूल, दोपहर का खाना, खेलना, रात का खाना, सोना!',
        es: '¡Pon las actividades en el orden correcto — despertar, desayuno, escuela, almuerzo, jugar, cena, dormir!',
      },
      successNarrative: {
        en: '🌈 The Garden is blooming again! You brought the rhythm back. The flowers are happy — and so is the garden! You are a true Rhythm Keeper! 🌿✨',
        hi: '🌈 बगीचा फिर से खिल रहा है! तुमने लय वापस लाई। फूल खुश हैं — और बगीचा भी! तुम सच्चे लय रक्षक हो! 🌿✨',
        es: '🌈 ¡El jardín está floreciendo de nuevo! Devolviste el ritmo. ¡Las flores están felices! ¡Eres un verdadero Guardián del Ritmo! 🌿✨',
      },
      retryNarrative: {
        en: 'Hmm, the garden is still a little mixed up. Let\'s think together — what happens first when you wake up? 🤔',
        hi: 'हम्म, बगीचा अभी थोड़ा उलझा हुआ है। चलो साथ में सोचते हैं — जागने पर सबसे पहले क्या होता है? 🤔',
        es: 'Hmm, el jardín todavía está un poco confundido. Pensemos juntos — ¿qué pasa primero cuando te despiertas? 🤔',
      },
      questionLevels: [0],
      resolutionThreshold: 3,
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🕰️ WORLD 2 — CLOCK TOWN (Ages 5-7)
  // Piaget: Pre→Concrete Operational — beginning logical thought
  // Erikson: Industry vs Inferiority — "Am I good at this?"
  // ══════════════════════════════════════════════════════════════════════════
  'clock-town': {
    id: 'clock-town',
    name: { en: 'Clock Town', hi: 'घड़ी नगर', es: 'Ciudad Reloj' },
    theme: { en: 'Living Clocks, Town Schedules', hi: 'जीवित घड़ियाँ, नगर शेड्यूल', es: 'Relojes vivos, Horarios del pueblo' },
    narrative: {
      en: 'Welcome to Clock Town — where every building has a clock, every clock has a face, and every face is waiting to be read! The town runs by its clocks.',
      hi: 'क्लॉक टाउन में आपका स्वागत है — जहाँ हर इमारत में एक घड़ी है, हर घड़ी का एक चेहरा है, और हर चेहरा पढ़े जाने का इंतज़ार कर रहा है! यह नगर घड़ियों से चलता है।',
      es: '¡Bienvenido a Ciudad Reloj — donde cada edificio tiene un reloj, y cada reloj espera ser leído!',
    },
    identityIntro: {
      en: 'You are becoming a CLOCK KEEPER — the one person in Clock Town who can read ANY clock! 🕐',
      hi: 'तुम एक घड़ी रक्षक बन रहे हो — क्लॉक टाउन का वह व्यक्ति जो कोई भी घड़ी पढ़ सकता है! 🕐',
      es: '¡Te estás convirtiendo en GUARDIÁN DEL RELOJ — la persona que puede leer CUALQUIER reloj! 🕐',
    },
    emoji: '🕰️',
    color: 'bg-gradient-to-br from-amber-400 to-orange-500',
    bgPattern: 'bg-amber-50',
    minAge: 5,
    maxAge: 7,
    levelMin: 1,
    levelMax: 5,
    skills: ['analog-read', 'digital-read', 'analog-digital-convert', 'english-phrase', 'hindi-phrase'],
    rankEarned: 'clock-keeper',
    crisis: {
      id: 'crisis-w2-town-clocks',
      worldId: 'clock-town',
      emoji: '🔔',
      title: {
        en: '🔔 Clock Town\'s Clocks Are All Wrong!',
        hi: '🔔 क्लॉक टाउन की घड़ियाँ सब गड़बड़ हैं!',
        es: '🔔 ¡Los relojes de Ciudad Reloj están todos mal!',
      },
      narrative: {
        en: 'The lightning struck the Clock Tower last night and now every clock in Clock Town is showing a different time! The baker thinks it\'s midnight. The school thinks it\'s Sunday. The bus is 3 hours early! The Clock Keeper is away — but YOU are here. Can you help fix the clocks?',
        hi: 'कल रात बिजली गिरी और अब क्लॉक टाउन की हर घड़ी अलग समय दिखा रही है! बेकर सोच रहा है आधी रात है। स्कूल को लगता है रविवार है। बस 3 घंटे जल्दी आ रही है! घड़ी रक्षक बाहर गया है — लेकिन तुम यहाँ हो। क्या घड़ियाँ ठीक करने में मदद करोगे?',
        es: '¡El rayo golpeó la Torre del Reloj anoche y ahora cada reloj en Ciudad Reloj muestra una hora diferente! ¡El panadero cree que es medianoche. ¡El autobús llega 3 horas antes! ¿Puedes ayudar a arreglar los relojes?',
      },
      challenge: {
        en: 'Read the clocks correctly! The town is counting on you — match the analog time to the digital time, and fix the schedule!',
        hi: 'घड़ियाँ सही पढ़ो! पूरा नगर तुम पर निर्भर है — एनालॉग समय को डिजिटल समय से मिलाओ, और शेड्यूल ठीक करो!',
        es: '¡Lee los relojes correctamente! El pueblo cuenta contigo — ¡haz coincidir el tiempo analógico con el digital!',
      },
      successNarrative: {
        en: '🎉 You fixed Clock Town! Every clock is showing the right time again. The baker opened on time, the school started, the bus arrived! You are the Clock Keeper this town needed! 🕐✨',
        hi: '🎉 तुमने क्लॉक टाउन ठीक कर दिया! हर घड़ी फिर सही समय दिखा रही है। बेकर समय पर खुला, स्कूल शुरू हुआ, बस आई! तुम वह घड़ी रक्षक हो जिसकी इस नगर को ज़रूरत थी! 🕐✨',
        es: '🎉 ¡Arreglaste Ciudad Reloj! Cada reloj muestra la hora correcta de nuevo. ¡Eres el Guardián del Reloj que este pueblo necesitaba! 🕐✨',
      },
      retryNarrative: {
        en: 'The clock is still a bit confused. Let\'s look at the hands together — the short one tells the hour, the long one tells the minutes. Try again! 🕰️',
        hi: 'घड़ी अभी थोड़ी भ्रमित है। चलो हाथों को साथ में देखते हैं — छोटा हाथ घंटा बताता है, लंबा हाथ मिनट। फिर कोशिश करो! 🕰️',
        es: 'El reloj todavía está un poco confundido. Miremos las manecillas juntos — la corta dice la hora, la larga los minutos. ¡Inténtalo de nuevo! 🕰️',
      },
      questionLevels: [1, 2, 3, 4, 5],
      resolutionThreshold: 4,
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ⚙️ WORLD 3 — THE INVENTOR'S WORKSHOP (Ages 8-10)
  // Piaget: Concrete Operational — logical reasoning with real objects
  // Erikson: Industry vs Inferiority — "I'm good at building things!"
  // ══════════════════════════════════════════════════════════════════════════
  'inventors-workshop': {
    id: 'inventors-workshop',
    name: { en: "The Inventor's Workshop", hi: 'आविष्कारक की कार्यशाला', es: 'El Taller del Inventor' },
    theme: { en: 'Inventions, Schedules, Duration Calculations', hi: 'आविष्कार, शेड्यूल, अवधि गणना', es: 'Inventos, Horarios, Cálculos de duración' },
    narrative: {
      en: "Inside the Inventor's Workshop, every second counts. The inventors here calculate durations, plan schedules, and use every format of time — Roman numerals, seconds, elapsed time. Time is their most important tool.",
      hi: 'आविष्कारक की कार्यशाला में हर सेकंड मायने रखता है। यहाँ के आविष्कारक अवधि गणना, शेड्यूल योजना, और समय के हर प्रारूप — रोमन अंक, सेकंड, बीता समय — का उपयोग करते हैं।',
      es: 'En el Taller del Inventor, cada segundo cuenta. Los inventores calculan duraciones, planifican horarios y usan cada formato del tiempo.',
    },
    identityIntro: {
      en: "You are becoming a TIME INVENTOR — someone who doesn't just read clocks, but calculates, plans, and builds with time! ⚙️",
      hi: 'तुम एक समय आविष्कारक बन रहे हो — कोई जो सिर्फ घड़ी नहीं पढ़ता, बल्कि समय के साथ गणना, योजना और निर्माण करता है! ⚙️',
      es: '¡Te estás convirtiendo en INVENTOR DEL TIEMPO — alguien que no solo lee relojes, sino que calcula y planifica con el tiempo! ⚙️',
    },
    emoji: '⚙️',
    color: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    bgPattern: 'bg-blue-50',
    minAge: 8,
    maxAge: 10,
    levelMin: 6,
    levelMax: 9,
    skills: ['roman-read', 'seconds-read', 'seconds-read-advanced', 'elapsed-time', 'duration-reasoning'],
    rankEarned: 'time-inventor',
    crisis: {
      id: 'crisis-w3-workshop-puzzle',
      worldId: 'inventors-workshop',
      emoji: '🔧',
      title: {
        en: '🔧 The Workshop Has a Puzzle!',
        hi: '🔧 कार्यशाला में एक पहेली है!',
        es: '🔧 ¡El Taller Tiene un Acertijo!',
      },
      narrative: {
        en: "The Inventor's Workshop has too many projects and not enough time! The inventors are confused about durations — they keep missing deadlines. One project takes from 3:10 to 4:40, another from 9:15 to 11:30. They need a Time Inventor to calculate the real durations and fix the schedule!",
        hi: 'आविष्कारक की कार्यशाला में बहुत सारे प्रोजेक्ट हैं और पर्याप्त समय नहीं! आविष्कारक अवधि के बारे में भ्रमित हैं। एक प्रोजेक्ट 3:10 से 4:40 तक है, दूसरा 9:15 से 11:30 तक। उन्हें असली अवधि की गणना करने के लिए एक समय आविष्कारक चाहिए!',
        es: '¡El Taller tiene demasiados proyectos y no suficiente tiempo! Los inventores están confundidos sobre las duraciones. ¡Necesitan un Inventor del Tiempo!',
      },
      challenge: {
        en: 'Calculate the durations, read the Roman numerals on the workshop clocks, and help the inventors plan their schedule!',
        hi: 'अवधि गणना करो, कार्यशाला की घड़ियों पर रोमन अंक पढ़ो, और आविष्कारकों को उनका शेड्यूल बनाने में मदद करो!',
        es: '¡Calcula las duraciones, lee los números romanos en los relojes del taller, y ayuda a los inventores a planificar su horario!',
      },
      successNarrative: {
        en: '⭐ You solved the Workshop Puzzle! All projects are scheduled correctly, the inventors know exactly how long each task takes, and the Workshop is running like clockwork! You ARE a Time Inventor! ⚙️✨',
        hi: '⭐ तुमने कार्यशाला की पहेली हल की! सभी प्रोजेक्ट सही शेड्यूल पर हैं, आविष्कारकों को पता है हर काम कितना समय लेता है, और कार्यशाला घड़ी की तरह चल रही है! तुम एक समय आविष्कारक हो! ⚙️✨',
        es: '⭐ ¡Resolviste el Acertijo del Taller! Todos los proyectos están programados correctamente. ¡Eres un Inventor del Tiempo! ⚙️✨',
      },
      retryNarrative: {
        en: "The schedule is still a bit off. Let's check: start time to end time — what's the difference? Think step by step. You've got this! 🔧",
        hi: 'शेड्यूल अभी थोड़ा गड़बड़ है। चलो जाँचते हैं: शुरू के समय से अंत के समय तक — क्या अंतर है? कदम-कदम सोचो। तुम कर सकते हो! 🔧',
        es: 'El horario todavía está un poco desordenado. Revisemos: del tiempo inicial al final — ¿cuál es la diferencia? ¡Piensa paso a paso! 🔧',
      },
      questionLevels: [6, 7, 8, 9],
      resolutionThreshold: 4,
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🌍 WORLD 4 — TIME NATIONS (Ages 11-13)
  // Piaget: Concrete→Formal — beginning abstract/hypothetical reasoning
  // Erikson: Identity vs Role Confusion — "Who am I in this world?"
  // UTC as "Sun Core" / cities as orbiting planets (spatial-concrete bridge)
  // ══════════════════════════════════════════════════════════════════════════
  'time-nations': {
    id: 'time-nations',
    name: { en: 'Time Nations', hi: 'समय राष्ट्र', es: 'Naciones del Tiempo' },
    theme: { en: 'Global Cities, UTC Sun Core, Coordination', hi: 'वैश्विक शहर, UTC सूर्य कोर, समन्वय', es: 'Ciudades globales, Sol UTC, Coordinación' },
    narrative: {
      en: 'In Time Nations, every city orbits the UTC Sun Core at its own distance. Tokyo spins ahead, New York trails behind, and India sits at its own perfect UTC+5:30 orbit. Time Ambassadors coordinate the world!',
      hi: 'समय राष्ट्रों में, हर शहर अपनी दूरी पर UTC सूर्य कोर की परिक्रमा करता है। टोक्यो आगे घूमता है, न्यूयॉर्क पीछे है, और भारत अपनी UTC+5:30 कक्षा में बैठा है। समय राजदूत दुनिया का समन्वय करते हैं!',
      es: 'En las Naciones del Tiempo, cada ciudad orbita el Sol UTC a su propia distancia. ¡Los Embajadores del Tiempo coordinan el mundo!',
    },
    identityIntro: {
      en: 'You are becoming a TIME AMBASSADOR — the person who coordinates time across nations, understanding that when it\'s noon in London, Mumbai is already in the evening! 🌍',
      hi: 'तुम एक समय राजदूत बन रहे हो — वह व्यक्ति जो राष्ट्रों के पार समय समन्वय करता है, यह समझते हुए कि जब लंदन में दोपहर है, मुंबई में शाम हो चुकी है! 🌍',
      es: '¡Te estás convirtiendo en EMBAJADOR DEL TIEMPO — la persona que coordina el tiempo entre naciones! 🌍',
    },
    emoji: '🌍',
    color: 'bg-gradient-to-br from-indigo-500 to-violet-600',
    bgPattern: 'bg-indigo-50',
    minAge: 11,
    maxAge: 13,
    levelMin: 10,
    levelMax: 11,
    skills: ['timezone-convert', 'dst-awareness', 'multi-event-planning'],
    rankEarned: 'time-ambassador',
    crisis: {
      id: 'crisis-w4-global-meetup',
      worldId: 'time-nations',
      emoji: '📡',
      title: {
        en: '📡 The Time Nations Need a Coordinator!',
        hi: '📡 समय राष्ट्रों को एक समन्वयक चाहिए!',
        es: '📡 ¡Las Naciones del Tiempo Necesitan un Coordinador!',
      },
      narrative: {
        en: "Four cities — Mumbai, Tokyo, London, and New York — are trying to schedule a global meeting. Nobody can agree on the time because everyone keeps forgetting about UTC offsets and DST! The meeting keeps getting missed. Can you use your Time Ambassador skills to find a time that works for everyone?",
        hi: 'चार शहर — मुंबई, टोक्यो, लंदन, और न्यूयॉर्क — एक वैश्विक बैठक का शेड्यूल बनाने की कोशिश कर रहे हैं। कोई समय पर सहमत नहीं हो पा रहा क्योंकि सब UTC ऑफ़सेट और DST भूल जाते हैं! बैठक चूकती रहती है। क्या तुम अपने समय राजदूत कौशल से सभी के लिए काम करने वाला समय खोज सकते हो?',
        es: 'Cuatro ciudades — Mumbai, Tokio, Londres y Nueva York — intentan programar una reunión global. ¿Puedes usar tus habilidades de Embajador del Tiempo para encontrar un horario que funcione para todos?',
      },
      challenge: {
        en: 'Calculate the local time in each city. Factor in UTC offsets AND Daylight Saving Time. Find the meeting window when all four cities are awake!',
        hi: 'हर शहर में स्थानीय समय की गणना करो। UTC ऑफ़सेट और डेलाइट सेविंग टाइम दोनों को ध्यान में रखो। वह बैठक की खिड़की खोजो जब सभी चारों शहर जाग रहे हों!',
        es: '¡Calcula la hora local en cada ciudad, considerando UTC y el horario de verano. Encuentra la ventana de reunión cuando las cuatro ciudades estén despiertas!',
      },
      successNarrative: {
        en: '🌐 You coordinated the Time Nations! The global meeting happened — Tokyo, Mumbai, London, and New York all connected at the right moment. You ARE a Time Ambassador! 🌍✨',
        hi: '🌐 तुमने समय राष्ट्रों का समन्वय किया! वैश्विक बैठक हुई — टोक्यो, मुंबई, लंदन, और न्यूयॉर्क सभी सही समय पर जुड़े। तुम एक समय राजदूत हो! 🌍✨',
        es: '🌐 ¡Coordinaste las Naciones del Tiempo! La reunión global ocurrió. ¡Eres un Embajador del Tiempo! 🌍✨',
      },
      retryNarrative: {
        en: "The meeting time still doesn't work for everyone. Let's check: is DST active in London right now? Start from UTC, then add or subtract each city's offset. You can do this! 📡",
        hi: 'बैठक का समय अभी भी सभी के लिए काम नहीं कर रहा। चलो जाँचते हैं: क्या लंदन में अभी DST चालू है? UTC से शुरू करो, फिर हर शहर का ऑफ़सेट जोड़ो या घटाओ। तुम यह कर सकते हो! 📡',
        es: 'El tiempo de reunión aún no funciona para todos. Revisemos: ¿está activo el horario de verano en Londres ahora? ¡Empieza desde UTC! 📡',
      },
      questionLevels: [10, 11],
      resolutionThreshold: 4,
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ⏳ WORLD 5 — CHRONO SYSTEMS LAB (Ages 14-17)
  // Piaget: Formal Operational — abstract, hypothetical, systems thinking
  // Erikson: Identity vs Role Confusion — "Who am I? What's my life about?"
  // Reframed: EXPLORATION not PLANNING — low stakes, high curiosity
  // ══════════════════════════════════════════════════════════════════════════
  'chrono-systems-lab': {
    id: 'chrono-systems-lab',
    name: { en: 'Chrono Systems Lab', hi: 'क्रोनो सिस्टम्स लैब', es: 'Laboratorio de Sistemas Crono' },
    theme: { en: 'Systems Thinking, Life Design Exploration, UTC Mastery', hi: 'प्रणाली सोच, जीवन डिज़ाइन अन्वेषण, UTC महारत', es: 'Pensamiento sistémico, Exploración de diseño de vida, Maestría UTC' },
    narrative: {
      en: 'The Chrono Systems Lab is where time becomes a SYSTEM — something you can design, optimize, and understand at a global level. Here, you explore: What would a day look like if you were an astronaut? A doctor? An entrepreneur? Time is yours to design.',
      hi: 'क्रोनो सिस्टम्स लैब वह जगह है जहाँ समय एक प्रणाली बन जाता है — कुछ जो तुम डिज़ाइन कर सकते हो, अनुकूलित कर सकते हो, और वैश्विक स्तर पर समझ सकते हो। यहाँ, तुम अन्वेषण करते हो: एक दिन कैसा दिखेगा अगर तुम एक अंतरिक्ष यात्री होते? एक डॉक्टर? एक उद्यमी? समय तुम्हारा है डिज़ाइन करने के लिए।',
      es: 'El Laboratorio de Sistemas Crono es donde el tiempo se convierte en un SISTEMA. Aquí explorarás: ¿Cómo sería un día si fueras astronauta? ¿Médico? El tiempo es tuyo para diseñar.',
    },
    identityIntro: {
      en: 'You are becoming a TIME ARCHITECT — the ultimate rank. You see time not as something that happens TO you, but as something you design and master. ⏳',
      hi: 'तुम एक समय वास्तुकार बन रहे हो — सर्वोच्च पद। तुम समय को उस चीज़ के रूप में नहीं देखते जो तुम्हारे साथ होती है, बल्कि उस चीज़ के रूप में जो तुम डिज़ाइन और नियंत्रित करते हो। ⏳',
      es: 'Te estás convirtiendo en ARQUITECTO DEL TIEMPO — el rango definitivo. Ves el tiempo como algo que diseñas y dominas. ⏳',
    },
    emoji: '⏳',
    color: 'bg-gradient-to-br from-violet-600 to-purple-800',
    bgPattern: 'bg-violet-50',
    minAge: 14,
    maxAge: 17,
    levelMin: 12,
    levelMax: 12,
    skills: ['seasonal-predict', 'life-time-strategy', 'timezone-convert', 'dst-awareness'],
    rankEarned: 'time-architect',
    crisis: {
      id: 'crisis-w5-paradox',
      worldId: 'chrono-systems-lab',
      emoji: '🔮',
      title: {
        en: '🔮 The Lab Discovered a Time Anomaly!',
        hi: '🔮 लैब ने एक समय विसंगति खोजी!',
        es: '🔮 ¡El Laboratorio Descubrió una Anomalía de Tiempo!',
      },
      narrative: {
        en: "The Chrono Systems Lab is tracking a global scheduling crisis — a flight leaves Tokyo at 10:00 AM, arrives in Los Angeles before it took off (local time). International DST transitions are breaking calendar apps. A researcher needs to fly from Sydney in their summer to London in their summer — but the offsets keep shifting! The Lab needs a Time Architect to untangle the paradox.",
        hi: 'क्रोनो सिस्टम्स लैब एक वैश्विक शेड्यूलिंग संकट पर नज़र रख रही है — एक उड़ान टोक्यो से सुबह 10:00 बजे निकलती है और उड़ान से पहले (स्थानीय समय में) लॉस एंजिल्स पहुँचती है। एक समय वास्तुकार को इस पहेली को सुलझाने की ज़रूरत है।',
        es: 'El Laboratorio está rastreando una crisis de programación global — un vuelo sale de Tokio, ¡y llega a Los Ángeles antes de despegar! El Laboratorio necesita un Arquitecto del Tiempo.',
      },
      challenge: {
        en: 'Apply multi-step timezone + DST + hemisphere reasoning. Convert UTC offsets, factor seasonal DST, and trace the flight anomaly. Think in systems, not just clocks.',
        hi: 'बहु-चरण समय क्षेत्र + DST + गोलार्ध तर्क लागू करो। UTC ऑफ़सेट बदलो, मौसमी DST शामिल करो, और उड़ान विसंगति का पता लगाओ।',
        es: 'Aplica razonamiento de zonas horarias + DST + hemisferio en múltiples pasos. Piensa en sistemas, no solo en relojes.',
      },
      successNarrative: {
        en: "🌌 You solved the Time Anomaly! The Chrono Lab can now explain every timezone paradox with confidence. You've mastered time as a system — not just as something on a clock face. You ARE a Time Architect. The highest rank. ⏳✨",
        hi: '🌌 तुमने समय विसंगति हल की! क्रोनो लैब अब हर समय क्षेत्र की पहेली आत्मविश्वास से समझा सकती है। तुमने समय को एक प्रणाली के रूप में महारत हासिल की। तुम एक समय वास्तुकार हो। सर्वोच्च पद। ⏳✨',
        es: "🌌 ¡Resolviste la Anomalía de Tiempo! Has dominado el tiempo como sistema. ERES un Arquitecto del Tiempo. ⏳✨",
      },
      retryNarrative: {
        en: "This is the hardest challenge in the Lab — and that's exactly why it needs a Time Architect. Start with step 1: convert the departure time to UTC. Then add flight duration. Then convert to destination timezone, accounting for DST. One step at a time. 🔮",
        hi: 'यह लैब की सबसे कठिन चुनौती है — और इसीलिए इसे एक समय वास्तुकार की ज़रूरत है। चरण 1 से शुरू करो: प्रस्थान समय को UTC में बदलो। फिर उड़ान की अवधि जोड़ो। एक समय में एक कदम। 🔮',
        es: 'Este es el desafío más difícil del Laboratorio — por eso necesita un Arquitecto del Tiempo. Empieza por el paso 1: convierte el tiempo de salida a UTC. ¡Un paso a la vez! 🔮',
      },
      questionLevels: [12],
      resolutionThreshold: 3,
    },
  },
};

/** Get a world definition by ID. */
export function getWorldDefinition(worldId: string): WorldDefinition | undefined {
  return WORLD_DEFINITIONS[worldId];
}

/** Get all world definitions in order. */
export function getAllWorlds(): WorldDefinition[] {
  return [
    WORLD_DEFINITIONS['rhythm-garden'],
    WORLD_DEFINITIONS['clock-town'],
    WORLD_DEFINITIONS['inventors-workshop'],
    WORLD_DEFINITIONS['time-nations'],
    WORLD_DEFINITIONS['chrono-systems-lab'],
  ];
}

