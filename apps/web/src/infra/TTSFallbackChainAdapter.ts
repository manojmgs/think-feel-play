/**
 * Adapter: TTS Fallback Chain
 *
 * Strategy pattern — tries engines in order: WebSpeech → ElevenLabs → throws.
 * Per ARCHITECT.md §20, Engine Fallback Chain.
 *
 * For ages 3-7: if all engines fail, gameplay must be BLOCKED.
 * For ages 8+: if all engines fail, continue in visual-only mode.
 */

import type { ITTSPort, TTSVoice, TTSOptions } from '@pequemente/shared/ports/ITTSPort';

export class TTSFallbackChainAdapter implements ITTSPort {
  private readonly engines: readonly ITTSPort[];
  private activeEngine: ITTSPort | null = null;

  constructor(engines: ITTSPort[]) {
    this.engines = engines;
  }

  isAvailable(): boolean {
    return this.engines.some((e) => e.isAvailable());
  }

  async speak(text: string, opts: TTSOptions): Promise<void> {
    for (const engine of this.engines) {
      if (!engine.isAvailable()) continue;
      try {
        this.activeEngine = engine;
        await engine.speak(text, opts);
        return;
      } catch {
        // Try next engine in chain
        this.activeEngine = null;
      }
    }
    throw new Error('All TTS engines failed');
  }

  stop(): void {
    this.activeEngine?.stop();
    this.activeEngine = null;
  }

  isSpeaking(): boolean {
    return this.activeEngine?.isSpeaking() ?? false;
  }

  getAvailableVoices(language: string): TTSVoice[] {
    for (const engine of this.engines) {
      if (!engine.isAvailable()) continue;
      const voices = engine.getAvailableVoices(language);
      if (voices.length > 0) return voices;
    }
    return [];
  }
}

