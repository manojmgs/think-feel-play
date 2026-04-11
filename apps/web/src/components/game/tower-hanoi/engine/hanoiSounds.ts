/**
 * Tower of Hanoi — Sound effects manager.
 *
 * Moved from: lib/hanoiSounds.ts
 */
type SoundType = 'pick' | 'drop' | 'invalid' | 'win';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (!this.audioContext && typeof window !== 'undefined') {
      const win = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = win.AudioContext ?? win.webkitAudioContext;
      if (AC) this.audioContext = new AC();
    }
    return this.audioContext;
  }

  play(type: SoundType): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    switch (type) {
      case 'pick':
        this.playTone(ctx, now, 800, 600, 0.1);
        break;
      case 'drop':
        this.playTone(ctx, now, 400, 200, 0.15);
        break;
      case 'invalid':
        this.playDoubleBeep(ctx, now);
        break;
      case 'win':
        this.playFanfare(ctx, now);
        break;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  getMuted(): boolean {
    return this.muted;
  }

  private playTone(ctx: AudioContext, now: number, freqStart: number, freqEnd: number, dur: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.15, now);
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  private playDoubleBeep(ctx: AudioContext, now: number): void {
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.connect(g1);
    g1.connect(ctx.destination);
    g1.gain.setValueAtTime(0.12, now);
    osc1.frequency.setValueAtTime(300, now);
    osc1.start(now);
    osc1.stop(now + 0.09);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.connect(g2);
    g2.connect(ctx.destination);
    g2.gain.setValueAtTime(0.12, now + 0.09);
    osc2.frequency.setValueAtTime(250, now + 0.09);
    osc2.start(now + 0.09);
    osc2.stop(now + 0.2);
  }

  private playFanfare(ctx: AudioContext, now: number): void {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = now + i * 0.12;
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.3);
      osc.frequency.setValueAtTime(freq, start);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }
}

export const soundManager = new SoundManager();

