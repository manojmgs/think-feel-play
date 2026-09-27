import { describe, it, expect } from 'vitest';
import { audioAssetId, scriptWordCount } from '../engine/audioAsset';

const line = (speakerId: string, text: string) => ({ speakerId, text });

describe('audioAssetId (C3)', () => {
  it('is deterministic and namespaced by variety', () => {
    const script = [line('lucia', 'Mi mochila es roja.')];
    expect(audioAssetId('es-ES', script)).toBe(audioAssetId('es-ES', script));
    expect(audioAssetId('es-ES', script)).toMatch(/^es-ES\/[0-9a-f]{8}$/);
  });

  it('changes when the text, the speaker or the line order changes', () => {
    const base = audioAssetId('es-ES', [line('lucia', 'Hola'), line('bee', 'Adiós')]);
    expect(audioAssetId('es-ES', [line('lucia', 'Hola.'), line('bee', 'Adiós')])).not.toBe(base);
    expect(audioAssetId('es-ES', [line('abuela', 'Hola'), line('bee', 'Adiós')])).not.toBe(base);
    expect(audioAssetId('es-ES', [line('bee', 'Adiós'), line('lucia', 'Hola')])).not.toBe(base);
  });

  it('ignores surrounding whitespace and Unicode composition differences', () => {
    const composed = audioAssetId('es-ES', [line('bee', 'canción')]);
    const decomposed = audioAssetId('es-ES', [line('bee', ' cancio\u0301n ')]);
    expect(decomposed).toBe(composed);
  });
});

describe('scriptWordCount', () => {
  it('counts words across lines', () => {
    expect(scriptWordCount([line('bee', 'Hola, ¿qué tal?'), line('lucia', ' Muy bien ')])).toBe(5);
    expect(scriptWordCount([])).toBe(0);
  });
});
