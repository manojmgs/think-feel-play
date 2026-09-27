import { describe, it, expect, vi } from 'vitest';
import {
  OnDeviceWebSpeechSTTAdapter,
  type RecognitionCtor,
  type RecognitionInstance,
} from './OnDeviceWebSpeechSTTAdapter';

interface FakeOptions {
  availability?: string;
  withAvailable?: boolean;
  withProcessLocally?: boolean;
  install?: () => Promise<boolean>;
}

function makeFake(opts: FakeOptions = {}) {
  const instances: RecognitionInstance[] = [];
  const start = vi.fn();
  const available = vi.fn(async () => opts.availability ?? 'available');
  class FakeRecognition {
    lang = '';
    continuous = true;
    interimResults = true;
    maxAlternatives = 5;
    onresult: RecognitionInstance['onresult'] = null;
    onerror: RecognitionInstance['onerror'] = null;
    onnomatch: RecognitionInstance['onnomatch'] = null;
    onend: RecognitionInstance['onend'] = null;
    start = start;
    stop = vi.fn();
    constructor() {
      if (opts.withProcessLocally !== false) {
        (this as unknown as { processLocally: boolean }).processLocally = false;
      }
      instances.push(this as unknown as RecognitionInstance);
    }
  }
  const ctor = FakeRecognition as unknown as RecognitionCtor;
  if (opts.withAvailable !== false) ctor.available = available;
  if (opts.install) ctor.install = opts.install;
  return { ctor, instances, start, available };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('OnDeviceWebSpeechSTTAdapter — on-device guarantee (§18)', () => {
  it('reports unavailable when the browser has no speech recognition', async () => {
    const stt = new OnDeviceWebSpeechSTTAdapter(() => undefined);
    expect(await stt.checkAvailability('es-ES')).toBe('unavailable');
    expect(await stt.recognizeOnce('es-ES')).toEqual({ ok: false, code: 'unavailable' });
  });

  it('never starts recognition when on-device availability cannot be checked', async () => {
    const fake = makeFake({ withAvailable: false });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.recognizeOnce('es-ES')).toEqual({ ok: false, code: 'unavailable' });
    expect(fake.instances).toHaveLength(0);
  });

  it('asks only about on-device availability', async () => {
    const fake = makeFake({ availability: 'downloadable' });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.checkAvailability('es-ES')).toBe('downloadable');
    expect(fake.available).toHaveBeenCalledWith({ langs: ['es-ES'], processLocally: true });
  });

  it('does not start when the language pack is not installed yet', async () => {
    const fake = makeFake({ availability: 'downloadable' });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.recognizeOnce('es-ES')).toEqual({ ok: false, code: 'unavailable' });
    expect(fake.instances).toHaveLength(0);
  });

  it('never starts a session that cannot be forced on-device', async () => {
    const fake = makeFake({ withProcessLocally: false });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.recognizeOnce('es-ES')).toEqual({ ok: false, code: 'unavailable' });
    expect(fake.start).not.toHaveBeenCalled();
  });

  it('maps unknown availability strings to unavailable', async () => {
    const fake = makeFake({ availability: 'maybe' });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.checkAvailability('es-ES')).toBe('unavailable');
  });
});

describe('OnDeviceWebSpeechSTTAdapter — recognition', () => {
  it('forces processLocally and returns transcript with confidence', async () => {
    const fake = makeFake();
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    const pending = stt.recognizeOnce('es-ES');
    await tick();
    const rec = fake.instances[0];
    expect(rec.processLocally).toBe(true);
    expect(rec.lang).toBe('es-ES');
    expect(rec.continuous).toBe(false);
    rec.onresult?.({ results: [[{ transcript: ' hola ', confidence: 0.92 }]] });
    rec.onend?.();
    expect(await pending).toEqual({ ok: true, transcript: 'hola', confidence: 0.92 });
  });

  it('treats a zero or missing confidence as unknown (null)', async () => {
    const fake = makeFake();
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    const pending = stt.recognizeOnce('es-ES');
    await tick();
    fake.instances[0].onresult?.({ results: [[{ transcript: 'gato', confidence: 0 }]] });
    expect(await pending).toEqual({ ok: true, transcript: 'gato', confidence: null });
  });

  it.each([
    ['not-allowed', 'not-allowed'],
    ['permission-denied', 'not-allowed'],
    ['audio-capture', 'audio-capture'],
    ['no-speech', 'no-speech'],
    ['network', 'unknown'],
  ])('maps recognition error %s to %s', async (error, code) => {
    const fake = makeFake();
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    const pending = stt.recognizeOnce('es-ES');
    await tick();
    fake.instances[0].onerror?.({ error });
    expect(await pending).toEqual({ ok: false, code });
  });

  it('returns no-speech when recognition ends without a result', async () => {
    const fake = makeFake();
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    const pending = stt.recognizeOnce('es-ES');
    await tick();
    fake.instances[0].onend?.();
    expect(await pending).toEqual({ ok: false, code: 'no-speech' });
  });
});

describe('OnDeviceWebSpeechSTTAdapter — prepare', () => {
  it('installs the on-device language pack', async () => {
    const install = vi.fn(async () => true);
    const fake = makeFake({ install });
    const stt = new OnDeviceWebSpeechSTTAdapter(() => fake.ctor);
    expect(await stt.prepare('es-ES')).toBe(true);
    expect(install).toHaveBeenCalledWith({ langs: ['es-ES'], processLocally: true });
  });

  it('returns false when install is missing or fails', async () => {
    const missing = makeFake();
    expect(await new OnDeviceWebSpeechSTTAdapter(() => missing.ctor).prepare('es-ES')).toBe(false);
    const failing = makeFake({ install: async () => { throw new Error('denied'); } });
    expect(await new OnDeviceWebSpeechSTTAdapter(() => failing.ctor).prepare('es-ES')).toBe(false);
  });
});
