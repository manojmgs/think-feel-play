/**
 * Adapter: Web Speech API TTS
 *
 * Implements ITTSPort using the browser's native Web Speech API.
 * Per ARCHITECT.md §20: Primary TTS for ALL tiers. Zero cost.
 *
 * Fallback chain: WebSpeech → ElevenLabs → visual-only (ages 8+) / block (ages 3-7)
 */

import type { ITTSPort, TTSVoice, TTSOptions } from '@pequemente/shared/ports/ITTSPort';

export class WebSpeechTTSAdapter implements ITTSPort {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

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

    // Cancel any ongoing speech
    this.stop();

    return new Promise<void>((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = opts.language;
      utterance.rate = opts.rate ?? 1.0;

      // Select voice if specified
      if (opts.voiceId) {
        const voice = this.synth!.getVoices().find(
          (v) => v.name === opts.voiceId || v.voiceURI === opts.voiceId,
        );
        if (voice) utterance.voice = voice;
      }

      utterance.onend = () => {
        this.currentUtterance = null;
        opts.onEnd?.();
        resolve();
      };

      utterance.onerror = (event) => {
        this.currentUtterance = null;
        const error = new Error(`TTS error: ${event.error}`);
        opts.onError?.(error);
        reject(error);
      };

      this.currentUtterance = utterance;
      this.synth!.speak(utterance);
    });
  }

  stop(): void {
    if (this.synth) {
      this.synth.cancel();
      this.currentUtterance = null;
    }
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

