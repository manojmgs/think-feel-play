import { describe, expect, it } from 'vitest';
import {
  singleLangSegments,
  instructionThenTargetSegments,
  clozeSentenceSegments,
} from './promptSpeech';

describe('singleLangSegments', () => {
  it('keeps the whole prompt in one language', () => {
    expect(singleLangSegments('Pick the word', 'en')).toEqual([
      { text: 'Pick the word', lang: 'en' },
    ]);
  });

  it('turns the cloze gap into a brief spoken pause (comma), not silence/underscores', () => {
    const [seg] = singleLangSegments('El gato ____ duerme.', 'es');
    expect(seg.lang).toBe('es');
    expect(seg.text).toBe('El gato, duerme.');
    expect(seg.text).not.toContain('_');
  });

  it('drops an empty or gap-only prompt', () => {
    expect(singleLangSegments('', 'en')).toEqual([]);
    expect(singleLangSegments('____', 'en')).toEqual([]);
  });
});

describe('instructionThenTargetSegments', () => {
  it('speaks the instruction (UI lang) then the target fragment (target lang)', () => {
    const segs = instructionThenTargetSegments(
      'Choose the matching adjective: el gato ____',
      'en',
      'es',
    );
    expect(segs).toEqual([
      { text: 'Choose the matching adjective', lang: 'en' },
      { text: 'el gato,', lang: 'es' },
    ]);
  });

  it('falls back to a single instruction segment when there is no separator', () => {
    expect(instructionThenTargetSegments('Just an instruction', 'en', 'es')).toEqual([
      { text: 'Just an instruction', lang: 'en' },
    ]);
  });
});

describe('clozeSentenceSegments', () => {
  it('reads the cloze sentence in the target language', () => {
    expect(clozeSentenceSegments('El perro ____ corre.', 'es', 'en')).toEqual([
      { text: 'El perro, corre.', lang: 'es' },
    ]);
  });

  it('reads the meaning-hint fallback in the instruction language', () => {
    const segs = clozeSentenceSegments('____ — a small animal', 'es', 'en');
    expect(segs[0].lang).toBe('en');
  });
});
