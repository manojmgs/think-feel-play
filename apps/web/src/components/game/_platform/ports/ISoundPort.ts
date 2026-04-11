/**
 * Port: Sound Effects
 *
 * ISP — only game-relevant sound triggers.
 * Concrete adapter wraps Howler.js or Web Audio.
 */
export interface ISoundPort {
  playCorrect(): void;
  playWrong(): void;
  playVictory(): void;
  playClick(): void;
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
}

