import { describe, it, expect } from 'vitest';
import {
  reflectionKindForBand,
  allowsFreeText,
  sensitivityFor,
} from '../strategy';

describe('reflection strategy (MODULE_BIBLE §16)', () => {
  it('maps each age band to its developmental shape', () => {
    expect(reflectionKindForBand('3-5')).toBe('emoji-face');
    expect(reflectionKindForBand('6-7')).toBe('know-or-guess');
    expect(reflectionKindForBand('8-10')).toBe('strategy-mc');
    expect(reflectionKindForBand('11-13')).toBe('free-text');
    expect(reflectionKindForBand('14-18')).toBe('free-text');
  });

  it('allows free text only for 11+', () => {
    expect(allowsFreeText('3-5')).toBe(false);
    expect(allowsFreeText('6-7')).toBe(false);
    expect(allowsFreeText('8-10')).toBe(false);
    expect(allowsFreeText('11-13')).toBe(true);
    expect(allowsFreeText('14-18')).toBe(true);
  });

  it('classifies only free-text as PII-bearing', () => {
    expect(sensitivityFor('emoji-face')).toBe('metadata');
    expect(sensitivityFor('know-or-guess')).toBe('metadata');
    expect(sensitivityFor('strategy-mc')).toBe('metadata');
    expect(sensitivityFor('free-text')).toBe('free-text');
  });
});
