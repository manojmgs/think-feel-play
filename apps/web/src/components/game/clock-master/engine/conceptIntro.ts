import type { ConceptCard } from '../types/core';

/**
 * CONCEPT CARD LIBRARY — All Levels (L0–L9)
 *
 * Each card teaches one discoverable idea through:
 * - title + summary (what it is)
 * - analogy (memorable mental model)
 * - discoverPoints (bullet "ah-ha!" moments)
 * - demoHint (what to do on the interactive clock)
 * - highlightHand (which SVG hand to pulse)
 *
 * Order within each level matches the intended pedagogical progression.
 */
export const CONCEPT_CARDS: ConceptCard[] = [

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 0 — Time Concepts 🕰️
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L0-C1-what-is-time',
    level: 0,
    skillTag: 'time-concept',
    title: { en: 'What is Time?', hi: 'समय क्या है?' },
    summary: {
      en: 'Time flows in one direction — always forward, never back. Clocks help us measure it.',
      hi: 'समय एक ही दिशा में बहता है — हमेशा आगे, कभी पीछे नहीं। घड़ियाँ इसे नापने में मदद करती हैं।',
    },
    analogy: {
      en: '🎬 Time is like a movie — it only plays forward, never rewinds on its own!',
      hi: '🎬 समय एक फ़िल्म की तरह है — यह हमेशा आगे चलती है, अपने आप कभी रीवाइंड नहीं होती!',
    },
    discoverPoints: [
      { en: 'Seconds are tiny, minutes are bigger, hours are the biggest.', hi: 'सेकंड छोटे हैं, मिनट बड़े हैं, घंटे सबसे बड़े हैं।' },
      { en: 'Clocks count time for us — like a helper that never sleeps!', hi: 'घड़ियाँ हमारे लिए समय गिनती हैं — एक ऐसा मददगार जो कभी सोता नहीं!' },
      { en: 'Morning, afternoon, evening, night — time tells us where we are in the day.', hi: 'सुबह, दोपहर, शाम, रात — समय बताता है कि हम दिन में कहाँ हैं।' },
    ],
    demoHint: {
      en: 'Think about your day: what do you do first when you wake up?',
      hi: 'अपने दिन के बारे में सोचो: जागने पर सबसे पहले क्या करते हो?',
    },
  },
  {
    id: 'L0-C2-parts-of-day',
    level: 0,
    skillTag: 'time-concept',
    title: { en: 'Parts of the Day', hi: 'दिन के हिस्से' },
    summary: {
      en: 'The sun is nature\'s clock — rising tells us "morning" and setting tells us "evening".',
      hi: 'सूरज प्रकृति की घड़ी है — उगना "सुबह" और डूबना "शाम" बताता है।',
    },
    analogy: {
      en: '🌅 The sky changes colour to tell time: blue morning → bright afternoon → orange evening → dark night.',
      hi: '🌅 आसमान रंग बदलकर समय बताता है: नीली सुबह → चमकदार दोपहर → नारंगी शाम → अंधेरी रात।',
    },
    discoverPoints: [
      { en: 'Morning: sun rises, we wake up and eat breakfast.', hi: 'सुबह: सूरज उगता है, हम जागते हैं और नाश्ता करते हैं।' },
      { en: 'Afternoon: sun is high, we have lunch and study.', hi: 'दोपहर: सूरज ऊँचा है, हम खाना खाते हैं और पढ़ते हैं।' },
      { en: 'Evening and night: sun sets, we play, eat dinner, and sleep.', hi: 'शाम और रात: सूरज डूबता है, हम खेलते हैं, खाना खाते हैं, और सोते हैं।' },
    ],
    demoHint: {
      en: 'Can you match activities to the right part of the day?',
      hi: 'क्या तुम गतिविधियों को दिन के सही हिस्से से जोड़ सकते हो?',
    },
  },
  {
    id: 'L0-C3-before-after',
    level: 0,
    skillTag: 'time-concept',
    title: { en: 'Before & After', hi: 'पहले और बाद में' },
    summary: {
      en: 'Events happen in order: first breakfast, then school, then play. Some things take longer than others.',
      hi: 'चीज़ें क्रम में होती हैं: पहले नाश्ता, फिर स्कूल, फिर खेल। कुछ चीज़ें दूसरों से ज़्यादा समय लेती हैं।',
    },
    analogy: {
      en: '🚂 Events are like train cars — each one follows the last in a fixed order!',
      hi: '🚂 घटनाएँ ट्रेन के डिब्बों जैसी हैं — हर एक पिछले के बाद एक तय क्रम में आती है!',
    },
    discoverPoints: [
      { en: 'Breakfast comes BEFORE lunch, always.', hi: 'नाश्ता हमेशा दोपहर के खाने से पहले आता है।' },
      { en: 'Sleeping takes HOURS but brushing teeth takes MINUTES.', hi: 'सोना घंटों लेता है लेकिन दाँत ब्रश करना मिनटों में होता है।' },
      { en: 'Putting things in order is the first step of telling time!', hi: 'चीज़ों को क्रम में रखना समय बताने का पहला कदम है!' },
    ],
    demoHint: {
      en: 'Put these three activities in the correct order!',
      hi: 'इन तीन गतिविधियों को सही क्रम में रखो!',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 1 — Hands & Hours 🕐
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L1-C1-clock-face',
    level: 1,
    skillTag: 'analog-read',
    title: { en: 'Meet the Clock Face', hi: 'घड़ी के चेहरे से मिलो' },
    summary: {
      en: '12 numbers sit in a circle. They always go in the same order: 1, 2, 3… up to 12 at the top.',
      hi: '12 नंबर एक गोले में बैठे हैं। वे हमेशा एक ही क्रम में जाते हैं: 1, 2, 3… 12 तक सबसे ऊपर।',
    },
    analogy: {
      en: '🎡 A clock is like a Ferris wheel — numbers go round and round, always in the same order!',
      hi: '🎡 घड़ी एक झूले जैसी है — नंबर गोल-गोल घूमते हैं, हमेशा उसी क्रम में!',
    },
    discoverPoints: [
      { en: '12 is at the very top — it is the starting point.', hi: '12 सबसे ऊपर है — यह शुरुआत का बिंदु है।' },
      { en: 'Numbers go clockwise: 1, 2, 3… to the right.', hi: 'नंबर दाईं तरफ जाते हैं: 1, 2, 3… इसे "क्लॉकवाइज़" कहते हैं।' },
      { en: 'There are two hands — we will learn the short one first!', hi: 'दो हाथ हैं — हम पहले छोटे वाले को सीखेंगे!' },
    ],
    demoHint: {
      en: 'Look at the clock. Can you find where 3 is? Where is 9?',
      hi: 'घड़ी देखो। क्या तुम 3 ढूँढ सकते हो? 9 कहाँ है?',
    },
    highlightHand: 'hour',
  },
  {
    id: 'L1-C2-hour-hand',
    level: 1,
    skillTag: 'analog-read',
    title: { en: 'The Hour Hand', hi: 'घंटे वाला हाथ' },
    summary: {
      en: 'The short, thick hand is the hour hand. It moves slowly — pointing at the current hour.',
      hi: 'छोटा, मोटा हाथ घंटे वाला हाथ है। यह धीरे चलता है — मौजूदा घंटे की ओर इशारा करता है।',
    },
    analogy: {
      en: '🐢 The hour hand is the tortoise — slow, steady, and always pointing to where we are in the day.',
      hi: '🐢 घंटे वाला हाथ कछुआ है — धीमा, स्थिर, और हमेशा बताता है कि दिन में कहाँ हैं।',
    },
    discoverPoints: [
      { en: 'It is shorter and thicker than the other hand.', hi: 'यह दूसरे हाथ से छोटा और मोटा है।' },
      { en: 'When it points right at 3, the time is 3 o\'clock.', hi: 'जब यह ठीक 3 पर इशारा करे, तो 3 बज रहे हैं।' },
      { en: 'It takes 12 HOURS to go all the way around — very slow!', hi: 'इसे पूरा चक्कर लगाने में 12 घंटे लगते हैं — बहुत धीमा!' },
    ],
    demoHint: {
      en: 'Drag the short hand to point at the 5. What time is it now?',
      hi: 'छोटे हाथ को 5 की तरफ खींचो। अब क्या समय है?',
    },
    highlightHand: 'hour',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 2 — Half & Quarter 🕒
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L2-C1-minute-hand',
    level: 2,
    skillTag: 'analog-read',
    title: { en: 'The Minute Hand', hi: 'मिनट वाला हाथ' },
    summary: {
      en: 'The long, thin hand is the minute hand. It moves faster than the hour hand and counts minutes.',
      hi: 'लंबा, पतला हाथ मिनट वाला हाथ है। यह घंटे वाले हाथ से तेज़ चलता है और मिनट गिनता है।',
    },
    analogy: {
      en: '🦅 The minute hand is the eagle — tall and fast, soaring around the clock once every hour!',
      hi: '🦅 मिनट वाला हाथ चील है — लंबा और तेज़, हर घंटे में एक चक्कर!',
    },
    discoverPoints: [
      { en: 'It is longer and thinner than the hour hand.', hi: 'यह घंटे वाले हाथ से लंबा और पतला है।' },
      { en: 'One full circle = 60 minutes = 1 hour.', hi: 'एक पूरा चक्कर = 60 मिनट = 1 घंटा।' },
      { en: 'When it points to 12, the minutes are zero — exactly on the hour.', hi: 'जब यह 12 पर हो, मिनट शून्य हैं — ठीक घंटे पर।' },
    ],
    demoHint: {
      en: 'Watch the long hand. It moves much faster than the short one!',
      hi: 'लंबे हाथ को देखो। यह छोटे से बहुत तेज़ चलता है!',
    },
    highlightHand: 'minute',
  },
  {
    id: 'L2-C2-half-past',
    level: 2,
    skillTag: 'analog-read',
    title: { en: 'Half Past', hi: 'साढ़े / आधा' },
    summary: {
      en: 'When the long hand points to 6, half the clock is done — that is 30 minutes, or "half past".',
      hi: 'जब लंबा हाथ 6 पर हो, आधी घड़ी पूरी हो चुकी — यानी 30 मिनट, या "साढ़े"।',
    },
    analogy: {
      en: '🍕 Imagine slicing the clock like a pizza — the long hand at 6 means you ate HALF the pizza!',
      hi: '🍕 घड़ी को पिज़्ज़ा की तरह काटो — लंबा हाथ 6 पर मतलब तुमने आधा पिज़्ज़ा खा लिया!',
    },
    discoverPoints: [
      { en: '30 minutes = half of 60 = half the clock face.', hi: '30 मिनट = 60 का आधा = घड़ी के चेहरे का आधा।' },
      { en: 'The long hand at 6 = "half past" the hour.', hi: 'लंबा हाथ 6 पर = घंटे के "साढ़े"।' },
      { en: 'The short hand sits exactly between two numbers at half past.', hi: 'साढ़े पर छोटा हाथ ठीक दो नंबरों के बीच होता है।' },
    ],
    demoHint: {
      en: 'Drag the long hand to the 6. See how the clock splits in half!',
      hi: 'लंबे हाथ को 6 पर खींचो। देखो घड़ी कैसे आधी हो जाती है!',
    },
    highlightHand: 'minute',
  },
  {
    id: 'L2-C3-quarter',
    level: 2,
    skillTag: 'analog-read',
    title: { en: 'Quarter Past & Quarter To', hi: 'सवा और पौने' },
    summary: {
      en: 'Cut the clock into 4 slices — each slice is a "quarter" = 15 minutes.',
      hi: 'घड़ी को 4 टुकड़ों में काटो — हर टुकड़ा "चौथाई" = 15 मिनट।',
    },
    analogy: {
      en: '🥧 A clock-pie has 4 equal slices: quarter past (15), half past (30), quarter to (45), and on-the-hour (0).',
      hi: '🥧 घड़ी-पाई के 4 बराबर टुकड़े: सवा (15), साढ़े (30), पौने (45), और ठीक (0)।',
    },
    discoverPoints: [
      { en: 'Long hand at 3 → "quarter past" = 15 minutes.', hi: 'लंबा हाथ 3 पर → "सवा" = 15 मिनट।' },
      { en: 'Long hand at 9 → "quarter to" the NEXT hour = 45 minutes.', hi: 'लंबा हाथ 9 पर → अगले घंटे से "पौने" = 45 मिनट।' },
      { en: 'In Spanish: cuarto = quarter, media = half!', hi: 'स्पेनिश में: cuarto = चौथाई, media = आधा!' },
    ],
    demoHint: {
      en: 'Drag the long hand to 3, then to 9. See the quarter slices light up!',
      hi: 'लंबे हाथ को 3 पर, फिर 9 पर खींचो। देखो चौथाई टुकड़े कैसे चमकते हैं!',
    },
    highlightHand: 'minute',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 3 — Count by 5 ⏱️
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L3-C1-five-minute-secret',
    level: 3,
    skillTag: 'analog-read',
    title: { en: 'The 5-Minute Secret', hi: '5-मिनट का रहस्य' },
    summary: {
      en: 'Each big number on the clock means 5 minutes for the long hand. Number 1 = 5 min, Number 2 = 10 min…',
      hi: 'घड़ी का हर बड़ा नंबर लंबे हाथ के लिए 5 मिनट है। नंबर 1 = 5 मिनट, नंबर 2 = 10 मिनट…',
    },
    analogy: {
      en: '🐸 Each number is a lily pad — the frog jumps 5 minutes between each pad!',
      hi: '🐸 हर नंबर एक कमल का पत्ता है — मेंढक हर पत्ते पर 5 मिनट की छलांग लगाता है!',
    },
    discoverPoints: [
      { en: 'Number 1 = 5 min, Number 2 = 10 min, Number 3 = 15 min…', hi: 'नंबर 1 = 5 मिनट, नंबर 2 = 10 मिनट, नंबर 3 = 15 मिनट…' },
      { en: 'Number 6 = 30 min (half!), Number 12 = 60 min (full hour!).', hi: 'नंबर 6 = 30 मिनट (आधा!), नंबर 12 = 60 मिनट (पूरा घंटा!).' },
      { en: 'Multiply the number by 5 to get the minutes.', hi: 'नंबर को 5 से गुणा करो, मिनट मिल जाएँगे।' },
    ],
    demoHint: {
      en: 'Count with the frog: 5… 10… 15… 20! Where does the long hand land?',
      hi: 'मेंढक के साथ गिनो: 5… 10… 15… 20! लंबा हाथ कहाँ पहुँचा?',
    },
    highlightHand: 'minute',
  },
  {
    id: 'L3-C2-reading-five-min',
    level: 3,
    skillTag: 'analog-read',
    title: { en: 'Reading 5-Minute Times', hi: '5-मिनट वाला समय पढ़ना' },
    summary: {
      en: 'Find the number the long hand points to, multiply by 5 — that is your minutes! Combine with the hour to read the full time.',
      hi: 'लंबा हाथ जिस नंबर पर है, उसे 5 से गुणा करो — यही मिनट हैं! घंटे से जोड़कर पूरा समय पढ़ो।',
    },
    analogy: {
      en: '🔍 Two hands = two clues. Short hand → hour. Long hand × 5 → minutes. Put them together!',
      hi: '🔍 दो हाथ = दो सुराग। छोटा हाथ → घंटा। लंबा हाथ × 5 → मिनट। दोनों जोड़ो!',
    },
    discoverPoints: [
      { en: 'Long hand at 4 → 4 × 5 = 20 minutes.', hi: 'लंबा हाथ 4 पर → 4 × 5 = 20 मिनट।' },
      { en: 'Short hand past 2 → hour is 2. Together: 2:20!', hi: 'छोटा हाथ 2 के बाद → घंटा 2 है। मिलाकर: 2:20!' },
      { en: 'Practice: long hand at 7, short past 10 → 10:35.', hi: 'अभ्यास: लंबा 7 पर, छोटा 10 के बाद → 10:35।' },
    ],
    demoHint: {
      en: 'Set the clock to 2:20 by dragging both hands!',
      hi: 'दोनों हाथ खींचकर घड़ी को 2:20 पर सेट करो!',
    },
    highlightHand: 'minute',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 4 — Any Minute 🎯
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L4-C1-tiny-ticks',
    level: 4,
    skillTag: 'analog-read',
    title: { en: 'Tiny Tick Marks', hi: 'छोटे टिक मार्क' },
    summary: {
      en: 'Between each big number are 4 tiny lines — making 5 steps total. Each tiny line = 1 minute.',
      hi: 'हर बड़े नंबर के बीच 4 छोटी लाइनें हैं — कुल 5 कदम। हर छोटी लाइन = 1 मिनट।',
    },
    analogy: {
      en: '🔬 Between the big numbers are tiny tick marks. Use a magnifying glass eye to zoom in and count!',
      hi: '🔬 बड़े नंबरों के बीच छोटे टिक हैं। ज़ूम करके गिनो!',
    },
    discoverPoints: [
      { en: '5 spaces between each number, 12 numbers → 60 ticks total.', hi: 'हर नंबर के बीच 5 जगह, 12 नंबर → कुल 60 टिक।' },
      { en: 'Find nearest big number, then count small ticks forward.', hi: 'नज़दीकी बड़ा नंबर खोजो, फिर छोटे टिक आगे गिनो।' },
      { en: 'At number 3 + 2 ticks → 15 + 2 = 17 minutes.', hi: 'नंबर 3 + 2 टिक → 15 + 2 = 17 मिनट।' },
    ],
    demoHint: {
      en: 'Zoom into the tick marks between 3 and 4. Count them!',
      hi: '3 और 4 के बीच के टिक मार्क ज़ूम करके गिनो!',
    },
    highlightHand: 'minute',
  },
  {
    id: 'L4-C2-between-numbers',
    level: 4,
    skillTag: 'analog-read',
    title: { en: 'The Between-Numbers Trick', hi: 'नंबरों-के-बीच का तरीका' },
    summary: {
      en: 'When the hour hand is between two numbers, the hour is the one it ALREADY passed — not the one ahead.',
      hi: 'जब घंटे वाला हाथ दो नंबरों के बीच हो, घंटा वह है जो पहले ही गुज़र चुका — आगे वाला नहीं।',
    },
    analogy: {
      en: '🗺️ The hour hand is a traveler between towns. It left town 2 but has not reached town 3 yet → still hour 2!',
      hi: '🗺️ घंटे वाला हाथ दो शहरों के बीच का मुसाफ़िर है। शहर 2 से निकला पर शहर 3 पहुँचा नहीं → अभी घंटा 2!',
    },
    discoverPoints: [
      { en: 'Short hand between 4 and 5 → hour is 4.', hi: 'छोटा हाथ 4 और 5 के बीच → घंटा 4 है।' },
      { en: 'The hour only becomes 5 when the long hand reaches 12 again!', hi: 'घंटा 5 तभी होगा जब लंबा हाथ फिर 12 पर आए!' },
      { en: 'This is the #1 trick children need for any-minute reading.', hi: 'यह सबसे ज़रूरी तरीका है किसी भी मिनट का समय पढ़ने के लिए।' },
    ],
    demoHint: {
      en: 'Set the clock to 4:38. Notice where the short hand sits!',
      hi: 'घड़ी को 4:38 पर सेट करो। देखो छोटा हाथ कहाँ है!',
    },
    highlightHand: 'hour',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 5 — Digital Time 🔢
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L5-C1-two-ways',
    level: 5,
    skillTag: 'digital-read',
    title: { en: 'Two Ways to Show Time', hi: 'समय दिखाने के दो तरीके' },
    summary: {
      en: 'Analog clocks use hands. Digital clocks use numbers. Same time — two different outfits!',
      hi: 'एनालॉग घड़ी हाथों का इस्तेमाल करती है। डिजिटल घड़ी नंबरों का। एक ही समय — दो अलग पहनावे!',
    },
    analogy: {
      en: '📱 Analog = a circle with moving hands. Digital = numbers on a screen. Like a book vs an e-book — same story!',
      hi: '📱 एनालॉग = चलते हाथों वाला गोला। डिजिटल = स्क्रीन पर नंबर। किताब और ई-बुक जैसे — कहानी वही!',
    },
    discoverPoints: [
      { en: 'Digital format: HH:MM — hours, then colon, then minutes.', hi: 'डिजिटल फ़ॉर्मैट: HH:MM — घंटे, फिर कॉलन, फिर मिनट।' },
      { en: '3:15 on digital = long hand at 3 on analog.', hi: 'डिजिटल पर 3:15 = एनालॉग पर लंबा हाथ 3 पर।' },
      { en: 'You already know both — just different labels!', hi: 'तुम दोनों जानते हो — बस लेबल अलग हैं!' },
    ],
    demoHint: {
      en: 'Look at the analog clock and the digital display side by side. They match!',
      hi: 'एनालॉग घड़ी और डिजिटल डिस्प्ले को साथ-साथ देखो। वे मिलते हैं!',
    },
  },
  {
    id: 'L5-C2-leading-zeros',
    level: 5,
    skillTag: 'digital-read',
    title: { en: 'Leading Zeros', hi: 'आगे लगने वाले शून्य' },
    summary: {
      en: 'In digital time, single digits get a zero in front: 09:05 not 9:5. The zero holds the place!',
      hi: 'डिजिटल समय में, एक अंक के आगे शून्य लगता है: 09:05 न कि 9:5। शून्य जगह बचाता है!',
    },
    analogy: {
      en: '🧊 A leading zero is like an ice cube holding a place — it keeps the format neat and even!',
      hi: '🧊 आगे का शून्य एक बर्फ़ के टुकड़े जैसा है — फ़ॉर्मैट को साफ़ और बराबर रखता है!',
    },
    discoverPoints: [
      { en: 'Hours: 9 becomes 09. Minutes: 5 becomes 05.', hi: 'घंटे: 9 बनता है 09। मिनट: 5 बनता है 05।' },
      { en: 'Always two digits for hours AND two for minutes.', hi: 'हमेशा घंटों के लिए दो अंक और मिनटों के लिए दो अंक।' },
      { en: 'Midnight is 00:00 — double zeros!', hi: 'आधी रात है 00:00 — डबल शून्य!' },
    ],
    demoHint: {
      en: 'Type the digital time for a clock showing 9:05. Remember the zeros!',
      hi: '9:05 दिखाने वाली घड़ी का डिजिटल समय टाइप करो। शून्य मत भूलना!',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 6 — Roman Clock 🏛️
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L6-C1-roman-numerals',
    level: 6,
    skillTag: 'roman-read',
    title: { en: 'Roman Numerals', hi: 'रोमन अंक' },
    summary: {
      en: 'Ancient Romans wrote numbers differently: I=1, V=5, X=10. Some fancy clocks still use them!',
      hi: 'प्राचीन रोमन नंबर अलग तरह लिखते थे: I=1, V=5, X=10। कुछ शानदार घड़ियाँ अभी भी इनका इस्तेमाल करती हैं!',
    },
    analogy: {
      en: '🏛️ Roman numerals are like a secret code — once you crack it, every fancy clock in the world is readable!',
      hi: '🏛️ रोमन अंक एक गुप्त कोड जैसे हैं — एक बार समझ लो तो दुनिया की हर शानदार घड़ी पढ़ सकते हो!',
    },
    discoverPoints: [
      { en: 'I=1, II=2, III=3, IV=4, V=5, VI=6.', hi: 'I=1, II=2, III=3, IV=4, V=5, VI=6।' },
      { en: 'VII=7, VIII=8, IX=9, X=10, XI=11, XII=12.', hi: 'VII=7, VIII=8, IX=9, X=10, XI=11, XII=12।' },
      { en: 'I BEFORE V or X means subtract: IV=4, IX=9.', hi: 'I जो V या X से पहले हो = घटाओ: IV=4, IX=9।' },
    ],
    demoHint: {
      en: 'Can you match each Roman numeral to its number?',
      hi: 'क्या तुम हर रोमन अंक को उसके नंबर से जोड़ सकते हो?',
    },
  },
  {
    id: 'L6-C2-tricky-pairs',
    level: 6,
    skillTag: 'roman-read',
    title: { en: 'The Tricky Pairs', hi: 'पेचीदा जोड़ियाँ' },
    summary: {
      en: 'IV and VI look alike but mean different numbers! Same with IX and XI. The position of I matters.',
      hi: 'IV और VI एक जैसे दिखते हैं पर मतलब अलग! IX और XI भी। I की जगह मायने रखती है।',
    },
    analogy: {
      en: '🪞 IV and VI are mirror twins! IV = I before V = 5−1 = 4. VI = I after V = 5+1 = 6.',
      hi: '🪞 IV और VI दर्पण जुड़वाँ हैं! IV = I पहले V = 5−1 = 4। VI = I बाद V = 5+1 = 6।',
    },
    discoverPoints: [
      { en: 'I BEFORE V → subtract: IV = 5 − 1 = 4.', hi: 'I, V से पहले → घटाओ: IV = 5 − 1 = 4।' },
      { en: 'I AFTER V → add: VI = 5 + 1 = 6.', hi: 'I, V के बाद → जोड़ो: VI = 5 + 1 = 6।' },
      { en: 'Same rule: IX = 10−1 = 9, XI = 10+1 = 11.', hi: 'वही नियम: IX = 10−1 = 9, XI = 10+1 = 11।' },
    ],
    demoHint: {
      en: 'Look carefully: is the I before or after the V? That tells you everything!',
      hi: 'ध्यान से देखो: I, V से पहले है या बाद में? इसी से सब पता चल जाएगा!',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 7 — Seconds ⏲️
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L7-C1-third-hand',
    level: 7,
    skillTag: 'seconds-read',
    title: { en: 'The Third Hand', hi: 'तीसरा हाथ' },
    summary: {
      en: 'Some clocks have a third, very thin hand — the second hand. It races around once every minute!',
      hi: 'कुछ घड़ियों में तीसरा, बहुत पतला हाथ होता है — सेकंड हाथ। यह हर मिनट में एक चक्कर लगाता है!',
    },
    analogy: {
      en: '🏃 The second hand is the sprinter — always running, one full lap every 60 seconds!',
      hi: '🏃 सेकंड हाथ धावक है — हमेशा दौड़ता, हर 60 सेकंड में एक पूरा चक्कर!',
    },
    discoverPoints: [
      { en: 'It is the thinnest hand on the clock.', hi: 'यह घड़ी का सबसे पतला हाथ है।' },
      { en: '60 ticks = 1 full lap = 1 minute.', hi: '60 टिक = 1 पूरा चक्कर = 1 मिनट।' },
      { en: 'When it passes 12, the minute hand moves one step forward.', hi: 'जब यह 12 पार करे, मिनट हाथ एक कदम आगे बढ़ता है।' },
    ],
    demoHint: {
      en: 'Watch the thin hand for 5 seconds. Count: 1… 2… 3… 4… 5!',
      hi: 'पतले हाथ को 5 सेकंड देखो। गिनो: 1… 2… 3… 4… 5!',
    },
    highlightHand: 'second',
  },
  {
    id: 'L7-C2-stopwatch',
    level: 7,
    skillTag: 'elapsed-time',
    title: { en: 'Stopwatch Thinking', hi: 'स्टॉपवॉच सोच' },
    summary: {
      en: 'A stopwatch measures HOW LONG something takes — start, wait, stop, and count the seconds.',
      hi: 'स्टॉपवॉच मापता है कि कोई चीज़ कितनी देर लेती है — शुरू करो, रुको, बंद करो, सेकंड गिनो।',
    },
    analogy: {
      en: '⏱ A stopwatch is a time detective — it catches exactly how long things take!',
      hi: '⏱ स्टॉपवॉच एक समय जासूस है — ठीक-ठीक पकड़ता है कि चीज़ें कितना समय लेती हैं!',
    },
    discoverPoints: [
      { en: '60 seconds = 1 minute. So 1:45 on a stopwatch = 60 + 45 = 105 seconds.', hi: '60 सेकंड = 1 मिनट। तो स्टॉपवॉच पर 1:45 = 60 + 45 = 105 सेकंड।' },
      { en: 'Elapsed time = end − start.', hi: 'बीता हुआ समय = अंत − शुरुआत।' },
      { en: 'If the clock crosses 12, add 12 hours (or 60 minutes) before subtracting.', hi: 'अगर घड़ी 12 पार करे, तो घटाने से पहले 12 घंटे (या 60 मिनट) जोड़ो।' },
    ],
    demoHint: {
      en: 'A movie starts at 6:50 and ends at 9:05. Can you figure out how long it was?',
      hi: 'एक फिल्म 6:50 पर शुरू और 9:05 पर खत्म। पता करो कितनी लंबी थी?',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 8 — Mixed Mastery 🏆
  // ═══════════════════════════════════════════════════════════════════════════

  {
    id: 'L8-C1-time-detective',
    level: 8,
    skillTag: 'spanish-phrase-understand',
    title: { en: 'Time Detective', hi: 'समय जासूस' },
    summary: {
      en: 'You now know hours, minutes, seconds, Roman, digital, and Spanish! Time to combine ALL your skills.',
      hi: 'अब तुम घंटे, मिनट, सेकंड, रोमन, डिजिटल, और स्पेनिश सब जानते हो! अब सारे कौशल मिलाने का समय!',
    },
    analogy: {
      en: '🕵️ You are a TIME DETECTIVE — every clock, every format, every language is a clue you can read!',
      hi: '🕵️ तुम एक समय जासूस हो — हर घड़ी, हर फ़ॉर्मैट, हर भाषा एक सुराग है जो तुम पढ़ सकते हो!',
    },
    discoverPoints: [
      { en: 'Analog + digital + Roman all show the SAME time.', hi: 'एनालॉग + डिजिटल + रोमन सब एक ही समय दिखाते हैं।' },
      { en: 'Spanish has two ways to say every time (like two clues).', hi: 'स्पेनिश में हर समय बोलने के दो तरीके हैं (दो सुराग जैसे)।' },
      { en: 'Mistakes just show you which skill needs more practice.', hi: 'गलतियाँ बस बताती हैं कि किस कौशल को और अभ्यास चाहिए।' },
    ],
    demoHint: {
      en: 'Can you read the same time in analog, digital, AND Spanish?',
      hi: 'क्या तुम एक ही समय एनालॉग, डिजिटल, और स्पेनिश में पढ़ सकते हो?',
    },
  },
  {
    id: 'L8-C2-spanish-master',
    level: 8,
    skillTag: 'spanish-phrase-produce',
    title: { en: 'Spanish Time Master', hi: 'स्पेनिश समय उस्ताद' },
    summary: {
      en: 'In Spain, time is spoken beautifully: "Son las tres y cuarto" = It is quarter past 3.',
      hi: 'स्पेन में समय खूबसूरती से बोला जाता है: "Son las tres y cuarto" = सवा तीन बजे।',
    },
    analogy: {
      en: '🇪🇸 Spanish time has two recipes: "y" (and) adds minutes. "menos" (minus) subtracts from the next hour.',
      hi: '🇪🇸 स्पेनिश समय के दो तरीके: "y" (और) मिनट जोड़ता है। "menos" (माइनस) अगले घंटे से घटाता है।',
    },
    discoverPoints: [
      { en: '"y cuarto" = and a quarter = 15 minutes past.', hi: '"y cuarto" = और एक चौथाई = 15 मिनट बाद।' },
      { en: '"y media" = and half = 30 minutes past.', hi: '"y media" = और आधा = 30 मिनट बाद।' },
      { en: '"menos cuarto" = minus a quarter = 15 minutes BEFORE the next hour.', hi: '"menos cuarto" = माइनस एक चौथाई = अगले घंटे से 15 मिनट पहले।' },
    ],
    demoHint: {
      en: '"Son las seis menos veinte" — what time is that? Work it out!',
      hi: '"Son las seis menos veinte" — यह कितने बजे हैं? सोचो!',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LEVEL 9 — Advanced Seconds ⚡ (existing cards below)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── C9.1: The second hand ──────────────────────────────────────────────────
  {
    id: 'L9-C1-second-hand-identity',
    level: 9,
    skillTag: 'seconds-read-advanced',
    title: {
      en: 'Meet the Second Hand',
      hi: 'सेकंड हाथ से मिलो',
    },
    summary: {
      en: 'The thin, fast-moving hand counts every second. One full lap = 60 seconds = 1 minute.',
      hi: 'पतला, तेज़ चलने वाला हाथ हर सेकंड गिनता है। एक पूरा चक्कर = 60 सेकंड = 1 मिनट।',
    },
    analogy: {
      en: '🏃 Imagine a sprinter running around a track — the second hand is the runner, always moving, never stopping.',
      hi: '🏃 एक धावक को दौड़ते हुए सोचो — सेकंड हाथ वही धावक है, हमेशा चलता रहता है, कभी रुकता नहीं।',
    },
    discoverPoints: [
      { en: 'It is the thinnest hand on the clock.', hi: 'यह घड़ी का सबसे पतला हाथ है।' },
      { en: 'It moves one tick every second.', hi: 'यह हर सेकंड एक टिक करता है।' },
      { en: 'After 60 ticks, it is back at 12 — and the minute hand moves one step.', hi: '60 टिक के बाद, यह वापस 12 पर आता है — और मिनट हाथ एक कदम आगे बढ़ता है।' },
    ],
    demoHint: {
      en: 'Watch the thin hand sweep around. Can you count 5 ticks?',
      hi: 'पतले हाथ को घूमते हुए देखो। क्या तुम 5 टिक गिन सकते हो?',
    },
    highlightHand: 'second',
  },

  // ── C9.2: Second-hand marks (5-second intervals) ──────────────────────────
  {
    id: 'L9-C2-second-marks',
    level: 9,
    skillTag: 'seconds-read-advanced',
    title: {
      en: 'The 5-Second Pattern',
      hi: '5-सेकंड का नमूना',
    },
    summary: {
      en: 'Every big number on the clock face also marks 5 seconds for the second hand — just like it marks 5 minutes for the minute hand.',
      hi: 'घड़ी का हर बड़ा नंबर सेकंड हाथ के लिए भी 5 सेकंड दिखाता है — बिल्कुल वैसे ही जैसे मिनट हाथ के लिए 5 मिनट।',
    },
    analogy: {
      en: '🎯 The same number labels serve two hands. When the second hand points to 3, it\'s 15 seconds — the same position as 15 minutes for the minute hand!',
      hi: '🎯 एक ही नंबर दो हाथों की मदद करते हैं। जब सेकंड हाथ 3 पर हो, तो 15 सेकंड हुए — वही जगह जो मिनट हाथ के लिए 15 मिनट है!',
    },
    discoverPoints: [
      { en: 'Number 1 = 5 seconds, Number 2 = 10 seconds, Number 3 = 15 seconds…', hi: 'नंबर 1 = 5 सेकंड, नंबर 2 = 10 सेकंड, नंबर 3 = 15 सेकंड…' },
      { en: 'Number 6 = 30 seconds = halfway around.', hi: 'नंबर 6 = 30 सेकंड = आधा चक्कर।' },
      { en: 'Number 12 = 60 seconds = full minute!', hi: 'नंबर 12 = 60 सेकंड = पूरा मिनट!' },
    ],
    demoHint: {
      en: 'Tap a number on the clock. How many seconds is the second hand pointing to?',
      hi: 'घड़ी पर कोई नंबर छुओ। सेकंड हाथ कितने सेकंड दिखा रहा है?',
    },
    highlightHand: 'second',
  },

  // ── C9.3: Reading exact seconds ───────────────────────────────────────────
  {
    id: 'L9-C3-read-exact-seconds',
    level: 9,
    skillTag: 'seconds-read-advanced',
    title: {
      en: 'Reading Exact Seconds',
      hi: 'सटीक सेकंड पढ़ना',
    },
    summary: {
      en: 'Between the big numbers are small tick marks. Each small tick = 1 second. Count ticks after the last number to find the exact second.',
      hi: 'बड़े नंबरों के बीच छोटे टिक मार्क होते हैं। हर छोटा टिक = 1 सेकंड। आखिरी नंबर के बाद टिक गिनो तो सटीक सेकंड मिलेगा।',
    },
    analogy: {
      en: '🔬 You are now zooming in on time — reading it with magnifying-glass precision!',
      hi: '🔬 अब तुम समय को ज़ूम करके देख रहे हो — आवर्धक लेंस जैसी सटीकता से!',
    },
    discoverPoints: [
      { en: 'Between each number are 4 small ticks (making 5 steps total).', hi: 'हर नंबर के बीच 4 छोटे टिक हैं (कुल 5 कदम)।' },
      { en: 'Find the nearest number before the hand, then add small ticks.', hi: 'हाथ से पहले वाला नज़दीकी नंबर खोजो, फिर छोटे टिक जोड़ो।' },
      { en: 'E.g. hand between 3 and 4 with 2 ticks past → 15 + 2 = 17 seconds.', hi: 'जैसे: हाथ 3 और 4 के बीच, 2 टिक बाद → 15 + 2 = 17 सेकंड।' },
    ],
    demoHint: {
      en: 'Drag the second hand to exactly 17 seconds. Count the ticks!',
      hi: 'सेकंड हाथ को ठीक 17 सेकंड पर खींचो। टिक गिनो!',
    },
    highlightHand: 'second',
  },

  // ── C9.4: Elapsed seconds ─────────────────────────────────────────────────
  {
    id: 'L9-C4-elapsed-seconds',
    level: 9,
    skillTag: 'seconds-elapsed',
    title: {
      en: 'Measuring Elapsed Seconds',
      hi: 'बीते हुए सेकंड नापना',
    },
    summary: {
      en: 'Elapsed time in seconds = the second hand\'s end position minus its start position. If it crossed 12, add 60.',
      hi: 'बीते हुए सेकंड = सेकंड हाथ की अंतिम जगह ऋण शुरुआती जगह। अगर 12 पार किया, तो 60 जोड़ो।',
    },
    analogy: {
      en: '⏱ Think of a stopwatch: press START at one second, STOP at another. The difference is elapsed time.',
      hi: '⏱ स्टॉपवॉच सोचो: एक जगह START दबाओ, दूसरी जगह STOP। फ़र्क ही बीता हुआ समय है।',
    },
    discoverPoints: [
      { en: 'Start at 10 seconds, end at 35 seconds → 35 - 10 = 25 seconds elapsed.', hi: 'शुरू 10 सेकंड, अंत 35 सेकंड → 35 - 10 = 25 सेकंड बीते।' },
      { en: 'Crossed 12: start at 50 seconds, end at 15 → (60-50) + 15 = 25 seconds.', hi: '12 पार किया: शुरू 50, अंत 15 → (60-50) + 15 = 25 सेकंड।' },
      { en: 'Over 60 seconds means more than 1 minute has passed!', hi: '60 से ज़्यादा सेकंड मतलब 1 मिनट से ज़्यादा बीत गया!' },
    ],
    demoHint: {
      en: 'Imagine the second hand started at 20 and is now at 45. How many seconds passed?',
      hi: 'सोचो सेकंड हाथ 20 पर शुरू हुआ और अब 45 पर है। कितने सेकंड बीते?',
    },
    highlightHand: 'second',
  },

  // ── C9.5: Full H:MM:SS reading ────────────────────────────────────────────
  {
    id: 'L9-C5-full-time-reading',
    level: 9,
    skillTag: 'seconds-read-advanced',
    title: {
      en: 'Reading the Full Clock: H:MM:SS',
      hi: 'पूरी घड़ी पढ़ना: H:MM:SS',
    },
    summary: {
      en: 'Now you can read ALL three hands at once: hour → minute → second. Each hand has its own lane on the clock face.',
      hi: 'अब तुम एक साथ तीनों हाथ पढ़ सकते हो: घंटा → मिनट → सेकंड। हर हाथ की अपनी पट्टी है।',
    },
    analogy: {
      en: '🎼 Reading a clock with all three hands is like reading music — each voice (hand) adds a layer of information.',
      hi: '🎼 तीनों हाथों वाली घड़ी पढ़ना संगीत पढ़ने जैसा है — हर आवाज़ (हाथ) जानकारी की एक परत जोड़ती है।',
    },
    discoverPoints: [
      { en: 'Short hand = hours (slowest). Long hand = minutes (medium). Thin hand = seconds (fastest).', hi: 'छोटा = घंटे (सबसे धीमा)। लंबा = मिनट (मध्यम)। पतला = सेकंड (सबसे तेज़)।' },
      { en: 'Read in order: hour first, then minute, then second.', hi: 'क्रम से पढ़ो: पहले घंटा, फिर मिनट, फिर सेकंड।' },
      { en: 'Example: short at 4, long at 3 (=15), thin at 9 (=45) → 4:15:45.', hi: 'उदाहरण: छोटा 4 पर, लंबा 3 (=15) पर, पतला 9 (=45) पर → 4:15:45।' },
    ],
    demoHint: {
      en: 'Watch the clock. Can you say the full time including seconds out loud?',
      hi: 'घड़ी देखो। क्या तुम सेकंड सहित पूरा समय ज़ोर से बोल सकते हो?',
    },
    highlightHand: 'all',
  },
];

/**
 * Returns the concept cards for a given level, in pedagogical order.
 */
export function getConceptCardsForLevel(level: number): ConceptCard[] {
  return CONCEPT_CARDS.filter((c) => c.level === level);
}

/**
 * Returns a single concept card by ID, or null if not found.
 */
export function getConceptCard(id: string): ConceptCard | null {
  return CONCEPT_CARDS.find((c) => c.id === id) ?? null;
}

