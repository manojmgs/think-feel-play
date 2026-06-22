import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicScenariosAge11to13LocaleOverrides = {
  'ld-8-12-03-group-project': {
    scenario: {
      text: {
        fr: "Votre présentation de groupe est demain. Deux coéquipiers ne s'accordent pas sur la marche à suivre.",
        ar: 'عرض مجموعتك غدا. اثنان من زملائك في الفريق لا يتفقان على ما يجب فعله بعد ذلك.',
        de: 'Eure Gruppenpräsentation ist morgen. Zwei Teamkameraden sind sich uneinig, was als Nächstes zu tun ist.',
      },
    },
    challenge: {
      fr: 'Que devrais-tu faire en premier ?',
      ar: 'ماذا يجب أن تفعل أولا ؟',
      de: 'Was solltest du zuerst tun ?',
    },
    choices: [
      {
        action: {
          fr: 'Fais une liste rapide des tâches et choisis la prochaine étape la plus petite',
          ar: 'اصنع قائمة سريعة بالمهام واختر الخطوة التالية الأصغر',
          de: 'Mach eine schnelle Liste von Aufgaben und wähle den nächsten kleinsten Schritt',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu énumères ce qui doit être fait et choisis une prochaine action claire.',
              ar: 'تقوم بإدراج ما يجب القيام به واختيار إجراء واضح التالي.',
              de: 'Du listist auf, was getan werden muss, und wählst eine klare nächste Aktion.',
            },
          },
          step2: {
            text: {
              fr: "Le désaccord s'apaise car la prochaine étape est évidente.",
              ar: 'الخلاف يهدأ لأن الخطوة التالية واضحة.',
              de: 'Die Meinungsverschiedenheit beruhigt sich, weil der nächste Schritt offensichtlich ist.',
            },
          },
          step3: {
            text: {
              fr: 'Le projet avance sans perdre de temps.',
              ar: 'المشروع يتقدم دون إهدار الوقت.',
              de: 'Das Projekt geht voran, ohne Zeit zu verschwenden.',
            },
          },
        },
      },
      {
        action: {
          fr: "Choisis l'idée d'un coéquipier immédiatement pour mettre fin au désaccord",
          ar: 'اختر فكرة أحد زملائك في الفريق على الفور لإنهاء الخلاف',
          de: 'Wähle sofort die Idee eines Teamkameraden, um den Streit zu beenden',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Le désaccord s'arrête, mais une personne se sent ignorée.",
              ar: 'يتوقف الخلاف ، لكن شخصًا واحدًا يشعر بأنه يتم تجاهله.',
              de: 'Der Streit stoppt, aber eine Person fühlt sich ignoriert.',
            },
          },
          step2: {
            text: {
              fr: 'Ils participent moins, et le groupe perd une bonne idée.',
              ar: 'يشاركون بشكل أقل ، والمجموعة تفقد فكرة جيدة.',
              de: 'Sie beteiligen sich weniger, und die Gruppe verliert eine gute Idee.',
            },
          },
          step3: {
            text: {
              fr: "Le projet fonctionne, mais plus faible qu'il ne pourrait l'être.",
              ar: 'يعمل المشروع ، لكن أضعف مما يمكن أن يكون.',
              de: 'Das Projekt funktioniert, aber schwächer als es sein könnte.',
            },
          },
          tryAgainPrompt: {
            fr: "Comment peux-tu avancer sans perdre l'effort de quelqu'un ?",
            ar: 'كيف يمكنك المضي قدما دون فقدان جهد شخص ما ؟',
            de: 'Wie kannst du vorankommen, ohne die Bemühung von jemandem zu verlieren ?',
          },
        },
      },
      {
        action: {
          fr: "Évite le problème et attends qu'ils arrêtent de se disputer",
          ar: 'تجنب المشكلة وانتظر حتى يتوقفوا عن الجدال',
          de: 'Vermeide das Problem und warte, bis sie aufhören zu argumentieren',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Le temps passe et la liste des tâches n'est pas faite.",
              ar: 'يمر الوقت ولا تكتمل قائمة المهام.',
              de: 'Die Zeit vergeht und die Aufgabenliste wird nicht erledigt.',
            },
          },
          step2: {
            text: {
              fr: "Le désaccord grandit car rien ne change.",
              ar: 'يزداد الخلاف لأن شيئا لا يتغير.',
              de: 'Der Streit wächst, weil sich nichts ändert.',
            },
          },
          step3: {
            text: {
              fr: "Tu te sens pressé la nuit avant la présentation.",
              ar: 'تشعر بالعجلة في الليلة السابقة للعرض.',
              de: 'Du fühlst dich in der Nacht vor der Präsentation gehetzt.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quelle est une petite action qui réduit le conflit et fait avancer le travail ?',
            ar: 'ما هو الإجراء الصغير الذي يقلل من النزاع ويحرك العمل للأمام ؟',
            de: 'Was ist eine kleine Aktion, die den Konflikt reduziert und die Arbeit vorantreibt ?',
          },
        },
      },
      {
        action: {
          fr: 'Fais tout le projet seul pour que ce soit bien fait',
          ar: 'افعل المشروع بأكمله بمفردك حتى يتم بشكل صحيح',
          de: 'Mach das ganze Projekt allein, damit es richtig gemacht wird',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Tu travailles dur, mais c'est trop pour une seule personne.",
              ar: 'أنت تعمل بجد ، لكنها حمل ثقيل لشخص واحد.',
              de: 'Du arbeitest hart, aber es ist zu viel für eine Person.',
            },
          },
          step2: {
            text: {
              fr: 'Les coéquipiers se déconnectent car ils ne sont pas impliqués.',
              ar: 'ينقطع الزملاء لأنهم غير مشاركين.',
              de: 'Teamkameraden ziehen sich zurück, weil sie nicht eingebunden sind.',
            },
          },
          step3: {
            text: {
              fr: "La présentation semble désordonnée car le groupe n'est pas aligné.",
              ar: 'العرض يبدو فوضويا لأن المجموعة لا تتماشى.',
              de: 'Die Präsentation wirkt durcheinander, weil die Gruppe nicht zusammenhängend ist.',
            },
          },
          tryAgainPrompt: {
            fr: "Comment peux-tu utiliser l'équipe au lieu de tout porter seul ?",
            ar: 'كيف يمكنك استخدام الفريق بدلاً من حمل كل شيء بمفردك ؟',
            de: 'Wie kannst du das Team nutzen, anstatt alles allein zu tragen ?',
          },
        },
      },
    ],
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Quel compromis ton choix a-t-il créé ?',
            ar: 'ما هو المقابل الذي خلقه اختيارك ؟',
            de: 'Welchen Kompromiss hat deine Wahl geschaffen ?',
          },
        },
        {
          text: {
            fr: 'Que feras-tu différemment à la prochaine tentative ?',
            ar: 'ماذا ستفعل بشكل مختلف في المحاولة القادمة ؟',
            de: 'Was wirst du beim nächsten Versuch anders machen ?',
          },
        },
      ],
    },
  },
  'ld-11-13-hypothesis-001': {
    scenario: {
      text: {
        fr: 'Ta plante de classe pousse plus lentement que celle des autres. Tu penses que cela pourrait être l\'eau ou la lumière.',
        ar: 'نبات فصلك ينمو بشكل أبطأ من نبات الآخرين. تعتقد أنه قد يكون بسبب الماء أو الضوء.',
        de: 'Deine Klassenpflanze wächst langsamer als alle anderen. Du denkst, es könnte am Wasser oder am Licht liegen.',
      },
    },
    challenge: {
      fr: 'Comment déterminer quel facteur cause la croissance lente ?',
      ar: 'كيف تتوصل إلى معرفة أي عامل يسبب النمو البطيء؟',
      de: 'Wie findest du heraus, welcher Faktor das langsame Wachstum verursacht?',
    },
    choices: [
      {
        action: {
          fr: 'Change uniquement la quantité d\'eau pendant une semaine, garde tout le reste pareil',
          ar: 'غيّر كمية الماء فقط لمدة أسبوع، احتفظ بكل شيء آخر كما هو',
          de: 'Ändere nur die Wassermenge für eine Woche, halte alles andere gleich',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu testes une variable à la fois — l\'eau cette semaine.',
              ar: 'أنت تختبر متغيراً واحداً في كل مرة — الماء هذا الأسبوع.',
              de: 'Du testest jeweils eine Variable — diesen Monat Wasser.',
            },
          },
          step2: {
            text: {
              fr: 'La plante répond — tu observes un changement dans le taux de croissance.',
              ar: 'تستجيب النبتة — ترى تغييراً في معدل النمو.',
              de: 'Die Pflanze reagiert — du siehst eine Änderung der Wachstumsgeschwindigkeit.',
            },
          },
          step3: {
            text: {
              fr: 'Maintenant tu as des preuves sur l\'eau. Ensuite, tu peux tester la lumière séparément.',
              ar: 'الآن لديك أدلة حول الماء. بعد ذلك يمكنك اختبار الضوء بشكل منفصل.',
              de: 'Jetzt hast du Belege zum Wasser. Nächstes Mal kannst du das Licht separat testen.',
            },
          },
        },
      },
      {
        action: {
          fr: 'Change à la fois la quantité d\'eau et la position près de la fenêtre en même temps',
          ar: 'غيّر كلاً من كمية الماء والموضع بجانب النافذة في نفس الوقت',
          de: 'Ändere gleichzeitig die Wassermenge und die Position am Fenster',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu changes deux choses à la fois.',
              ar: 'أنت تغير شيئين في نفس الوقت.',
              de: 'Du änderst zwei Dinge auf einmal.',
            },
          },
          step2: {
            text: {
              fr: 'La plante s\'améliore, mais tu ne peux pas dire quel changement a aidé.',
              ar: 'تتحسن النبتة، لكن لا يمكنك معرفة أي تغيير ساعد.',
              de: 'Die Pflanze wird besser, aber du kannst nicht sagen, welche Änderung geholfen hat.',
            },
          },
          step3: {
            text: {
              fr: 'Tu ne sais toujours pas la véritable cause.',
              ar: 'لا تزال لا تعرف السبب الفعلي.',
              de: 'Du weißt immer noch nicht, was die echte Ursache ist.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment peux-tu isoler la variable que tu testes ?',
            ar: 'كيف يمكنك عزل المتغير الذي تختبره؟',
            de: 'Wie kannst du die Variable isolieren, die du testest?',
          },
        },
      },
      {
        action: {
          fr: "Demande à l'enseignant quel facteur cause probablement le problème",
          ar: 'اسأل المعلم أي عامل يسبب المشكلة على الأرجح',
          de: 'Frag den Lehrer, welcher Faktor das Problem wahrscheinlich verursacht',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "L'enseignant donne un avis, mais aucune expérience n'a été faite.",
              ar: 'يعطيك المعلم رأياً، لكن لم يتم إجراء أي تجربة.',
              de: 'Der Lehrer gibt eine Meinung ab, aber es wurde kein Experiment durchgeführt.',
            },
          },
          step2: {
            text: {
              fr: "Tu suis le conseil mais il pourrait ne pas s'appliquer à ta plante spécifique.",
              ar: 'تتبع النصيحة لكنها قد لا تنطبق على نبتتك المحددة.',
              de: 'Du befolgst den Rat, aber er könnte nicht auf deine spezifische Pflanze zutreffen.',
            },
          },
          step3: {
            text: {
              fr: 'Tu ne développes pas la compétence de tester tes propres hypothèses.',
              ar: 'أنت لا تطور مهارة اختبار فرضياتك الخاصة.',
              de: 'Du entwickelst nicht die Fähigkeit, deine eigenen Hypothesen zu testen.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment peux-tu concevoir un test pour vérifier par toi-même ?',
            ar: 'كيف يمكنك تصميم اختبار للتحقق من قبل نفسك؟',
            de: 'Wie kannst du einen Test selbst entwerfen?',
          },
        },
      },
      {
        action: {
          fr: 'Abandonne et prends une nouvelle plante',
          ar: 'استسلم واحصل على نبتة جديدة',
          de: 'Gib auf und nimm eine neue Pflanze',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Une nouvelle plante recommence, mais le mystère reste non résolu.',
              ar: 'تبدأ نبتة جديدة من جديد، لكن اللغز يبقى دون حل.',
              de: 'Eine neue Pflanze fängt frisch an, aber das Rätsel bleibt ungelöst.',
            },
          },
          step2: {
            text: {
              fr: 'Le même problème pourrait arriver à la nouvelle plante.',
              ar: 'قد تحدث نفس المشكلة للنبتة الجديدة.',
              de: 'Das gleiche Problem könnte der neuen Pflanze passieren.',
            },
          },
          step3: {
            text: {
              fr: "Tu as manqué l'occasion d'apprendre quelque chose de réel sur la cause et l'effet.",
              ar: 'فقدت فرصة تعلم شيء حقيقي عن السبب والنتيجة.',
              de: 'Du verpasst eine Chance, etwas Echtes über Ursache und Wirkung zu lernen.',
            },
          },
          tryAgainPrompt: {
            fr: "Quel est le test le plus simple que tu pourrais essayer avant d'abandonner ?",
            ar: 'ما أبسط اختبار أول يمكنك تجربته قبل الاستسلام؟',
            de: 'Welcher ist der einfachste erste Test, den du vor dem Aufgeben probieren kannst?',
          },
        },
      },
    ],
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Qu\'est-ce qui changerait si ton hypothèse était incorrecte ?',
            ar: 'ماذا سيتغير لو كانت فرضيتك خاطئة؟',
            de: 'Was würde sich ändern, wenn deine Hypothese falsch wäre?',
          },
        },
        {
          text: {
            fr: 'Comment configurerais-tu l\'expérience différemment ?',
            ar: 'كيف ستضع تصميم التجربة بشكل مختلف؟',
            de: 'Wie würdest du das Experiment anders aufbauen?',
          },
        },
      ],
    },
  },
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
