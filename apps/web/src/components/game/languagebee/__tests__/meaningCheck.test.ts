import { describe, it, expect } from 'vitest';
import {
  MIN_MEANING_COVERAGE,
  checkMeaningLexically,
  createLexicalMeaningChecker,
} from '../engine/meaningCheck';
import { editDistance, normalizeForMeaning, tokenize } from '../engine/textNormalize';

describe('normalizeForMeaning', () => {
  it('folds case, Spanish accents and ¿¡ punctuation', () => {
    expect(normalizeForMeaning('¿Cómo ESTÁS?', 'es-ES')).toBe('como estas');
    expect(normalizeForMeaning('¡Hola, niño!', 'es')).toBe('hola nino');
  });

  it('keeps non-Latin combining marks intact', () => {
    expect(normalizeForMeaning('नमस्ते', 'hi')).toBe('नमस्ते');
  });

  it('does not throw on an invalid language tag', () => {
    expect(tokenize('Hola Mundo', 'not a tag!!')).toEqual(['hola', 'mundo']);
  });

  it('computes edit distance', () => {
    expect(editDistance('manzana', 'manzanna')).toBe(1);
    expect(editDistance('casa', 'cosa')).toBe(1);
    expect(editDistance('', 'abc')).toBe(3);
  });
});

describe('checkMeaningLexically (D6-R rule-based meaning check)', () => {
  const ref = (accepted: string[], extra: object = {}) => ({ accepted, ...extra });

  it('matches the expected meaning regardless of punctuation and accents', () => {
    const result = checkMeaningLexically('¿Como estas?', ref(['¿Cómo estás?']), 'es');
    expect(result).toEqual({ matches: true, similarity: 1, matchedIndex: 0 });
  });

  it('allows extra words and a different word order', () => {
    expect(checkMeaningLexically('Por favor, yo quiero el pan', ref(['quiero pan']), 'es').matches).toBe(true);
  });

  it('accepts authored regional synonyms as fully correct (D14b)', () => {
    const reference = ref(['quiero un coche rojo'], { synonyms: [['coche', 'carro', 'auto']] });
    expect(checkMeaningLexically('Quiero un carro rojo', reference, 'es').matches).toBe(true);
    expect(checkMeaningLexically('quiero un auto rojo', reference, 'es').matches).toBe(true);
  });

  it('tolerates a one-letter typo on longer words only', () => {
    expect(checkMeaningLexically('quiero una manzanna', ref(['quiero una manzana']), 'es').matches).toBe(true);
    expect(checkMeaningLexically('la cosa', ref(['la casa']), 'es').matches).toBe(false);
  });

  it('rejects a reply containing an authored meaning-flipping word', () => {
    const reference = ref(['me gusta el chocolate'], { mustNotContain: ['no'] });
    expect(checkMeaningLexically('No me gusta el chocolate', reference, 'es')).toEqual({
      matches: false, similarity: 0, matchedIndex: null,
    });
  });

  it('does not match a reply that covers too little of the meaning', () => {
    const result = checkMeaningLexically('quiero', ref(['quiero pan']), 'es');
    expect(result.matches).toBe(false);
    expect(result.similarity).toBe(0.5);
    expect(result.matchedIndex).toBeNull();
  });

  it(`requires at least ${MIN_MEANING_COVERAGE * 100}% coverage of the accepted wording`, () => {
    const accepted = ['mi hermano juega al fútbol'];
    expect(checkMeaningLexically('mi hermano juega futbol', ref(accepted), 'es').matches).toBe(true);
    expect(checkMeaningLexically('mi hermano juega', ref(accepted), 'es').matches).toBe(false);
  });

  it('reports the best-matching accepted wording', () => {
    const result = checkMeaningLexically('tengo hambre', ref(['quiero comer algo', 'tengo hambre']), 'es');
    expect(result).toEqual({ matches: true, similarity: 1, matchedIndex: 1 });
  });

  it('never matches an empty reply or an empty reference', () => {
    expect(checkMeaningLexically('   ', ref(['hola']), 'es').matches).toBe(false);
    expect(checkMeaningLexically('hola', ref([]), 'es').matches).toBe(false);
  });
});

describe('createLexicalMeaningChecker', () => {
  it('implements the async meaning-check port', async () => {
    const checker = createLexicalMeaningChecker();
    await expect(checker.check('hola', { accepted: ['Hola'] }, 'es')).resolves.toMatchObject({ matches: true });
  });
});
