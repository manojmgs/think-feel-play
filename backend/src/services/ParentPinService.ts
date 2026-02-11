/**
 * Parent PIN Service - Backend
 *
 * Handles:
 * - Saving PIN to database (KDF only)
 * - Verifying PIN (KDF)
 * - Rate limiting (handled at route layer)
 */

import User from '../models/User';
import { hashSecret, verifySecret } from './kdf';

function validatePin(pin: string): void {
  if (!pin || !/^\d{4}$/.test(pin)) {
    throw new Error('PIN must be 4 digits');
  }
}

/**
 * Save parent PIN to database (stores only KDF)
 */
export async function saveParentPin(userId: number, pin: string): Promise<void> {
  validatePin(pin);

  const kdf = await hashSecret(pin);

  await User.update(
    {
      parent_pin: null, // never store plaintext
      parent_pin_hash: null, // deprecate fast hash
      parent_pin_kdf: kdf,
      parent_pin_set_at: new Date(),
    },
    {
      where: { id: userId },
    }
  );

  console.info('[ParentPinService] PIN saved (KDF) for user:', { userId });
}

/**
 * Verify parent PIN (KDF)
 */
export async function verifyParentPin(userId: number, candidatePin: string): Promise<boolean> {
  validatePin(candidatePin);

  const user = await User.findByPk(userId);

  if (!user) {
    console.warn('[ParentPinService] User not found:', userId);
    return false;
  }

  // Preferred: KDF
  if (user.parent_pin_kdf) {
    const ok = await verifySecret(candidatePin, user.parent_pin_kdf);
    if (!ok) console.warn('[ParentPinService] PIN verification failed for user:', userId);
    return ok;
  }

  // Legacy fallback (avoid breaking existing DB records during rollout)
  if (user.parent_pin) {
    const ok = user.parent_pin === candidatePin;
    if (!ok) console.warn('[ParentPinService] PIN verification failed (legacy) for user:', userId);
    return ok;
  }

  console.warn('[ParentPinService] PIN not set for user:', userId);
  return false;
}

/**
 * Check if parent has PIN set
 */
export async function isParentPinSet(userId: number): Promise<boolean> {
  const user = await User.findByPk(userId);
  return !!user?.parent_pin_kdf || !!user?.parent_pin;
}

/**
 * Return safe status metadata for multi-device sync.
 */
export async function getParentPinStatus(userId: number): Promise<{ isPinSet: boolean; pinSetAt: Date | null }> {
  const user = await User.findByPk(userId);
  const isPinSet = !!user?.parent_pin_kdf || !!user?.parent_pin;
  return { isPinSet, pinSetAt: (user?.parent_pin_set_at as Date | null) || null };
}

/**
 * Reset parent PIN to new value
 */
export async function resetParentPin(userId: number, newPin: string): Promise<void> {
  return saveParentPin(userId, newPin);
}

/**
 * Get legacy PIN hash for cloud sync (deprecated).
 *
 * NOTE: This remains only for backwards compatibility. New clients should not use this.
 */
export async function getParentPinHash(userId: number): Promise<string | null> {
  const user = await User.findByPk(userId);
  return user?.parent_pin_hash || null;
}

/**
 * Clear parent PIN
 */
export async function clearParentPin(userId: number): Promise<void> {
  await User.update(
    {
      parent_pin: null,
      parent_pin_hash: null,
      parent_pin_kdf: null,
      parent_pin_set_at: null,
    },
    {
      where: { id: userId },
    }
  );

  console.info('[ParentPinService] PIN cleared for user:', { userId });
}
