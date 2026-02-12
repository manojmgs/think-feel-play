// filepath: src/lib/hanoiSounds.ts
type SoundType = 'pick' | 'drop' | 'invalid' | 'win';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (!this.audioContext && typeof window !== 'undefined') {
      // Use a typed window shape to avoid `any` for ESLint while supporting webkit prefixed API in older Safari
      const win = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = win.AudioContext ?? win.webkitAudioContext;
      if (AC) this.audioContext = new AC();
    }
    return this.audioContext;
  }

  play(type: SoundType) {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      // Try resuming to avoid autoplay blocks; callers should ensure user interaction
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    switch (type) {
      case 'pick': {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        gainNode.gain.setValueAtTime(0.15, now);
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.start(now);
        oscillator.stop(now + 0.11);
        break;
      }

      case 'drop': {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        gainNode.gain.setValueAtTime(0.15, now);
        oscillator.frequency.setValueAtTime(400, now);
        oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        oscillator.start(now);
        oscillator.stop(now + 0.16);
        break;
      }

      case 'invalid': {
        // two quick notes using two oscillators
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
        break;
      }

      case 'win': {
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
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
        break;
      }
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  getMuted() {
    return this.muted;
  }
}

export const soundManager = new SoundManager();
