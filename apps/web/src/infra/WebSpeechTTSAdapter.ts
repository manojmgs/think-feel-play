/**
 * Adapter: Web Speech API TTS
 *
 * Implements ITTSPort by delegating to the canonical speech engine in
 * `@/lib/tts` (speakText/stopSpeaking). That engine is the single source of
 * truth for voice selection, iOS audio unlock, novelty-voice exclusion and
 * emoji stripping, so DI consumers get identical behaviour to direct callers.
 *
 * Per ARCHITECT.md §20: Primary TTS for ALL tiers. Zero cost.
 * Fallback chain: WebSpeech → ElevenLabs → visual-only (ages 8+) / block (ages 3-7)
 */

import type { ITTSPort, TTSVoice, TTSOptions } from '@pequemente/shared/ports/ITTSPort';
import { speakText, stopSpeaking } from '@/lib/tts';

export class WebSpeechTTSAdapter implements ITTSPort {
  private synth: SpeechSynthesis | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
    }
  }

  isAvailable(): boolean {
    return this.synth !== null;
  }

  async speak(text: string, opts: TTSOptions): Promise<void> {
    if (!this.synth) {
      throw new Error('Web Speech API is not available');
    }

    return new Promise<void>((resolve, reject) => {
      speakText(
        text,
        opts.language,
        undefined,
        () => {
          opts.onEnd?.();
          resolve();
        },
        () => {
          const error = new Error('TTS error');
          opts.onError?.(error);
          reject(error);
        },
        opts.rate,
      );
    });
  }

  stop(): void {
    stopSpeaking();
  }

  isSpeaking(): boolean {
    return this.synth?.speaking ?? false;
  }

  getAvailableVoices(language: string): TTSVoice[] {
    if (!this.synth) return [];

    return this.synth
      .getVoices()
      .filter((v) => v.lang.startsWith(language))
      .map((v) => ({
        id: v.voiceURI,
        name: v.name,
        language: v.lang,
        isChild: v.name.toLowerCase().includes('child'),
      }));
  }
}

