import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const thinkFeelConsequenceQuestionsDE: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  'consequence-easy-3': {
    scenario: {
      setup: 'Sam steigt in den Schulbus und sieht ein neues Kind, das allein auf einem Sitz sitzt. Das neue Kind wirkt nervös und hält seinen Rucksack ganz fest.',
      character: 'Sam',
      emotion: 'calm',
      otherCharacters: ['Neues Kind'],
    },
    challenge: 'Was macht Sam?',
    choices: [
      {
        id: 'a',
        action: 'Geht vorbei und tut so, als hätte er es nicht gesehen',
        consequence: {
          immediate: 'Das neue Kind schaut auf seine Füße. Es sitzt die ganze Busfahrt allein da und fühlt sich unsichtbar.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Das neue Kind könnte das Gefühl bekommen, nicht dazuzugehören',
        },
        thinkingPattern: 'Vermeidung',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'Sagt: Hi! Ich bin Sam. Willst du dich zu mir setzen?',
        consequence: {
          immediate: 'Das Gesicht des neuen Kindes hellt sich auf. Ich bin Alex!, sagt es. Dann sprechen sie über ihre Lieblingsspiele.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Sam und Alex könnten gute Freunde werden',
        },
        thinkingPattern: 'Freundliche Initiative + Empathie',
        helpfulness: 5,
        emoji: '👋',
      },
      {
        id: 'c',
        action: 'Flüstert einem anderen Freund etwas zu und zeigt auf das neue Kind',
        consequence: {
          immediate: 'Das neue Kind bemerkt es und wirkt noch nervöser. Andere Kinder fangen an zu starren.',
          characterReaction: 'worried',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Ausgrenzendes Verhalten',
        helpfulness: 1,
        emoji: '🤫',
      },
      {
        id: 'd',
        action: 'Winkt kurz, setzt sich aber woanders hin',
        consequence: {
          immediate: 'Das neue Kind winkt schüchtern zurück. Es sitzt noch immer allein, fühlt sich aber ein wenig besser.',
          characterReaction: 'calm',
          situationChange: 'stays-same',
          longTermHint: 'Eine kleine Geste kann viel bedeuten',
        },
        thinkingPattern: 'Vorsichtige Anerkennung',
        helpfulness: 3,
        emoji: '👋',
      },
    ],
    reflection: {
      prompt: 'Wie hat Sams Entscheidung verändert, wie sich das neue Kind gefühlt hat?',
      insightToReveal: 'Kleine freundliche Gesten können für jemanden, der sich allein fühlt, einen großen Unterschied machen',
    },
  },
  'consequence-easy-7': {
    scenario: {
      setup: 'Mama bittet dich, beim Aufräumen deines Zimmers zu helfen. Deine Spielsachen liegen überall herum und dein Bett ist unordentlich. Du warst gerade am Spielen.',
      character: 'Du',
      emotion: 'calm',
    },
    challenge: 'Was machst du?',
    choices: [
      {
        id: 'a',
        action: 'Versteckst dich unter dem Bett und tust so, als würdest du nichts hören',
        consequence: {
          immediate: 'Mama findet dich und wirkt enttäuscht. Ich brauchte wirklich deine Hilfe, sagt sie traurig.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Das Zimmer muss immer noch aufgeräumt werden, und jetzt ist Mama enttäuscht',
        },
        thinkingPattern: 'Vermeidung',
        helpfulness: 1,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'Sagst: Okay, Mama! und beginnst, die Spielsachen aufzuheben',
        consequence: {
          immediate: 'Mama lächelt und hilft auch mit. Zusammen seid ihr schnell fertig! Danke, dass du so gut hilfst!, sagt sie.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Zusammen helfen macht die Arbeit leichter und alle glücklicher',
        },
        thinkingPattern: 'Kooperativ + verantwortungsbewusst',
        helpfulness: 5,
        emoji: '👍',
      },
      {
        id: 'c',
        action: 'Sagst: Nicht jetzt, ich spiele!',
        consequence: {
          immediate: 'Mama seufzt. Das Zimmer muss vor dem Abendessen aufgeräumt sein. Du bist frustriert, und sie auch.',
          characterReaction: 'frustrated',
          situationChange: 'stays-same',
        },
        thinkingPattern: 'Sofortige Bedürfnisbefriedigung',
        helpfulness: 2,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'Fragst: Kann ich dieses Spiel erst zu Ende machen und dann aufräumen?',
        consequence: {
          immediate: 'Mama überlegt kurz. Okay, noch 5 Minuten, dann ist Aufräumzeit. Ihr fühlt euch beide gut mit dem Plan.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Respektvoll zu verhandeln kann funktionieren!',
        },
        thinkingPattern: 'Verhandlung + Kompromiss',
        helpfulness: 4,
        emoji: '🤝',
      },
    ],
    reflection: {
      prompt: 'Warum haben manche Entscheidungen besser funktioniert als andere?',
      insightToReveal: 'Wenn wir anderen helfen, sind am Ende alle glücklicher – auch wir selbst',
    },
  },
  'consequence-easy-9': {
    scenario: {
      setup: 'Zur Mittagszeit bemerkst du, dass deine Freundin Mia traurig aussieht. Sie hat ihre Brotdose zu Hause vergessen und nichts zu essen dabei.',
      character: 'Du',
      emotion: 'calm',
      otherCharacters: ['Mia'],
    },
    challenge: 'Was machst du?',
    choices: [
      {
        id: 'a',
        action: 'Teilst die Hälfte deines Sandwichs mit Mia',
        consequence: {
          immediate: 'Vielen Dank!, lächelt Mia. Ihr esst zusammen zu Mittag und habt ein schönes Gespräch.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Das Teilen hat die Mittagspause für euch beide besser gemacht',
        },
        thinkingPattern: 'Großzügigkeit + Empathie',
        helpfulness: 5,
        emoji: '🥪',
      },
      {
        id: 'b',
        action: 'Isst dein Mittagessen und sagst nichts',
        consequence: {
          immediate: 'Mia schaut anderen beim Essen zu. Ihr Magen knurrt. Sie wirkt die ganze Mittagspause traurig.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Selbstfokus',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'c',
        action: 'Sagst der Lehrkraft, dass Mia kein Mittagessen hat',
        consequence: {
          immediate: 'Die Lehrkraft hilft Mia, Essen aus der Cafeteria zu bekommen. Mia ist etwas verlegen, aber dankbar.',
          characterReaction: 'relieved',
          situationChange: 'improves',
          longTermHint: 'Manchmal ist Hilfe von Erwachsenen die beste Lösung',
        },
        thinkingPattern: 'Hilfe suchen + Problemlösen',
        helpfulness: 4,
        emoji: '👨‍🏫',
      },
      {
        id: 'd',
        action: 'Lachst und sagst: Das ist aber schade!',
        consequence: {
          immediate: 'Mias Augen füllen sich mit Tränen. Andere Kinder schauen dich missbilligend an.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Über die Probleme anderer zu lachen, verletzt Freundschaften',
        },
        thinkingPattern: 'Unsensible Reaktion',
        helpfulness: 1,
        emoji: '😂',
      },
    ],
    reflection: {
      prompt: 'Wie würdest du dich fühlen, wenn du dein Mittagessen vergessen hättest?',
      insightToReveal: 'Wenn wir uns vorstellen, wie andere sich fühlen, können wir freundlicher handeln',
    },
  },
  'consequence-emotion-2': {
    scenario: {
      setup: 'Du hast 30 Minuten lang an einem LEGO-Turm gebaut. Gerade als du das letzte Teil aufsetzt, fällt alles auseinander und kracht auf den Boden.',
      character: 'Du',
      emotion: 'frustrated',
    },
    challenge: 'Dein Gesicht fühlt sich heiß an und deine Hände zittern. Was tust du?',
    choices: [
      {
        id: 'a',
        action: 'Atmest dreimal tief durch und sagst dann: Das war frustrierend, aber ich kann es nochmal versuchen',
        consequence: {
          immediate: 'Dein Körper beruhigt sich. Du bemerkst, dass einige Teile noch verbunden sind. Eigentlich habe ich gelernt, was ich nicht tun sollte, denkst du.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Große Gefühle vergehen schneller, wenn wir sie benennen',
        },
        thinkingPattern: 'Emotionsregulation + Wachstumsdenken',
        helpfulness: 5,
        emoji: '🧘',
      },
      {
        id: 'b',
        action: 'Wirfst die LEGO-Steine durchs Zimmer',
        consequence: {
          immediate: 'Die Steine fliegen überall hin. Einige rutschen unter Möbel. Jetzt wird es ewig dauern, sie wiederzufinden.',
          characterReaction: 'frustrated',
          situationChange: 'worsens',
          longTermHint: 'Aus Wut zu handeln erzeugt oft noch mehr Probleme',
        },
        thinkingPattern: 'Reaktive Wut',
        helpfulness: 1,
        emoji: '😤',
      },
      {
        id: 'c',
        action: 'Gehst kurz weg und machst etwas anderes',
        consequence: {
          immediate: 'Du spielst 10 Minuten draußen. Als du zurückkommst, fühlst du dich ruhiger und bereit für einen neuen Versuch.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Pausen helfen uns, neu zu starten',
        },
        thinkingPattern: 'Strategische Pause',
        helpfulness: 4,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'Gibst auf und sagst: Ich bin schlecht im Bauen',
        consequence: {
          immediate: 'Du fühlst dich traurig. Die LEGO-Steine bleiben auf dem Boden liegen. Vielleicht möchtest du eine Weile nicht mehr bauen.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Statische Denkweise + Katastrophisieren',
        helpfulness: 2,
        emoji: '😢',
      },
    ],
    reflection: {
      prompt: 'Was hilft dir, wenn du dich sehr frustriert fühlst?',
      insightToReveal: 'Frustration ist normal! Entscheidend ist, wie wir damit umgehen',
    },
  },
};


