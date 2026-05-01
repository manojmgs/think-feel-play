import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const thinkFeelConsequenceQuestionsFR: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  'consequence-easy-3': {
    scenario: {
      setup: "Sam monte dans le bus scolaire et voit un nouvel élève assis seul sur un siège. Le nouvel élève a l’air nerveux et serre très fort son sac à dos.",
      character: 'Sam',
      emotion: 'calm',
      otherCharacters: ['Nouvel élève'],
    },
    challenge: 'Que fait Sam ?',
    choices: [
      {
        id: 'a',
        action: 'Passe son chemin et fait semblant de ne rien voir',
        consequence: {
          immediate: "Le nouvel élève regarde ses pieds. Il reste seul pendant tout le trajet en bus, avec l’impression d’être invisible.",
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Le nouvel élève pourrait avoir l’impression de ne pas être le bienvenu',
        },
        thinkingPattern: 'Évitement',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'Dit « Bonjour ! Je m’appelle Sam. Tu veux t’asseoir avec moi ? »',
        consequence: {
          immediate: 'Le visage du nouvel élève s’illumine. « Je m’appelle Alex ! » dit-il. Ils commencent à parler de leurs jeux préférés.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Sam et Alex pourraient devenir de bons amis',
        },
        thinkingPattern: 'Initiative amicale + empathie',
        helpfulness: 5,
        emoji: '👋',
      },
      {
        id: 'c',
        action: 'Chuchote à un autre ami et montre le nouvel élève du doigt',
        consequence: {
          immediate: 'Le nouvel élève le remarque et devient encore plus nerveux. D’autres enfants commencent à regarder.',
          characterReaction: 'worried',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Comportement excluant',
        helpfulness: 1,
        emoji: '🤫',
      },
      {
        id: 'd',
        action: 'Fait un petit signe de la main mais s’assoit ailleurs',
        consequence: {
          immediate: 'Le nouvel élève répond timidement au salut. Il est encore seul, mais se sent un peu mieux.',
          characterReaction: 'calm',
          situationChange: 'stays-same',
          longTermHint: 'Un petit geste peut signifier beaucoup',
        },
        thinkingPattern: 'Reconnaissance prudente',
        helpfulness: 3,
        emoji: '👋',
      },
    ],
    reflection: {
      prompt: 'Comment le choix de Sam a-t-il changé ce que le nouvel élève a ressenti ?',
      insightToReveal: 'Les petits gestes de gentillesse peuvent faire une grande différence pour quelqu’un qui se sent seul',
    },
  },
  'consequence-easy-7': {
    scenario: {
      setup: 'Maman te demande d’aider à ranger ta chambre. Tes jouets sont partout et ton lit est en désordre. Tu étais en train de jouer.',
      character: 'Toi',
      emotion: 'calm',
    },
    challenge: 'Que fais-tu ?',
    choices: [
      {
        id: 'a',
        action: 'Te cacher sous le lit et faire semblant de ne pas entendre',
        consequence: {
          immediate: 'Maman te trouve et a l’air déçue. « J’avais vraiment besoin de ton aide », dit-elle tristement.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'La chambre doit quand même être rangée, et maintenant maman est déçue',
        },
        thinkingPattern: 'Évitement',
        helpfulness: 1,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'Dire « D’accord, maman ! » et commencer à ranger les jouets',
        consequence: {
          immediate: 'Maman sourit et aide aussi. Ensemble, vous terminez rapidement ! « Merci d’être un si bon aidant ! » dit-elle.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Aider ensemble rend le travail plus facile et tout le monde plus heureux',
        },
        thinkingPattern: 'Coopératif + responsable',
        helpfulness: 5,
        emoji: '👍',
      },
      {
        id: 'c',
        action: 'Dire « Pas maintenant, je joue ! »',
        consequence: {
          immediate: 'Maman soupire. « La chambre doit être rangée avant le dîner. » Tu te sens frustré et elle aussi.',
          characterReaction: 'frustrated',
          situationChange: 'stays-same',
        },
        thinkingPattern: 'Priorité au plaisir immédiat',
        helpfulness: 2,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'Demander : « Puis-je finir ce jeu d’abord puis ranger ? »',
        consequence: {
          immediate: 'Maman réfléchit. « D’accord, 5 minutes de plus, puis on range. » Vous vous sentez tous les deux bien avec ce plan.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Négocier avec respect peut fonctionner !',
        },
        thinkingPattern: 'Négociation + compromis',
        helpfulness: 4,
        emoji: '🤝',
      },
    ],
    reflection: {
      prompt: 'Qu’est-ce qui a permis à certaines réponses de mieux fonctionner que d’autres ?',
      insightToReveal: 'Quand nous aidons les autres, tout le monde finit plus heureux — y compris nous',
    },
  },
  'consequence-easy-9': {
    scenario: {
      setup: 'À l’heure du déjeuner, tu remarques que ton amie Mia a l’air triste. Elle a oublié sa boîte à déjeuner à la maison et n’a rien à manger.',
      character: 'Toi',
      emotion: 'calm',
      otherCharacters: ['Mia'],
    },
    challenge: 'Que fais-tu ?',
    choices: [
      {
        id: 'a',
        action: 'Partager la moitié de ton sandwich avec Mia',
        consequence: {
          immediate: '« Merci beaucoup ! » Mia sourit. Vous déjeunez ensemble et passez un très bon moment à discuter.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'Partager a rendu le déjeuner meilleur pour vous deux',
        },
        thinkingPattern: 'Générosité + empathie',
        helpfulness: 5,
        emoji: '🥪',
      },
      {
        id: 'b',
        action: 'Manger ton déjeuner et ne rien dire',
        consequence: {
          immediate: 'Mia regarde les autres manger. Son ventre gargouille. Elle a l’air triste pendant toute la pause déjeuner.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Focalisation sur soi',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'c',
        action: 'Dire au professeur que Mia n’a pas de déjeuner',
        consequence: {
          immediate: 'Le professeur aide Mia à obtenir de la nourriture à la cantine. Mia se sent un peu gênée mais reconnaissante.',
          characterReaction: 'relieved',
          situationChange: 'improves',
          longTermHint: 'Demander de l’aide à un adulte est parfois la meilleure solution',
        },
        thinkingPattern: 'Chercher de l’aide + résoudre le problème',
        helpfulness: 4,
        emoji: '👨‍🏫',
      },
      {
        id: 'd',
        action: 'Rire et dire « Oh, quelle malchance ! »',
        consequence: {
          immediate: 'Les yeux de Mia se remplissent de larmes. D’autres enfants te regardent avec désapprobation.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'Se moquer des problèmes des autres abîme les amitiés',
        },
        thinkingPattern: 'Réponse insensible',
        helpfulness: 1,
        emoji: '😂',
      },
    ],
    reflection: {
      prompt: 'Comment te sentirais-tu si tu oubliais ta propre boîte à déjeuner ?',
      insightToReveal: 'Quand on imagine ce que ressentent les autres, cela nous aide à être plus gentils',
    },
  },
  'consequence-emotion-2': {
    scenario: {
      setup: 'Tu travailles sur une tour LEGO depuis 30 minutes. Au moment où tu poses la dernière pièce, tout s’écroule et tombe par terre.',
      character: 'Toi',
      emotion: 'frustrated',
    },
    challenge: 'Tes joues chauffent et tes mains tremblent. Que fais-tu ?',
    choices: [
      {
        id: 'a',
        action: 'Prendre 3 grandes respirations, puis dire « C’était frustrant, mais je peux réessayer »',
        consequence: {
          immediate: 'Ton corps se calme. Tu remarques que certaines pièces sont encore connectées. « En fait, j’ai appris ce qu’il ne fallait pas faire », penses-tu.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Les grands sentiments passent plus vite quand on les nomme',
        },
        thinkingPattern: 'Régulation émotionnelle + état d’esprit de croissance',
        helpfulness: 5,
        emoji: '🧘',
      },
      {
        id: 'b',
        action: 'Lancer les pièces LEGO dans toute la pièce',
        consequence: {
          immediate: 'Les pièces se dispersent partout. Certaines passent sous les meubles. Il faudra une éternité pour toutes les retrouver.',
          characterReaction: 'frustrated',
          situationChange: 'worsens',
          longTermHint: 'Réagir avec colère crée souvent encore plus de problèmes',
        },
        thinkingPattern: 'Colère réactive',
        helpfulness: 1,
        emoji: '😤',
      },
      {
        id: 'c',
        action: 'T’éloigner et faire autre chose pendant un moment',
        consequence: {
          immediate: 'Tu joues dehors pendant 10 minutes. Quand tu reviens, tu te sens plus calme et prêt à essayer un nouveau design.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'Faire une pause nous aide à repartir à zéro',
        },
        thinkingPattern: 'Pause stratégique',
        helpfulness: 4,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'Abandonner et dire « Je suis nul pour construire des choses »',
        consequence: {
          immediate: 'Tu te sens triste. Le LEGO reste par terre. Tu n’as peut-être pas envie de construire à nouveau pendant un moment.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'Mentalité fixe + catastrophisme',
        helpfulness: 2,
        emoji: '😢',
      },
    ],
    reflection: {
      prompt: 'Qu’est-ce qui t’aide quand tu te sens vraiment frustré ?',
      insightToReveal: 'La frustration est normale ! La façon dont on la gère fait la différence',
    },
  },
};


