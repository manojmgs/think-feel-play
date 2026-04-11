/**
 * Santa's Delivery — Sound System.
 *
 * Moved to engine/ — no React dependencies.
 * Uses Howler.js for spatial audio.
 */

import { Howl, Howler } from 'howler';

export interface SantaSoundConfig {
  volume: number;
  enableSounds: boolean;
  enableMusic: boolean;
  lowDataMode: boolean;
}

export type SantaSoundEffect =
  | 'sleighWhoosh'
  | 'bellChime'
  | 'deliveryComplete'
  | 'victoryFanfare'
  | 'pathSelect'
  | 'countdown'
  | 'levelWin'
  | 'ambientWind';

const DEFAULT_CONFIG: SantaSoundConfig = {
  volume: 0.7,
  enableSounds: true,
  enableMusic: true,
  lowDataMode: false,
};

const ESSENTIAL_PATHS: Record<SantaSoundEffect, string> = {
  sleighWhoosh: '/sounds/santa/sleigh-whoosh.mp3',
  bellChime: '/sounds/santa/bell-chime.mp3',
  deliveryComplete: '/sounds/santa/delivery-complete.mp3',
  victoryFanfare: '/sounds/santa/victory-fanfare.mp3',
  pathSelect: '/sounds/santa/path-select.mp3',
  countdown: '/sounds/santa/countdown.mp3',
  levelWin: '/sounds/santa/level-win.mp3',
  ambientWind: '',
};

const AMBIENT_PATHS: Partial<Record<SantaSoundEffect, string>> = {
  ambientWind: '/sounds/santa/ambient-wind.mp3',
};

const VOLUME_MAP: Partial<Record<SantaSoundEffect, number>> = {
  ambientWind: 0.3,
  sleighWhoosh: 0.8,
  bellChime: 0.6,
  deliveryComplete: 0.7,
  victoryFanfare: 0.9,
  pathSelect: 0.4,
  countdown: 0.8,
  levelWin: 1.0,
};

class SantaSoundSystem {
  private readonly sounds = new Map<SantaSoundEffect, Howl>();
  private config: SantaSoundConfig;
  private initialized = false;

  constructor(config: SantaSoundConfig = DEFAULT_CONFIG) {
    this.config = { ...config };
  }

  async initialize(): Promise<void> {
    if (this.initialized || !this.config.enableSounds) return;

    try {
      Howler.volume(this.config.volume);
      await this.loadMap(ESSENTIAL_PATHS);
      if (!this.config.lowDataMode) {
        await this.loadMap(AMBIENT_PATHS as Record<SantaSoundEffect, string>);
      }
      this.initialized = true;
    } catch (error) {
      console.warn('Santa Sound System: initialization failed', error);
    }
  }

  play(
    effect: SantaSoundEffect,
    options?: { rate?: number; loop?: boolean; fade?: { from: number; to: number; duration: number } },
  ): number | null {
    if (!this.config.enableSounds || !this.initialized) return null;
    const sound = this.sounds.get(effect);
    if (!sound) {
      this.lazyLoad(effect);
      return null;
    }

    try {
      const id = sound.play();
      if (options?.rate) sound.rate(options.rate, id);
      if (options?.loop) sound.loop(options.loop, id);
      if (options?.fade) {
        sound.volume(options.fade.from, id);
        sound.fade(options.fade.from, options.fade.to, options.fade.duration, id);
      }
      return id;
    } catch {
      return null;
    }
  }

  stop(effect: SantaSoundEffect, id?: number): void {
    this.sounds.get(effect)?.stop(id);
  }

  fadeOut(effect: SantaSoundEffect, duration = 1000, id?: number): void {
    const sound = this.sounds.get(effect);
    if (!sound) return;
    sound.fade(sound.volume(), 0, duration, id);
    setTimeout(() => sound.stop(id), duration);
  }

  setVolume(volume: number): void {
    this.config.volume = volume;
    Howler.volume(volume);
    this.sounds.forEach((s, e) => s.volume(this.effectVolume(e)));
  }

  toggleSounds(enabled: boolean): void {
    this.config.enableSounds = enabled;
    if (!enabled) this.stopAll();
  }

  stopAll(): void {
    this.sounds.forEach(s => s.stop());
  }

  cleanup(): void {
    this.stopAll();
    this.sounds.forEach(s => s.unload());
    this.sounds.clear();
    this.initialized = false;
  }

  prepareForMobile(): void {
    if (typeof window === 'undefined' || !('ontouchstart' in window)) return;
    const unlock = () => {
      Howler.ctx?.resume?.();
      document.removeEventListener('touchstart', unlock);
      document.removeEventListener('click', unlock);
    };
    document.addEventListener('touchstart', unlock);
    document.addEventListener('click', unlock);
  }

  static getAccessibleConfig(): SantaSoundConfig {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return { volume: 0.5, enableSounds: !reduced, enableMusic: false, lowDataMode: true };
  }

  // ── Private ─────────────────────────────────────────────────────────────

  private effectVolume(effect: SantaSoundEffect): number {
    return (VOLUME_MAP[effect] ?? 0.7) * this.config.volume;
  }

  private async loadMap(map: Record<SantaSoundEffect, string>): Promise<void> {
    const tasks = Object.entries(map)
      .filter(([, p]) => !!p)
      .map(([e, p]) => this.loadOne(e as SantaSoundEffect, p));
    await Promise.allSettled(tasks);
  }

  private loadOne(effect: SantaSoundEffect, path: string): Promise<void> {
    return new Promise(resolve => {
      const howl = new Howl({
        src: [path],
        volume: this.effectVolume(effect),
        preload: true,
        onload: () => resolve(),
        onloaderror: () => resolve(),
      });
      this.sounds.set(effect, howl);
    });
  }

  private async lazyLoad(effect: SantaSoundEffect): Promise<void> {
    const path = ESSENTIAL_PATHS[effect] || AMBIENT_PATHS[effect];
    if (path) await this.loadOne(effect, path);
  }
}

// ── Singleton ───────────────────────────────────────────────────────────────

let instance: SantaSoundSystem | null = null;

export const getSantaSoundSystem = (config?: SantaSoundConfig): SantaSoundSystem => {
  if (!instance) instance = new SantaSoundSystem(config);
  return instance;
};

export const initializeSantaSounds = async (config?: SantaSoundConfig): Promise<SantaSoundSystem> => {
  const sys = getSantaSoundSystem(config);
  await sys.initialize();
  sys.prepareForMobile();
  return sys;
};

