// packages/shared/src/ports/ITTSPort.ts
// Port: Text-to-Speech — Strategy pattern
// Concrete adapters: WebSpeechTTSAdapter, ElevenLabsTTSAdapter
// Per ARCHITECT.md §20: TTS is mandatory for ages 3-7

export interface TTSVoice {
  readonly id: string;
  readonly name: string;
  readonly language: string;
  readonly isChild: boolean;
}

export interface TTSOptions {
  readonly language: string;
  readonly rate?: number;
  readonly voiceId?: string;
  readonly onEnd?: () => void;
  readonly onError?: (error: Error) => void;
}

export interface ITTSPort {
  /** Speak the given text. Rejects if TTS is unavailable. */
  speak(text: string, opts: TTSOptions): Promise<void>;

  /** Stop any current speech. */
  stop(): void;

  /** Is the engine currently speaking? */
  isSpeaking(): boolean;

  /** Get available voices for a language. */
  getAvailableVoices(language: string): TTSVoice[];

  /** Is this TTS engine available on the current device? */
  isAvailable(): boolean;
}

