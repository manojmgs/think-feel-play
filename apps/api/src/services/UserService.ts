/**
 * UserService - Centralized user management
 *
 * Single source of truth for user creation and updates.
 * Handles display name resolution, email normalization, and role assignment.
 */

import { User } from '../models';
import { ApiError } from '../middleware/errorHandler';

interface CreateUserParams {
  firebaseUid: string;
  email?: string | null;
  displayName?: string | null;
  /**
   * Firebase display name (auth provider profile). Optional.
   * IMPORTANT: must never be treated as authoritative compared to user-entered FTUE name,
   * but it is a valid fallback if it's non-generic.
   */
  firebaseDisplayName?: string | null;
  role: 'parent' | 'teacher' | 'admin' | 'guest';
  avatar?: string;
  language?: string;
}

interface DisplayNameSources {
  pendingConsentDisplayName?: string | null;
  providedDisplayName?: string | null;
  firebaseDisplayName?: string | null;
  email?: string | null;
}

export class UserService {
  /**
   * Resolve display name from multiple sources with priority order:
   * 1. FTUE/pending consent display name (user explicitly entered)
   * 2. Provided display name
   * 3. Firebase display name (if not generic)
   * 4. Email prefix (before @)
   * 5. Fallback: NEVER REACHED (we require display name in FTUE)
   *
   * NEVER returns 'Parent' or 'parent' or 'User'
   */
  private static resolveDisplayName(sources: DisplayNameSources): string | null {
    const {
      pendingConsentDisplayName,
      providedDisplayName,
      firebaseDisplayName,
      email
    } = sources;

    const isGeneric = (v?: string | null): boolean => {
      const t = (v || '').trim();
      if (!t) return true;
      const lower = t.toLowerCase();
      return lower === 'parent' || lower === 'user' || lower === 'guest' || lower === 'player';
    };

    // Priority 1: Pending consent (FTUE input) - PRIMARY SOURCE
    if (!isGeneric(pendingConsentDisplayName)) {
      return pendingConsentDisplayName!.trim();
    }

    // Priority 2: Provided display name (caller)
    if (!isGeneric(providedDisplayName)) {
      return providedDisplayName!.trim();
    }

    // Priority 3: Firebase display name (if meaningful)
    if (!isGeneric(firebaseDisplayName)) {
      return firebaseDisplayName!.trim();
    }

    // Priority 4: Email prefix
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0];
      if (prefix && prefix.trim()) {
        const cleaned = prefix.trim();
        return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      }
    }

    // No safe name available
    return null;
  }

  /**
   * Find or create a user with proper display name resolution
   */
  static async findOrCreateUser(params: CreateUserParams, pendingConsentData?: {
    displayName?: string | null;
    email?: string | null;
  }): Promise<User> {
    const { firebaseUid, email, displayName, firebaseDisplayName, role, avatar, language } = params;

    if (!firebaseUid) {
      throw ApiError.badRequest('firebase_uid is required');
    }

    // Check if user exists
    let user = await User.findOne({ where: { firebase_uid: firebaseUid } });

    const normalizedEmail = email?.toLowerCase().trim() || null;

    // Resolve display name from all sources
    const resolved = this.resolveDisplayName({
      pendingConsentDisplayName: pendingConsentData?.displayName,
      providedDisplayName: displayName,
      firebaseDisplayName,
      email: normalizedEmail || pendingConsentData?.email || undefined
    });

    // Ensure it is never an email address in storage
    const toSafeDisplayName = (name: string | null): string | null => {
      if (!name) return null;
      const trimmed = name.trim();
      if (!trimmed) return null;
      if (trimmed.includes('@')) {
        const username = trimmed.split('@')[0];
        const u = username.trim();
        if (!u) return null;
        return u.charAt(0).toUpperCase() + u.slice(1);
      }
      return trimmed;
    };

    const finalDisplayName = toSafeDisplayName(resolved);

    console.info('[UserService] Resolved displayName:', finalDisplayName, {
      fromPendingConsent: pendingConsentData?.displayName,
      fromProvided: displayName,
      fromFirebase: firebaseDisplayName,
      fromEmail: normalizedEmail
    });

    if (user) {
      // User exists - update if needed
      const updates: Partial<User> = {};

      if (normalizedEmail && (!user.email || user.email !== normalizedEmail)) {
        updates.email = normalizedEmail;
        (updates as Record<string, string>).normalized_email = normalizedEmail;
      }

      const currentDisplayName = user.display_name || '';
      const isEmailFormat = currentDisplayName.includes('@');
      const isGenericName = !currentDisplayName ||
        currentDisplayName.toLowerCase() === 'parent' ||
        currentDisplayName.toLowerCase() === 'user' ||
        currentDisplayName.toLowerCase() === 'guest' ||
        currentDisplayName.toLowerCase() === 'player' ||
        isEmailFormat;

      if (isGenericName && finalDisplayName) {
        updates.display_name = finalDisplayName;
        console.info('[UserService] Updating display_name from', currentDisplayName, 'to', finalDisplayName);
      }

      if (role && user.role !== role) {
        (updates as Record<string, string>).role = role;
      }

      if (Object.keys(updates).length > 0) {
        await user.update(updates);
      }

      return user;
    }

    // User doesn't exist - create new
    // Architectural constraint: Do not create a DB user without a meaningful display name.
    // This prevents persisting generic placeholders like "Parent" which later become hard to reconcile.
    if (!finalDisplayName) {
      throw ApiError.badRequest('displayName is required to create a user');
    }

    try {
      user = await User.create({
        firebase_uid: firebaseUid,
        email: normalizedEmail,
        normalized_email: normalizedEmail,
        display_name: finalDisplayName,
        role,
        avatar: avatar || '👤',
        language: language || 'en',
      } as Partial<User>);

      return user;
    } catch (createError: unknown) {
      const errorName = createError && typeof createError === 'object' && 'name' in createError ? (createError as { name: string }).name : '';

      if (errorName === 'SequelizeUniqueConstraintError') {
        user = await User.findOne({ where: { firebase_uid: firebaseUid } });
        if (user) return user;
      }

      throw ApiError.internal('Failed to create user');
    }
  }

  /**
   * Update user display name (e.g., when user updates profile)
   */
  static async updateDisplayName(firebaseUid: string, displayName: string): Promise<User> {
    const user = await User.findOne({ where: { firebase_uid: firebaseUid } });

    if (!user) {
      throw ApiError.notFound('User');
    }

    const trimmed = displayName.trim();
    if (!trimmed) {
      throw ApiError.badRequest('Display name cannot be empty');
    }

    await user.update({ display_name: trimmed });

    console.info('[UserService] Updated user display name', {
      userId: user.id,
      oldName: user.display_name,
      newName: trimmed
    });

    return user;
  }
}

