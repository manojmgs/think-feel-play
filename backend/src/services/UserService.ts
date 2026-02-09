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
   * 5. Fallback: 'User'
   *
   * NEVER returns 'Parent' or 'parent'
   */
  private static resolveDisplayName(sources: DisplayNameSources): string {
    const {
      pendingConsentDisplayName,
      providedDisplayName,
      firebaseDisplayName,
      email
    } = sources;

    // Priority 1: Pending consent (FTUE input)
    if (pendingConsentDisplayName && pendingConsentDisplayName.trim()) {
      const trimmed = pendingConsentDisplayName.trim();
      if (trimmed.toLowerCase() !== 'parent' && trimmed !== 'Parent') {
        return trimmed;
      }
    }

    // Priority 2: Provided display name
    if (providedDisplayName && providedDisplayName.trim()) {
      const trimmed = providedDisplayName.trim();
      if (trimmed.toLowerCase() !== 'parent' && trimmed !== 'Parent') {
        return trimmed;
      }
    }

    // Priority 3: Firebase display name (if meaningful)
    if (firebaseDisplayName && firebaseDisplayName.trim()) {
      const trimmed = firebaseDisplayName.trim();
      if (trimmed.toLowerCase() !== 'parent' && trimmed !== 'Parent' && trimmed !== 'User') {
        return trimmed;
      }
    }

    // Priority 4: Email prefix
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0];
      if (prefix && prefix.trim()) {
        return prefix.trim();
      }
    }

    // Priority 5: Fallback
    return 'User';
  }

  /**
   * Find or create a user with proper display name resolution
   */
  static async findOrCreateUser(params: CreateUserParams, pendingConsentData?: {
    displayName?: string | null;
    email?: string | null;
  }): Promise<User> {
    const { firebaseUid, email, displayName, role, avatar, language } = params;

    if (!firebaseUid) {
      throw ApiError.badRequest('firebase_uid is required');
    }

    console.info('[UserService] findOrCreateUser', {
      firebaseUid,
      email,
      displayName,
      pendingDisplayName: pendingConsentData?.displayName,
      role
    });

    // Check if user exists
    let user = await User.findOne({ where: { firebase_uid: firebaseUid } });

    const normalizedEmail = email?.toLowerCase().trim() || null;

    // Resolve display name from all sources
    const finalDisplayName = this.resolveDisplayName({
      pendingConsentDisplayName: pendingConsentData?.displayName,
      providedDisplayName: displayName,
      firebaseDisplayName: displayName,
      email: normalizedEmail || pendingConsentData?.email || undefined
    });

    if (user) {
      // User exists - update if needed
      const updates: Partial<User> = {};

      // Update email if provided and different
      if (normalizedEmail && (!user.email || user.email !== normalizedEmail)) {
        updates.email = normalizedEmail;
        (updates as Record<string, string>).normalized_email = normalizedEmail;
      }

      // Update display name if current one is generic or missing
      const currentDisplayName = user.display_name || '';
      const isGenericName = !currentDisplayName ||
                           currentDisplayName.toLowerCase() === 'parent' ||
                           currentDisplayName === 'User' ||
                           currentDisplayName === 'user';

      if (isGenericName && finalDisplayName !== 'User') {
        updates.display_name = finalDisplayName;
      }

      // Update role if needed
      if (role && user.role !== role) {
        (updates as Record<string, string>).role = role;
      }

      if (Object.keys(updates).length > 0) {
        await user.update(updates);
        console.info('[UserService] Updated existing user', {
          userId: user.id,
          updates
        });
      }

      return user;
    }

    // User doesn't exist - create new
    console.info('[UserService] Creating new user', {
      firebaseUid,
      email: normalizedEmail,
      displayName: finalDisplayName,
      role
    });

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

      console.info('[UserService] Created user successfully', {
        userId: user.id,
        displayName: finalDisplayName,
        role
      });

      return user;
    } catch (createError: unknown) {
      const errorName = createError && typeof createError === 'object' && 'name' in createError ? (createError as { name: string }).name : '';
      console.error('[UserService] Failed to create user:', createError instanceof Error ? createError.message : String(createError));

      // Handle race condition - another request might have created the user
      if (errorName === 'SequelizeUniqueConstraintError') {
        user = await User.findOne({ where: { firebase_uid: firebaseUid } });
        if (user) {
          console.info('[UserService] User created by concurrent request, using existing');
          return user;
        }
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

