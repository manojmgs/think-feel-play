// packages/shared/src/ports/ISpeechToTextPort.ts
// Port: Speech-to-Text — Strategy pattern
// Concrete adapters: OnDeviceWebSpeechSTTAdapter (Web Speech, processLocally = true),
// future on-device Whisper fallback.
// Per copilot-instructions §18: recognition MUST run on-device; cloud recognition is forbidden.

/** On-device availability for a language (mirrors Web Speech `available()`). */
export type SpeechToTextAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable';

export type SpeechToTextFailureCode =
  | 'no-speech'
  | 'not-allowed'
  | 'audio-capture'
  | 'unavailable'
  | 'aborted'
  | 'unknown';

export type SpeechToTextResult =
  | { readonly ok: true; readonly transcript: string; readonly confidence: number | null }
  | { readonly ok: false; readonly code: SpeechToTextFailureCode };

export interface ISpeechToTextPort {
  /** On-device availability for a BCP 47 language tag. Never reports cloud availability. */
  checkAvailability(lang: string): Promise<SpeechToTextAvailability>;

  /** Download/install the on-device language pack. Call from a user gesture. */
  prepare(lang: string): Promise<boolean>;

  /** Listen for one utterance on-device. Never rejects; failures are returned as `ok: false`. */
  recognizeOnce(lang: string): Promise<SpeechToTextResult>;

  /** Stop the current recognition, if any. */
  stop(): void;
}
