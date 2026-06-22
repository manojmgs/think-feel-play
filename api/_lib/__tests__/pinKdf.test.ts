import { describe, it, expect } from 'vitest';
import { hashSecret, verifySecret } from '../pinKdf';

describe('pinKdf (edge-native PBKDF2)', () => {
  it('produces the documented hash format', async () => {
    const hash = await hashSecret('9825');
    const parts = hash.split('$');
    expect(parts).toHaveLength(4);
    expect(parts[0]).toBe('pbkdf2-sha256');
    expect(Number(parts[1])).toBeGreaterThan(0);
    expect(parts[2].length).toBeGreaterThan(0);
    expect(parts[3].length).toBeGreaterThan(0);
  });

  it('uses a fresh random salt per hash', async () => {
    const a = await hashSecret('9825');
    const b = await hashSecret('9825');
    expect(a).not.toBe(b);
  });

  it('verifies a correct secret', async () => {
    const hash = await hashSecret('9825');
    await expect(verifySecret('9825', hash)).resolves.toBe(true);
  });

  it('rejects an incorrect secret', async () => {
    const hash = await hashSecret('9825');
    await expect(verifySecret('0000', hash)).resolves.toBe(false);
  });

  it('rejects a malformed stored value', async () => {
    await expect(verifySecret('9825', 'not-a-valid-hash')).resolves.toBe(false);
    await expect(verifySecret('9825', '')).resolves.toBe(false);
    await expect(verifySecret('9825', 'bcrypt$12$abc$def')).resolves.toBe(false);
  });

  it('rejects a tampered iteration count', async () => {
    const hash = await hashSecret('9825');
    const [, , salt, digest] = hash.split('$');
    await expect(verifySecret('9825', `pbkdf2-sha256$0$${salt}$${digest}`)).resolves.toBe(false);
  });
});
