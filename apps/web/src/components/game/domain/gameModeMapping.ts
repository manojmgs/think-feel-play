import type { GameModeId } from '@/data/contentTemplates';

export type GameModeEventMode =
  | 'think-feel'
  | 'lego'
  | 'logic-detectives'
  | 'tower-hanoi'
  | 'santa-delivery'
  | 'yoga-kids'
  | 'clock-quest'
  | 'other';

export function mapGameModeToEventMode(mode: GameModeId): GameModeEventMode {
  if (mode === 'think-feel') return 'think-feel';
  if (mode === 'lego') return 'lego';
  if (mode === 'logic-detectives') return 'logic-detectives';
  if (mode === 'tower-hanoi') return 'tower-hanoi';
  if (mode === 'santa-delivery') return 'santa-delivery';
  if (mode === 'yoga-kids') return 'yoga-kids';
  if (mode === 'clock-quest') return 'clock-quest';
  return 'other';
}
