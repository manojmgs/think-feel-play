/**
 * KDF utilities for low-entropy secrets (PINs, security answers).
 *
 * Design goals:
 * - Never store plaintext.
 * - Use a slow, salted hash (bcrypt) + server-side pepper.
 * - Provide constant-time compare through bcrypt.
 */

import bcrypt = require('bcryptjs');

const BCRYPT_COST = Number(process.env.PARENT_PIN_BCRYPT_COST || 12);

function getPepper(): string {
  // Pepper is optional for local dev/tests, but strongly recommended in production.
  return process.env.PARENT_PIN_PEPPER || '';
}

export async function hashSecret(secret: string): Promise<string> {
  const peppered = `${secret}${getPepper()}`;
  return bcrypt.hash(peppered, BCRYPT_COST);
}

export async function verifySecret(secret: string, hash: string): Promise<boolean> {
  const peppered = `${secret}${getPepper()}`;
  return bcrypt.compare(peppered, hash);
}
