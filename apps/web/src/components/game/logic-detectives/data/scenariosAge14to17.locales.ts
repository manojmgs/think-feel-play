import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicScenariosAge14to17LocaleOverrides = {
  'ld-12-15-01-contradiction': {
    scenario: {
      text: {
        fr: 'Deux témoins décrivent le même événement, mais les chronologies ne correspondent pas.',
        ar: 'شاهدان يصفان نفس الحدث، لكن الجداول الزمنية لا تتطابق.',
        de: 'Zwei Zeugen beschreiben dasselbe Ereignis, aber die Zeitleisten stimmen nicht überein.',
      },
    },
    challenge: {
      fr: 'Que devrais-tu faire en premier ?',
      ar: 'ماذا يجب أن تفعل أولاً؟',
      de: 'Was solltest du zuerst tun?',
    },
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Quelle hypothèse as-tu émise qui pourrait être fausse ?',
            ar: 'ما الافتراض الذي أطلقته والذي قد يكون خاطئاً؟',
            de: 'Welche Annahme hast du getroffen, die falsch sein könnte?',
          },
        },
        {
          text: {
            fr: 'Quelles preuves chercheras-tu ensuite ?',
            ar: 'ما الأدلة التي ستبحث عنها بعد ذلك؟',
            de: 'Welche Beweise wirst du als Nächstes suchen?',
          },
        },
      ],
    },
    postSolutionAnalysis: {
      summary: {
        fr: 'Tu as traité les contradictions comme des données et cherché une explication testable.',
        ar: 'لقد تعاملت مع التناقضات كبيانات وبحثت عن شرح قابل للاختبار.',
        de: 'Du hast Widersprüche als Daten behandelt und nach einer überprüfbaren Erklärung gesucht.',
      },
      deepDive: {
        empathy: {
          explanation: {
            fr: 'Tu as envisagé pourquoi quelqu\'un pourrait se souvenir des détails différemment.',
            ar: 'اعتبرت لماذا قد يتذكر شخص ما التفاصيل بشكل مختلف.',
            de: 'Du hast überlegt, warum jemand Details anders in Erinnerung behalten könnte.',
          },
        },
        longTermThinking: {
          explanation: {
            fr: 'Tu t\'es concentré sur les preuves qui pourraient encore être vérifiées plus tard.',
            ar: 'ركزت على الأدلة التي يمكن التحقق منها لاحقاً.',
            de: 'Du hast dich auf die Beweise konzentriert, die später noch überprüft werden könnten.',
          },
        },
        fairness: {
          explanation: {
            fr: 'Tu as évité de blâmer et validé avec des faits à la place.',
            ar: 'تجنبت اللوم والتحقق من خلال الحقائق بدلاً من ذلك.',
            de: 'Du hast es vermieden zu verurteilen und hast stattdessen mit Fakten überprüft.',
          },
        },
      },
    },
    choices: [
      {
        action: {
          fr: 'Écris les deux chronologies et marque la contradiction clairement',
          ar: 'اكتب الخطين الزمنيين وحدد التناقض بوضوح',
          de: 'Schreib beide Zeitleisten auf und markiere den Widerspruch deutlich',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu capturas les deux versions sans prendre parti.',
              ar: 'قمت بالتقاط كلا الإصدارين دون الانحياز لأي منهما.',
              de: 'Du erfasst beide Versionen, ohne Partei zu ergreifen.',
            },
          },
          step2: {
            text: {
              fr: 'La contradiction devient évidente et spécifique.',
              ar: 'يصبح التناقض واضحاً ومحدداً.',
              de: 'Der Widerspruch wird offensichtlich und spezifisch.',
            },
          },
          step3: {
            text: {
              fr: 'Tu peux maintenant poser des questions de suivi ciblées.',
              ar: 'يمكنك الآن طرح أسئلة المتابعة الموجهة.',
              de: 'Du kannst jetzt gezielte Anschlussfragen stellen.',
            },
          },
        },
      },
      {
        action: {
          fr: 'Choisis le témoin qui semble plus confiant',
          ar: 'اختر الشاهد الذي يبدو أكثر ثقة',
          de: 'Wähle den Zeugen, der selbstbewusster wirkt',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'La confiance semble convaincante, donc tu t\'engages tôt.',
              ar: 'تبدو الثقة مقنعة، لذا تلتزم بسرعة.',
              de: 'Zuversicht wirkt überzeugend, also legst du dich früh fest.',
            },
          },
          step2: {
            text: {
              fr: 'Les preuves ultérieures contredisent et ta théorie s\'effondre.',
              ar: 'تتعارض الأدلة اللاحقة وينهار نظريتك.',
              de: 'Spätere Beweise widersprechen und deine Theorie bricht zusammen.',
            },
          },
          step3: {
            text: {
              fr: 'Tu dois recommencer avec moins de temps et plus de biais.',
              ar: 'يجب أن تبدأ من جديد بوقت أقل وانحياز أكثر.',
              de: 'Du musst mit weniger Zeit und mehr Voreingenommenheit von vorne anfangen.',
            },
          },
          tryAgainPrompt: {
            fr: "Comment peux-tu maintenir l'incertitude sans te paralyser ?",
            ar: 'كيف يمكنك الحفاظ على عدم اليقين دون الجمود؟',
            de: 'Wie kannst du Unsicherheit bewahren, ohne zu erstarren?',
          },
        },
      },
      {
        action: {
          fr: 'Discute avec les deux témoins jusqu\'à ce que l\'un change son histoire',
          ar: 'جادل مع كلا الشاهدين حتى يغير أحدهما قصته',
          de: 'Streite mit beiden Zeugen, bis einer seine Geschichte ändert',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'La conversation devient défensive.',
              ar: 'تصبح المحادثة دفاعية.',
              de: 'Das Gespräch wird defensiv.',
            },
          },
          step2: {
            text: {
              fr: 'Tu obtiens moins de détails fiables, pas plus.',
              ar: 'تحصل على تفاصيل أقل موثوقية وليس أكثر.',
              de: 'Du erhältst weniger zuverlässige Details, nicht mehr.',
            },
          },
          step3: {
            text: {
              fr: 'La contradiction persiste, mais la confiance diminue.',
              ar: 'يبقى التناقض، لكن الثقة تنخفض.',
              de: 'Der Widerspruch bleibt, aber das Vertrauen sinkt.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quel est un moyen plus calme de collecter des données avant de juger ?',
            ar: 'ما هي الطريقة الأكثر هدوءاً لجمع البيانات قبل الحكم؟',
            de: 'Was ist eine ruhigere Weise, Daten zu sammeln, bevor du bewertest?',
          },
        },
      },
      {
        action: {
          fr: 'Ignore la contradiction et passe à l\'étape suivante',
          ar: 'تجاهل التناقض وانتقل إلى الأمام',
          de: 'Ignoriere den Widerspruch und geh weiter',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Tu continues, mais l\'incohérence reste cachée.',
              ar: 'تستمر للأمام، لكن عدم التطابق يبقى مخفياً.',
              de: 'Du machst weiter, aber die Unstimmigkeit bleibt verborgen.',
            },
          },
          step2: {
            text: {
              fr: 'Une étape ultérieure échoue parce que la chronologie compte.',
              ar: 'تفشل خطوة لاحقة لأن الجدول الزمني يهم.',
              de: 'Ein späterer Schritt schlägt fehl, weil die Zeitleiste wichtig ist.',
            },
          },
          step3: {
            text: {
              fr: 'Tu perds du temps parce que tu n\'as pas résolu le problème central.',
              ar: 'تضيع الوقت لأنك لم تحل المشكلة الأساسية.',
              de: 'Du verschwendest Zeit, weil du das Kernproblem nicht gelöst hast.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quelle incohérence unique est la plus importante à vérifier en premier ?',
            ar: 'أي عدم تطابق واحد هو الأهم للتحقق منه أولاً؟',
            de: 'Welche einzelne Unstimmigkeit ist am wichtigsten, um sie zuerst zu überprüfen?',
          },
        },
      },
    ],
  },
  'ld-12-15-02-tradeoff-policy': {
    scenario: {
      text: {
        fr: "Votre école veut réduire les distractions liées au téléphone, mais les étudiants ont besoin d'un accès pour les urgences.",
        ar: 'تريد مدرستك تقليل الانشغالات الناتجة عن الهاتف، لكن الطلاب يحتاجون إلى الوصول إليه في حالات الطوارئ.',
        de: 'Ihre Schule möchte Telefonablenkungen reduzieren, aber Schüler benötigen Zugang für Notfälle.',
      },
    },
    challenge: {
      fr: 'Que devriez-vous faire en premier ?',
      ar: 'ماذا يجب أن تفعل أولاً؟',
      de: 'Was sollten Sie zuerst tun?',
    },
    reflectionGate: {
      questions: [
        {
          text: {
            fr: 'Quel compromis avez-vous priorisé et pourquoi ?',
            ar: 'أي مقايضة أولويت لديك، ولماذا؟',
            de: 'Welchen Kompromiss haben Sie priorisiert und warum?',
          },
        },
        {
          text: {
            fr: 'Quelle contrainte avez-vous ignorée et que vous devriez inclure ?',
            ar: 'ما القيد الذي تجاهلته والذي يجب أن تضمنه؟',
            de: 'Welche Einschränkung haben Sie übersehen, die Sie einbeziehen sollten?',
          },
        },
      ],
    },
    postSolutionAnalysis: {
      summary: {
        fr: 'Vous avez explicité les compromis et conçu une règle qui peut être testée et ajustée.',
        ar: 'لقد جعلت المقايضات واضحة وصممت قاعدة يمكن اختبارها وتعديلها.',
        de: 'Sie haben die Kompromisse explizit gemacht und eine Regel entworfen, die getestet und angepasst werden kann.',
      },
      deepDive: {
        empathy: {
          explanation: {
            fr: 'Vous avez considéré à la fois les besoins des étudiants et la concentration des enseignants.',
            ar: 'لقد أخذت بعين الاعتبار احتياجات الطلاب وتركيز المعلمين.',
            de: 'Sie haben sowohl die Bedürfnisse der Schüler als auch den Fokus der Lehrer berücksichtigt.',
          },
        },
        longTermThinking: {
          explanation: {
            fr: 'Vous avez conçu quelque chose de durable, pas seulement strict.',
            ar: 'لقد صممت شيئاً مستداماً، وليس فقط صارماً.',
            de: 'Sie haben etwas Nachhaltiges entworfen, nicht nur streng.',
          },
        },
        fairness: {
          explanation: {
            fr: "Vous avez visé une règle qui s'applique de manière cohérente avec des exceptions.",
            ar: 'كنت تهدف إلى قاعدة تنطبق بشكل متسق مع الاستثناءات.',
            de: 'Sie strebten eine Regel an, die mit Ausnahmen konsistent angewendet wird.',
          },
        },
      },
    },
    choices: [
      {
        action: {
          fr: "Énumérez les objectifs et contraintes, puis proposez une politique d'essai avec une date d'examen",
          ar: 'اسرد الأهداف والقيود، ثم اقترح سياسة تجريبية بتاريخ مراجعة',
          de: 'Führen Sie die Ziele und Einschränkungen auf und schlagen Sie dann eine Testrichtlinie mit einem Überprüfungsdatum vor',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Vous nommez les vrais objectifs (concentration + sécurité) et les contraintes.',
              ar: 'تسمي الأهداف الحقيقية (التركيز + الأمان) والقيود.',
              de: 'Sie benennen die echten Ziele (Fokus + Sicherheit) und die Einschränkungen.',
            },
          },
          step2: {
            text: {
              fr: 'Vous proposez un essai avec des exceptions claires et une date de vérification.',
              ar: 'تقترح تجربة مع استثناءات واضحة وتاريخ تحقق.',
              de: 'Sie schlagen einen Test mit klaren Ausnahmen und einem Überprüfungsdatum vor.',
            },
          },
          step3: {
            text: {
              fr: 'La politique peut s\'améliorer au fil du temps en fonction de données réelles.',
              ar: 'يمكن للسياسة أن تتحسن بمرور الوقت بناءً على بيانات حقيقية.',
              de: 'Die Richtlinie kann sich im Laufe der Zeit basierend auf echten Daten verbessern.',
            },
          },
        },
      },
      {
        action: {
          fr: "Interdire complètement les téléphones sans exceptions",
          ar: 'حظر الهواتف بالكامل بدون استثناءات',
          de: 'Handys vollständig ohne Ausnahmen verbieten',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Les distractions diminuent, mais les urgences deviennent plus difficiles.',
              ar: 'تنخفض الانشغالات، لكن حالات الطوارئ تصبح أصعب.',
              de: 'Ablenkungen sinken, aber Notfälle werden schwieriger.',
            },
          },
          step2: {
            text: {
              fr: 'Les étudiants essaient de cacher les téléphones, créant plus de conflits.',
              ar: 'يحاول الطلاب إخفاء الهواتف، مما يخلق المزيد من الصراعات.',
              de: 'Schüler versuchen, Handys zu verstecken, was mehr Konflikte verursacht.',
            },
          },
          step3: {
            text: {
              fr: 'La règle devient inapplicable et la confiance diminue.',
              ar: 'تصبح القاعدة غير قابلة للتنفيذ وتنخفض الثقة.',
              de: 'Die Regel wird nicht durchsetzbar und das Vertrauen sinkt.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment pouvez-vous protéger la sécurité tout en réduisant les distractions ?',
            ar: 'كيف يمكنك حماية الأمان مع تقليل الانشغالات؟',
            de: 'Wie können Sie die Sicherheit schützen und gleichzeitig Ablenkungen reduzieren?',
          },
        },
      },
      {
        action: {
          fr: "Ne rien faire parce que c'est trop compliqué",
          ar: 'لا تفعل شيئاً لأنه معقد جداً',
          de: 'Machen Sie nichts, weil es zu kompliziert ist',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Les mêmes problèmes se produisent quotidiennement.',
              ar: 'تحدث نفس المشاكل يومياً.',
              de: 'Die gleichen Probleme treten täglich auf.',
            },
          },
          step2: {
            text: {
              fr: 'Les enseignants et les étudiants deviennent plus frustrés.',
              ar: 'يصبح المعلمون والطلاب أكثر إحباطاً.',
              de: 'Lehrer und Schüler werden frustrierter.',
            },
          },
          step3: {
            text: {
              fr: "Vous perdez la chance de tester et d'améliorer une solution.",
              ar: 'تفقد فرصة اختبار وتحسين الحل.',
              de: 'Sie verlieren die Gelegenheit, eine Lösung zu testen und zu verbessern.',
            },
          },
          tryAgainPrompt: {
            fr: 'Quelle est une petite politique que vous pouvez tester pendant une semaine ?',
            ar: 'ما هي سياسة صغيرة يمكنك اختبارها لمدة أسبوع؟',
            de: 'Was ist eine kleine Richtlinie, die Sie eine Woche lang testen können?',
          },
        },
      },
      {
        action: {
          fr: "Laisser chaque enseignant décider d'une règle différente",
          ar: 'اسمح لكل معلم بتقرير قاعدة مختلفة',
          de: 'Lassen Sie jeden Lehrer eine andere Regel entscheiden',
        },
        attemptResult: {
          step1: {
            text: {
              fr: 'Les règles changent de classe en classe.',
              ar: 'تتغير القواعد من فصل إلى آخر.',
              de: 'Regeln ändern sich von Klasse zu Klasse.',
            },
          },
          step2: {
            text: {
              fr: 'Les étudiants ne peuvent pas prédire ce qui est autorisé.',
              ar: 'لا يستطيع الطلاب التنبؤ بما هو مسموح.',
              de: 'Schüler können nicht vorhersagen, was erlaubt ist.',
            },
          },
          step3: {
            text: {
              fr: "La confusion augmente les arguments et réduit l'équité.",
              ar: 'تزيد الالتباس من الخلافات وتقلل من الإنصاف.',
              de: 'Verwirrung führt zu mehr Streitigkeiten und reduziert Fairness.',
            },
          },
          tryAgainPrompt: {
            fr: 'Comment pouvez-vous maintenir la cohérence tout en permettant les exceptions nécessaires ?',
            ar: 'كيف يمكنك الحفاظ على الاتساق مع السماح بالاستثناءات الضرورية؟',
            de: 'Wie können Sie Konsistenz beibehalten und dabei notwendige Ausnahmen zulassen?',
          },
        },
      },
    ],
  },
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
