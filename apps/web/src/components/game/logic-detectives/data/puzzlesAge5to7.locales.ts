import type { PuzzleQuestionLocaleOverrides } from './puzzleLocales';

export const logicPuzzlesAge5to7LocaleOverrides = {
  'lp-57-cmp-001': {
    scenario: {
      setup: {
        fr: 'Tu as un grand ours en peluche et trois boîtes : petite, moyenne et grande.',
        ar: 'لديك دمية دب كبيرة وثلاثة صناديق: صغير، ومتوسط، وكبير.',
        de: 'Du hast einen großen Teddybären und drei Kisten: klein, mittel und groß.',
      },
    },
    challenge: {
      fr: 'Quelle boîte peut contenir le grand ours en peluche ?',
      ar: 'أي صندوق يمكنه أن يحتوي الدب الكبير؟',
      de: 'Welche Kiste passt für den großen Teddybären?',
    },
    choices: [
      {
        text: {
          fr: 'Petite boîte',
          ar: 'صندوق صغير',
          de: 'Kleine Kiste',
        },
        consequence: {
          fr: 'L\'ours en peluche est trop grand pour cette petite boîte !',
          ar: 'الدب كبير جدًا على هذا الصندوق الصغير!',
          de: 'Der Teddybär ist zu groß für diese kleine Kiste!',
        },
      },
      {
        text: {
          fr: 'Boîte moyenne',
          ar: 'صندوق متوسط',
          de: 'Mittlere Kiste',
        },
        consequence: {
          fr: 'Presque ! L\'ours en peluche est un peu serré. Une boîte plus grande serait mieux.',
          ar: 'تقريبًا! الدب مضغوط قليلًا. سيكون الصندوق الأكبر أفضل.',
          de: 'Fast! Der Teddybär ist etwas eingeklemmt. Eine größere Kiste wäre besser.',
        },
      },
      {
        text: {
          fr: 'Grande boîte',
          ar: 'صندوق كبير',
          de: 'Große Kiste',
        },
        consequence: {
          fr: 'L\'ours en peluche tient parfaitement dans la grande boîte — super raisonnement !',
          ar: 'يناسب الدب الكبير الصندوق الكبير تمامًا — تفكير رائع!',
          de: 'Der Teddybär passt perfekt in die große Kiste — tolles Denken!',
        },
      },
      {
        text: {
          fr: 'Pas besoin de boîte',
          ar: 'لا حاجة إلى صندوق',
          de: 'Keine Kiste nötig',
        },
        consequence: {
          fr: 'Nous avons besoin d\'une boîte pour ranger l\'ours en peluche en toute sécurité !',
          ar: 'نحتاج إلى صندوق لحفظ الدب بأمان!',
          de: 'Wir brauchen eine Kiste, um den Teddybären sicher aufzubewahren!',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Compare les tailles — quelle boîte semble assez grande pour l\'ours ?',
        ar: 'قارن الأحجام — أي صندوق يبدو كبيرًا بما يكفي للدب؟',
        de: 'Vergleiche die Größen — welche Kiste sieht groß genug für den Bären aus?',
      },
    },
  },
  'lp-57-pat-001': {
    scenario: {
      setup: {
        fr: 'Tu vois une ligne de blocs colorés : rouge, bleu, rouge, bleu, rouge, ___',
        ar: 'ترى صفًا من المكعبات الملوّنة: أحمر، أزرق، أحمر، أزرق، أحمر، ___',
        de: 'Du siehst eine Reihe farbiger Bausteine: Rot, Blau, Rot, Blau, Rot, ___',
      },
    },
    challenge: {
      fr: 'Quelle couleur vient ensuite ?',
      ar: 'ما اللون الذي يأتي بعد ذلك؟',
      de: 'Welche Farbe kommt als Nächstes?',
    },
    choices: [
      {
        text: {
          fr: 'Rouge',
          ar: 'أحمر',
          de: 'Rot',
        },
        consequence: {
          fr: 'Pas tout à fait ! Si on met rouge ici, deux rouges seraient côte à côte. Regarde encore le motif.',
          ar: 'ليس تمامًا! إذا وضعنا الأحمر هنا فسيصبح هناك أحمران بجانب بعضهما. انظر إلى النمط مرة أخرى.',
          de: 'Nicht ganz! Wenn wir hier Rot setzen, würden zwei rote direkt nebeneinander liegen. Schau dir das Muster noch einmal an.',
        },
      },
      {
        text: {
          fr: 'Bleu',
          ar: 'أزرق',
          de: 'Blau',
        },
        consequence: {
          fr: 'Bleu vient ensuite ! Le motif fait rouge, bleu, rouge, bleu — tu l\'as trouvé !',
          ar: 'الأزرق يأتي بعد ذلك! النمط هو أحمر، أزرق، أحمر، أزرق — لقد اكتشفته!',
          de: 'Blau kommt als Nächstes! Das Muster geht Rot, Blau, Rot, Blau — du hast es erkannt!',
        },
      },
      {
        text: {
          fr: 'Jaune',
          ar: 'أصفر',
          de: 'Gelb',
        },
        consequence: {
          fr: 'Le jaune n\'est pas dans ce motif ! Le motif n\'utilise que le rouge et le bleu.',
          ar: 'الأصفر ليس في هذا النمط! النمط يستخدم الأحمر والأزرق فقط.',
          de: 'Gelb kommt in diesem Muster nicht vor! Es verwendet nur Rot und Blau.',
        },
      },
      {
        text: {
          fr: 'Vert',
          ar: 'أخضر',
          de: 'Grün',
        },
        consequence: {
          fr: 'Le vert n\'est pas dans ce motif ! Regarde les couleurs déjà présentes.',
          ar: 'الأخضر ليس في هذا النمط! انظر إلى الألوان الموجودة بالفعل.',
          de: 'Grün kommt in diesem Muster nicht vor! Schau dir die Farben an, die schon da sind.',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Dis le motif à voix haute : rouge, bleu, rouge, bleu... qu\'est-ce qui vient ensuite ?',
        ar: 'قل النمط بصوت عالٍ: أحمر، أزرق، أحمر، أزرق... ماذا يأتي بعد ذلك؟',
        de: 'Sprich das Muster laut aus: Rot, Blau, Rot, Blau ... was kommt als Nächstes?',
      },
    },
  },
  'lp-57-ce-001': {
    scenario: {
      setup: {
        fr: 'Maman dit : « Nous allons à la plage ! Qu\'est-ce qu\'on devrait emporter ? »',
        ar: 'تقول ماما: «سنذهب إلى الشاطئ! ماذا يجب أن نحضر؟»',
        de: 'Mama sagt: „Wir gehen zum Strand! Was sollen wir mitbringen?“',
      },
    },
    challenge: {
      fr: 'De quoi avons-nous besoin pour une journée amusante à la plage ?',
      ar: 'ماذا نحتاج ليوم ممتع على الشاطئ؟',
      de: 'Was brauchen wir für einen schönen Strandtag?',
    },
    choices: [
      {
        text: {
          fr: 'Serviette, crème solaire et jouets de plage',
          ar: 'منشفة وواقي شمس وألعاب شاطئ',
          de: 'Handtuch, Sonnencreme und Strandspielzeug',
        },
        consequence: {
          fr: 'Nous avons tout ce qu\'il faut — une serviette pour se sécher, de la crème solaire pour rester en sécurité, et des jouets pour jouer !',
          ar: 'لدينا كل شيء — منشفة للتجفيف، وواقي شمس للبقاء بأمان، وألعاب للعب!',
          de: 'Wir haben alles dabei - ein Handtuch zum Abtrocknen, Sonnencreme für den Schutz und Spielzeug zum Spielen!',
        },
      },
      {
        text: {
          fr: 'Manteau d\'hiver et gants',
          ar: 'معطف شتوي وقفازات',
          de: 'Wintermantel und Handschuhe',
        },
        consequence: {
          fr: 'C\'est pour le froid ! À la plage, il fait soleil et chaud.',
          ar: 'هذه للأجواء الباردة! على الشاطئ يكون الجو مشمسًا ودافئًا.',
          de: 'Das ist für kaltes Wetter! Am Strand ist es sonnig und warm.',
        },
      },
      {
        text: {
          fr: 'Livres et devoirs',
          ar: 'كتب وواجبات',
          de: 'Bücher und Hausaufgaben',
        },
        consequence: {
          fr: 'C\'est pour l\'école ! La plage, c\'est pour s\'amuser — il nous faut des choses de plage.',
          ar: 'هذه للمدرسة! الشاطئ للمرح — نحن نحتاج إلى أشياء الشاطئ.',
          de: 'Das ist für die Schule! Der Strand ist zum Spielen da - wir brauchen Strandzeug.',
        },
      },
      {
        text: {
          fr: 'Seulement des collations',
          ar: 'وجبات خفيفة فقط',
          de: 'Nur Snacks',
        },
        consequence: {
          fr: 'Les collations sont bien, mais nous avons aussi besoin d\'une serviette et de crème solaire pour rester en sécurité au soleil !',
          ar: 'الوجبات الخفيفة رائعة، لكننا نحتاج أيضًا إلى منشفة وواقي شمس للبقاء بأمان تحت الشمس!',
          de: 'Snacks sind toll, aber wir brauchen auch ein Handtuch und Sonnencreme, um in der Sonne sicher zu sein!',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Pense à ce qu\'il faut à la plage — le soleil, l\'eau et le sable !',
        ar: 'فكر فيما نحتاجه على الشاطئ — الشمس والماء والرمل!',
        de: 'Denk an das, was wir am Strand brauchen - die Sonne, das Wasser und den Sand!',
      },
    },
  },
  'lp-57-seq-001': {
    scenario: {
      setup: {
        fr: 'Le lapin a mélangé la pâte à gâteau et l\'a versée dans le moule.',
        ar: 'خلط الأرنب خليط الكعكة وصبّه في الصينية.',
        de: 'Das Kaninchen hat den Kuchenteig gemischt und in die Form gegossen.',
      },
    },
    challenge: {
      fr: 'Que doit faire le lapin ENSUITE pour cuire le gâteau ?',
      ar: 'ماذا يجب أن يفعل الأرنب بعد ذلك ليخبز الكعكة؟',
      de: 'Was soll das Kaninchen ALS NÄCHSTES tun, um den Kuchen zu backen?',
    },
    choices: [
      {
        text: {
          fr: 'Mettre le moule au four',
          ar: 'ضع الصينية في الفرن',
          de: 'Die Form in den Ofen stellen',
        },
        consequence: {
          fr: 'Le gâteau va au four pour cuire — c\'est l\'étape suivante !',
          ar: 'تدخل الكعكة إلى الفرن لتخبز — هذه هي الخطوة التالية!',
          de: 'Der Kuchen kommt in den Ofen zum Backen - das ist der nächste Schritt!',
        },
      },
      {
        text: {
          fr: 'Manger la pâte crue',
          ar: 'أكل الخليط نيئًا',
          de: 'Den rohen Teig essen',
        },
        consequence: {
          fr: 'La pâte crue n\'est pas prête ! Il faut d\'abord la faire cuire pour obtenir un gâteau.',
          ar: 'الخليط النيئ لم يصبح جاهزًا بعد! يجب خبزه أولًا لصنع كعكة.',
          de: 'Rohes Backgemisch ist noch nicht fertig! Wir müssen es zuerst backen, damit ein Kuchen daraus wird.',
        },
      },
      {
        text: {
          fr: 'Mélanger la pâte encore une fois',
          ar: 'اخلط الخليط مرة أخرى',
          de: 'Den Teig noch einmal mischen',
        },
        consequence: {
          fr: 'La pâte est déjà mélangée ! L\'étape suivante est de la cuire.',
          ar: 'الخليط ممزوج بالفعل! الخطوة التالية هي خبزه.',
          de: 'Der Teig ist schon gemischt! Der nächste Schritt ist, ihn zu backen.',
        },
      },
      {
        text: {
          fr: 'Ajouter le glaçage par-dessus',
          ar: 'أضف التزيين على الوجه',
          de: 'Zuckerguss oben drauf geben',
        },
        consequence: {
          fr: 'Le glaçage vient à la fin, après la cuisson ! D\'abord, le gâteau doit cuire au four.',
          ar: 'يأتي التزيين في النهاية، بعد الخَبز! أولًا يجب أن تنضج الكعكة في الفرن.',
          de: 'Der Zuckerguss kommt am Ende, nach dem Backen! Zuerst muss der Kuchen im Ofen garen.',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Dis les étapes : mélanger, verser, puis... qu\'est-ce qui vient ensuite ?',
        ar: 'قل الخطوات: اخلط، صبّ، ثم... ماذا يأتي بعد ذلك؟',
        de: 'Sprich die Schritte: mischen, gießen, dann ... was kommt als Nächstes?',
      },
    },
  },
  'lp-57-sort-drag-001': {
    scenario: {
      setup: {
        fr: 'Le singe a une pomme 🍎. Aide le singe à la mettre dans le bon groupe !',
        ar: 'لدى القرد تفاحة 🍎. ساعد القرد على وضعها في المجموعة الصحيحة!',
        de: 'Der Affe hat einen Apfel 🍎. Hilf dem Affen, ihn in die richtige Gruppe zu legen!',
      },
    },
    challenge: {
      fr: 'Fais glisser la pomme — va-t-elle avec la NOURRITURE ou les JOUETS ?',
      ar: 'اسحب التفاحة — هل تنتمي إلى الطعام أم إلى الألعاب؟',
      de: 'Zieh den Apfel — gehört er zu ESSEN oder zu SPIELZEUG?',
    },
    choices: [
      {
        text: {
          fr: '🥗 Nourriture',
          ar: '🥗 طعام',
          de: '🥗 Essen',
        },
        consequence: {
          fr: 'Une pomme, c\'est de la nourriture — on la mange ! Elle va dans le groupe nourriture !',
          ar: 'التفاحة طعام — نحن نأكلها! إنها تنتمي إلى مجموعة الطعام!',
          de: 'Ein Apfel ist Essen - wir essen ihn! Er gehört in die Essensgruppe!',
        },
      },
      {
        text: {
          fr: '🧸 Jouets',
          ar: '🧸 ألعاب',
          de: '🧸 Spielzeug',
        },
        consequence: {
          fr: 'Nous mangeons des pommes, nous ne jouons pas avec elles ! Une pomme, c\'est de la nourriture, pas un jouet.',
          ar: 'نحن نأكل التفاح، لا نلعب به! التفاحة طعام وليست لعبة.',
          de: 'Wir essen Äpfel, wir spielen nicht mit ihnen! Ein Apfel ist Essen, kein Spielzeug.',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Peut-on le manger ? Alors c\'est de la NOURRITURE ! Peut-on jouer avec ? Alors c\'est un JOUET !',
        ar: 'هل يمكننا أكله؟ إذن فهو طعام! هل يمكننا اللعب به؟ إذن فهو لعبة!',
        de: 'Kann man es essen? Dann ist es ESSEN! Kann man damit spielen? Dann ist es ein SPIELZEUG!',
      },
    },
  },
  'lp-57-match-drag-001': {
    scenario: {
      setup: {
        fr: 'Le bébé canard cherche sa maman ! Associe le bébé au bon adulte.',
        ar: 'البطّة الصغيرة تبحث عن أمها! طابِقِ الصغير مع البالغ الصحيح.',
        de: 'Das Entenküken sucht seine Mama! Ordne das Baby dem richtigen erwachsenen Tier zu.',
      },
    },
    challenge: {
      fr: 'Fais glisser le bébé canard jusqu\'à sa maman !',
      ar: 'اسحب فرخ البط إلى أمه!',
      de: 'Zieh das Entenküken zu seiner Mama!',
    },
    choices: [
      {
        text: {
          fr: '🦆 Maman cane',
          ar: '🦆 أم البط',
          de: '🦆 Mama Ente',
        },
        consequence: {
          fr: 'Le bébé canard a trouvé sa maman ! Les canards vont avec les canards — super association !',
          ar: 'وجد فرخ البط أمه! البط يطابق البط — مطابقة رائعة!',
          de: 'Das Entenküken hat seine Mama gefunden! Enten passen zu Enten - tolle Zuordnung!',
        },
      },
      {
        text: {
          fr: '🐱 Maman chat',
          ar: '🐱 أم قطة',
          de: '🐱 Mama Katze',
        },
        consequence: {
          fr: 'Un chat n\'est pas la maman d\'un canard ! Cherche celui qui ressemble au bébé canard.',
          ar: 'القطة ليست أمّ البط! ابحث عمّن يشبه فرخ البط.',
          de: 'Eine Katze ist nicht die Mama einer Ente! Suche das Tier, das dem Entenküken ähnelt.',
        },
      },
      {
        text: {
          fr: '🐶 Maman chien',
          ar: '🐶 أم كلب',
          de: '🐶 Mama Hund',
        },
        consequence: {
          fr: 'Un chien n\'est pas la maman d\'un canard ! Les bébés animaux ressemblent à leurs parents.',
          ar: 'الكلب ليس أمّ البط! صغار الحيوانات يشبهون والديهم.',
          de: 'Ein Hund ist nicht die Mama einer Ente! Tierbabys sehen ihren Eltern ähnlich.',
        },
      },
    ],
    feedback: {
      scaffoldHint: {
        fr: 'Le bébé canard a des plumes et un bec — quelle maman lui ressemble ?',
        ar: 'لدى فرخ البط ريش ومنقار — أي أم تشبهه؟',
        de: 'Das Entenküken hat Federn und einen Schnabel - welche Mama sieht genauso aus?',
      },
    },
  },
} as const satisfies Record<string, PuzzleQuestionLocaleOverrides>;
