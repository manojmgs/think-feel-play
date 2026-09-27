/**
 * Adapter: on-device Web Speech recognition (copilot-instructions §18, D12/D13).
 *
 * Uses the Web Speech API ONLY with `processLocally = true`, so neither audio nor
 * transcript leaves the device. If the browser cannot guarantee on-device
 * processing (no static `available()` or no `processLocally` support), the
 * adapter reports `unavailable` and never starts a (possibly cloud) session.
 */
import type {
  ISpeechToTextPort,
  SpeechToTextAvailability,
  SpeechToTextFailureCode,
  SpeechToTextResult,
} from '@pequemente/shared/ports/ISpeechToTextPort';

interface OnDeviceOptions {
  readonly langs: string[];
  readonly processLocally: true;
}

interface RecognitionAlternative {
  readonly transcript?: string;
  readonly confidence?: number;
}

interface RecognitionResultEvent {
  readonly results?: ArrayLike<ArrayLike<RecognitionAlternative>>;
}

export interface RecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { readonly error?: string }) => void) | null;
  onnomatch: (() => void) | null;
  onend: (() => void) | null;
}

export interface RecognitionCtor {
  new (): RecognitionInstance;
  available?: (options: OnDeviceOptions) => Promise<string>;
  install?: (options: OnDeviceOptions) => Promise<boolean>;
}

const AVAILABILITY_VALUES: readonly SpeechToTextAvailability[] = [
  'available', 'downloadable', 'downloading', 'unavailable',
];

const FAILURE_CODES: readonly SpeechToTextFailureCode[] = [
  'no-speech', 'not-allowed', 'audio-capture', 'aborted',
];

function defaultCtorLookup(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return (win.SpeechRecognition ?? win.webkitSpeechRecognition) as RecognitionCtor | undefined;
}

function toFailureCode(error: string | undefined): SpeechToTextFailureCode {
  if (error === 'permission-denied' || error === 'service-not-allowed') return 'not-allowed';
  if (error === 'language-not-supported') return 'unavailable';
  return FAILURE_CODES.find((code) => code === error) ?? 'unknown';
}

function firstAlternative(event: RecognitionResultEvent): RecognitionAlternative | undefined {
  return event.results?.[0]?.[0];
}

function toConfidence(value: number | undefined): number | null {
  return typeof value === 'number' && value > 0 && value <= 1 ? value : null;
}

export class OnDeviceWebSpeechSTTAdapter implements ISpeechToTextPort {
  private active: RecognitionInstance | null = null;

  constructor(private readonly lookupCtor: () => RecognitionCtor | undefined = defaultCtorLookup) {}

  async checkAvailability(lang: string): Promise<SpeechToTextAvailability> {
    const ctor = this.lookupCtor();
    if (!ctor?.available) return 'unavailable';
    try {
      const status = await ctor.available({ langs: [lang], processLocally: true });
      return AVAILABILITY_VALUES.find((value) => value === status) ?? 'unavailable';
    } catch {
      return 'unavailable';
    }
  }

  async prepare(lang: string): Promise<boolean> {
    const ctor = this.lookupCtor();
    if (!ctor?.install) return false;
    try {
      return await ctor.install({ langs: [lang], processLocally: true });
    } catch {
      return false;
    }
  }

  async recognizeOnce(lang: string): Promise<SpeechToTextResult> {
    const ctor = this.lookupCtor();
    if (!ctor || (await this.checkAvailability(lang)) !== 'available') {
      return { ok: false, code: 'unavailable' };
    }
    const recognition = new ctor();
    if (!('processLocally' in recognition)) return { ok: false, code: 'unavailable' };
    recognition.processLocally = true;
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    return this.listen(recognition);
  }

  stop(): void {
    try {
      this.active?.stop();
    } catch {
      // already stopped
    }
  }

  private listen(recognition: RecognitionInstance): Promise<SpeechToTextResult> {
    return new Promise((resolve) => {
      let settled = false;
      const settle = (result: SpeechToTextResult) => {
        if (settled) return;
        settled = true;
        this.active = null;
        resolve(result);
      };
      recognition.onresult = (event) => {
        const alt = firstAlternative(event);
        const transcript = alt?.transcript?.trim() ?? '';
        settle(transcript
          ? { ok: true, transcript, confidence: toConfidence(alt?.confidence) }
          : { ok: false, code: 'no-speech' });
      };
      recognition.onerror = (event) => settle({ ok: false, code: toFailureCode(event.error) });
      recognition.onnomatch = () => settle({ ok: false, code: 'no-speech' });
      recognition.onend = () => settle({ ok: false, code: 'no-speech' });
      this.startSafely(recognition, settle);
    });
  }

  private startSafely(recognition: RecognitionInstance, settle: (r: SpeechToTextResult) => void): void {
    try {
      this.active = recognition;
      recognition.start();
    } catch {
      settle({ ok: false, code: 'unknown' });
    }
  }
}
