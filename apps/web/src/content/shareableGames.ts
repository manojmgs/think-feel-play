export type ShareableGameDefinition = {
  slug: string;
  title: string;
  emoji: string;
  summary: string;
  description: string;
  embedPath: string;
  sharePath: string;
  tags: string[];
  notes: string[];
};

export const SHAREABLE_GAMES: ShareableGameDefinition[] = [
  {
    slug: 'carrera-espanola',
    title: 'Carrera Española',
    emoji: '🐍🪜',
    summary: 'Standalone Spanish vocabulary snakes-and-ladders board game.',
    description:
      'A two-player board game experience with vocabulary prompts, streak rewards, star power-ups, and a large visual board that works well as a client-share demo.',
    embedPath: '/embedded-games/carrera-espanola/index.html',
    sharePath: '/play/carrera-espanola',
    tags: ['Spanish', 'Board Game', 'Two Player'],
    notes: [
      'Standalone HTML game served from the web app public assets.',
      'Share the app route, not the raw asset path, for a cleaner client link.',
      'Not wired into adaptive mastery, FTUE gating, or skill tracking yet.',
    ],
  },
  {
    slug: 'tactac-minds',
    title: 'TacTac Minds',
    emoji: '❌⭕',
    summary: 'Quiz-powered tic-tac-toe with shareable browser play.',
    description:
      'A multiple-choice tic-tac-toe game with teacher mode, sticker rewards, and invention-themed question sets, wrapped in a deep-link route for easy client access.',
    embedPath: '/embedded-games/tactac-minds/index.html',
    sharePath: '/play/tactac-minds',
    tags: ['Quiz', 'Tic-Tac-Toe', 'Teacher Mode'],
    notes: [
      'Standalone HTML game served inside the current React app shell.',
      'Direct refresh/deep-link works through the existing SPA redirect setup.',
      'Not yet connected to parental controls or canonical skill mappings.',
    ],
  },
];

export function getShareableGameBySlug(slug?: string): ShareableGameDefinition | undefined {
  return SHAREABLE_GAMES.find((game) => game.slug === slug);
}

