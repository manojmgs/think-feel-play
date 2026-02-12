import { describe, it, expect, beforeEach } from 'vitest';

import { setSecurityQuestions, verifySecurityAnswers } from '../parentPinService';

describe('parentPinService security answers normalization (i18n)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('matches answers across Unicode normalization forms (NFKC) + whitespace collapsing', async () => {
    // "Café" using precomposed é
    const a1 = 'Café';
    // Same word using combining accent (decomposed): e + ◌́
    const a1Decomposed = 'Cafe\u0301';

    await setSecurityQuestions([
      { question: { en: 'Q1' }, answer: a1 },
      { question: { en: 'Q2' }, answer: 'My   Answer' },
    ]);

    // Provide answers with different unicode composition + noisy whitespace/case
    const ok = await verifySecurityAnswers([
      a1Decomposed,
      '  my\n\tanswer  ',
    ]);

    expect(ok).toBe(true);
  });

  it('treats full-width characters and normal digits consistently via NFKC', async () => {
    // Full-width digits "１２３４"
    const fullWidthPinLike = '１２３４';

    await setSecurityQuestions([
      { question: { en: 'Q1' }, answer: fullWidthPinLike },
      { question: { en: 'Q2' }, answer: '東京' },
    ]);

    const ok = await verifySecurityAnswers([
      '1234',
      '東京',
    ]);

    expect(ok).toBe(true);
  });
});

