import { describe, expect, it } from 'vitest';
import { parseSpanishTimePhrase } from '../i18n/timeParsing.es';

describe('hora-espanola timeParsing.es', () => {
  it('parses conversational and numeric phrases as equal time', () => {
    expect(parseSpanishTimePhrase('Son las tres y cuarto')).toEqual({ hours: 3, minutes: 15, seconds: 0 });
    expect(parseSpanishTimePhrase('Las tres y quince')).toEqual({ hours: 3, minutes: 15, seconds: 0 });
  });

  it('parses menos phrases', () => {
    expect(parseSpanishTimePhrase('Son las cuatro menos diez')).toEqual({ hours: 3, minutes: 50, seconds: 0 });
  });
});

