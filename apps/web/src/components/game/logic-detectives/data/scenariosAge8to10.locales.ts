import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicScenariosAge8to10LocaleOverrides = {
  'ld-8-12-01-lost-notebook': {
    scenario: {
      text: {
        fr: "Tu ne trouves pas ton cahier de sciences. Le cours commence dans 5 minutes.",
        ar: 'لا تستطيع العثور على دفتر العلوم الخاص بك. يبدأ الفصل في 5 دقائق.',
        de: 'Du kannst dein Notizbuch für Naturwissenschaften nicht finden. Der Unterricht beginnt in 5 Minuten.',
      },
    },
    challenge: {
      fr: 'Que devrais-tu faire en premier ?',
      ar: 'ما الذي يجب أن تفعله أولاً؟',
      de: 'Was solltest du zunächst tun?',
    },
    choices: [
      {
        action: {
          fr: "Vérifie le dernier endroit où tu l'as utilisé (bureau → sac à dos)",
          ar: 'تحقق من آخر مكان استخدمت فيه (مكتب → حقيبة ظهر)',
          de: 'Überprüfe den letzten Ort, an dem du ihn benutzt hast (Schreibtisch → Rucksack)',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu reviens sur tes pas et regardes dans un seul endroit à la fois.',
              ar: 'تعود على خطواتك وتنظر في مكان واحد تلو الآخر.',
              de: 'Du wiederholst deine Schritte und schaust an einem Ort nach dem anderen.',
            },
          },
          step2: {
            text: {
              fr: 'Tu remarques que le cahier est caché derrière un dossier.',
              ar: 'تلاحظ أن الدفتر مختبئ خلف مجلد.',
              de: 'Du stellst fest, dass das Notizbuch hinter einem Ordner versteckt ist.',
            },
          },
          step3: {
            text: {
              fr: 'Tu entres en classe calme et prêt.',
              ar: 'تدخل الفصل بهدوء وجاهزية.',
              de: 'Du betrittst den Unterricht ruhig und bereit.',
            },
          },
        },
      },
      {
        action: {
          fr: 'Vide tout ton sac à dos rapidement',
          ar: 'أفرغ كل شيء من حقيبتك بسرعة',
          de: 'Entleere deinen Rucksack schnell',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Les papiers se renversent partout et les objets roulent loin.',
              ar: 'الأوراق تتناثر في كل مكان والأشياء تتدحرج بعيداً.',
              de: 'Papiere verteilen sich überall und Gegenstände rollen weg.',
            },
          },
          step2: {
            text: {
              fr: "Tu trouves certaines choses, mais c'est difficile de voir ce qui manque.",
              ar: 'تجد بعض الأشياء، لكن من الصعب أن ترى ما الذي يفتقد.',
              de: 'Du findest einige Dinge, aber es ist schwer zu sehen, was fehlt.',
            },
          },
          step3: {
            text: {
              fr: "Le temps s'écoule et tu te sens pressé.",
              ar: 'ينفد الوقت وتشعر بالعجلة.',
              de: 'Die Zeit läuft ab und du fühlst dich gehetzt.',
            },
          },
          tryAgainPrompt: {
            fr: "Quelle est une manière plus calme et étape par étape pour chercher?",
            ar: 'ما هي الطريقة الأكثر هدوءاً والخطوة تلو الخطوة للبحث؟',
            de: 'Was ist eine ruhigere, Schritt-für-Schritt-Methode zur Suche?',
          },
        },
      },
      {
        action: {
          fr: "Demande à un ami de chercher pendant que tu fais autre chose",
          ar: 'اطلب من صديق أن ينظر بينما تفعل شيئاً آخر',
          de: 'Bitte einen Freund zu suchen, während du etwas anderes tust',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Ton ami cherche, mais il ne connaît pas ta routine.",
              ar: 'صديقك ينظر، لكنه لا يعرف روتينك.',
              de: 'Dein Freund sucht, aber er kennt deine Routine nicht.',
            },
          },
          step2: {
            text: {
              fr: 'Tu perds la trace de ce qui a déjà été vérifié.',
              ar: 'تفقد تتبع ما تم التحقق منه بالفعل.',
              de: 'Du verlierst den Überblick darüber, was bereits überprüft wurde.',
            },
          },
          step3: {
            text: {
              fr: "Tu n'as toujours pas de réponse claire.",
              ar: 'أنت لا تزال لا تملك إجابة واضحة.',
              de: 'Du hast immer noch keine klare Antwort.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment peux-tu organiser la recherche pour que ce soit plus facile?',
            ar: 'كيف يمكنك تنظيم البحث ليكون أسهل؟',
            de: 'Wie kannst du die Suche organisieren, um sie einfacher zu machen?',
          },
        },
      },
      {
        action: {
          fr: "Suppose que c'est perdu et arrête de chercher",
          ar: 'خمن أنه ضاع وتوقف عن البحث',
          de: 'Vermutest, dass es verloren ist, und hörst auf zu suchen',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu arrêtes de chercher sans vérifier les endroits probables.',
              ar: 'تتوقف عن البحث دون التحقق من الأماكن المحتملة.',
              de: 'Du hörst auf zu suchen, ohne die wahrscheinlichen Orte zu überprüfen.',
            },
          },
          step2: {
            text: {
              fr: "En classe, tu ne peux pas suivre facilement.",
              ar: 'في الفصل، لا يمكنك المتابعة بسهولة.',
              de: 'Im Unterricht kannst du nicht leicht folgen.',
            },
          },
          step3: {
            text: {
              fr: 'Plus tard, tu la trouves dans ton sac après tout.',
              ar: 'لاحقاً، تجدها في حقيبتك بعد كل شيء.',
              de: 'Später findest du sie doch in deinem Rucksack.',
            },
          },
          tryAgainPrompt: {
            fr: "Quel est un contrôle rapide que tu peux faire avant d'abandonner?",
            ar: 'ما هو فحص واحد سريع يمكنك القيام به قبل الاستسلام؟',
            de: 'Was ist eine schnelle Überprüfung, die du machen kannst, bevor du aufgibst?',
          },
        },
      },
    ],
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Quel motif remarques-tu dans tes essais?',
            ar: 'ما هو النمط الذي تلاحظه في محاولاتك؟',
            de: 'Welches Muster bemerkst du in deinen Versuchen?',
          },
        },
        {
          text: {
            fr: 'Que feras-tu différemment à la prochaine tentative?',
            ar: 'ماذا ستفعل بشكل مختلف في المحاولة القادمة؟',
            de: 'Was wirst du beim nächsten Versuch anders machen?',
          },
        },
      ],
    },
  },
  'ld-8-12-02-bus-route': {
    scenario: {
      text: {
        fr: 'Tu dois arriver à la bibliothèque avant qu\'elle ferme. Il y a deux itinéraires.',
        ar: 'يجب أن تصل إلى المكتبة قبل أن تغلق. هناك طريقتان.',
        de: 'Du musst die Bibliothek erreichen, bevor sie schließt. Es gibt zwei Routen.',
      },
    },
    challenge: {
      fr: 'Que devrais-tu faire avant de choisir un itinéraire ?',
      ar: 'ماذا يجب أن تفعل قبل اختيار طريق؟',
      de: 'Was solltest du tun, bevor du eine Route wählst?',
    },
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Quelles informations as-tu utilisées (ou oubliées) avant de décider ?',
            ar: 'ما المعلومات التي استخدمتها (أو فاتتك) قبل القرار؟',
            de: 'Welche Informationen hast du verwendet (oder übersehen), bevor du dich entschieden hast?',
          },
        },
        {
          text: {
            fr: 'Quelle est une nouvelle vérification que tu feras la prochaine fois ?',
            ar: 'ما هي فحص واحد جديد ستفعله في المرة القادمة؟',
            de: 'Welche neue Überprüfung wirst du nächstes Mal durchführen?',
          },
        },
      ],
    },
    choices: [
      {
        action: {
          fr: "Vérifie l'heure de fermeture et combien de temps chaque itinéraire prend généralement",
          ar: 'تحقق من وقت الإغلاق والمدة التي تستغرقها كل طريق عادة',
          de: 'Überprüfe die Schließungszeit und wie lange jede Route normalerweise dauert',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Tu compares le temps de trajet avec l'heure de fermeture de la bibliothèque.",
              ar: 'تقارن وقت السفر مع وقت إغلاق المكتبة.',
              de: 'Du vergleichst die Reisezeit mit der Schließungszeit der Bibliothek.',
            },
          },
          step2: {
            text: {
              fr: "Tu choisis l'itinéraire qui correspond au temps restant.",
              ar: 'تختار الطريق التي تناسب الوقت المتبقي.',
              de: 'Du wählst die Route, die zur verbleibenden Zeit passt.',
            },
          },
          step3: {
            text: {
              fr: "Tu arrives avec suffisamment de temps pour emprunter ton livre.",
              ar: 'تصل في الوقت المناسب لاستعارة كتابك.',
              de: 'Du kommst rechtzeitig an, um dein Buch auszuleihen.',
            },
          },
        },
      },
      {
        action: {
          fr: "Choisis l'itinéraire avec plus d'arrêts parce qu'il a l'air \"plus sûr\"",
          ar: 'اختر الطريق بمزيد من المحطات لأنها تبدو "أكثر أماناً"',
          de: 'Wähle die Route mit mehr Haltestellen, weil sie "sicherer" aussieht',
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Le bus s'arrête plusieurs fois et le trajet ralentit.",
              ar: 'يتوقف الحافلة عدة مرات وتبطأ الرحلة.',
              de: 'Der Bus hält viele Male an und die Fahrt verlangsamt sich.',
            },
          },
          step2: {
            text: {
              fr: 'Tu te sens stressé à mesure que les minutes passent.',
              ar: 'تشعر بالتوتر مع مرور الدقائق.',
              de: 'Du fühlst dich gestresst, während die Minuten verstreichen.',
            },
          },
          step3: {
            text: {
              fr: 'Tu arrives après la fermeture et tu dois revenir demain.',
              ar: 'تصل بعد الإغلاق وعليك العودة غداً.',
              de: 'Du kommst nach der Schließung an und musst morgen zurückkehren.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quel est un fait que tu peux vérifier avant de décider ?',
            ar: 'ما هي حقيقة واحدة يمكنك التحقق منها قبل القرار؟',
            de: 'Welche Tatsache kannst du überprüfen, bevor du dich entscheidest?',
          },
        },
      },
      {
        action: {
          fr: 'Choisis au hasard et espère que ça fonctionnera',
          ar: 'اختر عشوائياً وتمنى أن ينجح',
          de: 'Wähle zufällig und hoffe, dass es funktioniert',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu choisis sans vérifier aucune information.',
              ar: 'تختار بدون التحقق من أي معلومات.',
              de: 'Du wählst, ohne Informationen zu überprüfen.',
            },
          },
          step2: {
            text: {
              fr: 'Parfois ça marche, parfois non.',
              ar: 'أحياناً ينجح، وأحياناً لا.',
              de: 'Manchmal funktioniert es, manchmal nicht.',
            },
          },
          step3: {
            text: {
              fr: "Tu n'apprends pas quelle route est meilleure pour la prochaine fois.",
              ar: 'لا تتعلم أي طريق أفضل للمرة القادمة.',
              de: 'Du lernst nicht, welche Route beim nächsten Mal besser ist.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment peux-tu transformer cela en une décision plus intelligente ?',
            ar: 'كيف يمكنك تحويل هذا إلى قرار أذكى؟',
            de: 'Wie kannst du dies in eine intelligentere Entscheidung umwandeln?',
          },
        },
      },
      {
        action: {
          fr: 'Fais ce que font les autres sans vérifier',
          ar: 'اتبع ما يفعله الآخرون بدون التحقق',
          de: 'Folge dem, was andere tun, ohne es zu überprüfen',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu suis la foule vers un bus que tu ne reconnais pas.',
              ar: 'تتابع الحشد إلى حافلة لا تتعرفها.',
              de: 'Du folgst der Menge zu einem Bus, den du nicht erkennst.',
            },
          },
          step2: {
            text: {
              fr: "À mi-chemin, tu réalises qu'il prend le long chemin.",
              ar: 'في منتصف الطريق، تدرك أنها تسير في الطريق الطويل.',
              de: 'Unterwegs stellst du fest, dass es den langen Weg nimmt.',
            },
          },
          step3: {
            text: {
              fr: "Tu te sens frustré parce que tu n'as pas vérifié en premier.",
              ar: 'تشعر بالإحباط لأنك لم تتحقق أولاً.',
              de: 'Du fühlst dich frustriert, weil du nicht zuerst überprüft hast.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quelle est une vérification rapide que tu peux faire avant de copier les autres ?',
            ar: 'ما هي فحص سريع يمكنك القيام به قبل نسخ الآخرين؟',
            de: 'Welche schnelle Überprüfung kannst du durchführen, bevor du andere kopierst?',
          },
        },
      },
    ],
  },
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
