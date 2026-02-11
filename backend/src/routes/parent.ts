/**
 * Parent Routes
 * Handles parent-specific operations like consent management
 */

import { Router, Request, Response } from 'express';
import { User, PendingConsent, ParentConsent } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { authMiddleware, requireVerifiedEmail } from '../middleware/authMiddleware';
import { firebaseAdmin, auth as firebaseAuth } from '../config/firebase-admin';
import { Op } from 'sequelize';
import rateLimit from 'express-rate-limit';
import { sequelize } from '../config/database';
import { UserService } from '../services/UserService';

const router = Router();

// Basic rate limiter for public parent-check endpoint to mitigate enumeration abuse
const parentCheckLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 60, // limit each IP to 60 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});

/**
 * POST /api/v1/parent/consent - Save parent consent settings
 * This endpoint can be called without full auth (skipAuth) during FTUE
 * to capture parent email and consent before Firebase sign-in is complete.
 *
 * If firebase_uid is provided, we'll also update the user's email in the DB.
 */
router.post('/consent', authMiddleware, requireVerifiedEmail(), asyncHandler(async (req: Request, res: Response) => {
  const { email, consent, acceptedAt, firebase_uid, displayName, policyVersion, language } = req.body;

  // Require auth: COPPA/GDPR auditability requires tying consent to an authenticated account.
  const firebaseUser = (req as unknown as { user?: unknown }).user as null | { uid?: string; email?: string | null };
  const effectiveUid = (firebase_uid && typeof firebase_uid === 'string' ? firebase_uid : firebaseUser?.uid) || null;
  if (!effectiveUid) {
    throw ApiError.unauthorized('Authentication required to save consent');
  }

  if (!email || typeof email !== 'string') {
    throw ApiError.badRequest('Email is required');
  }

  if (!consent || typeof consent !== 'object') {
    throw ApiError.badRequest('Consent settings are required');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedDisplayName = displayName?.trim() || undefined;

  // Find or create user by firebase uid (authoritative DB)
  if (effectiveUid) {
    let userByUid = await User.findOne({ where: { firebase_uid: effectiveUid } });

    // Best-effort: fetch provider profile name to avoid persisting placeholders like "Parent".
    let firebaseDisplayName: string | null = null;
    try {
      const record = await firebaseAuth.getUser(effectiveUid);
      firebaseDisplayName = record.displayName || null;
    } catch (e) {
      console.warn('[parent/consent] firebaseAuth.getUser failed (non-blocking). uid=', effectiveUid, e);
    }

    if (userByUid) {
      // User exists - update if needed
      const updates: Record<string, string> = {};
      if (!userByUid.email || userByUid.email !== normalizedEmail) {
        updates.email = normalizedEmail;
        updates.normalized_email = normalizedEmail;
      }

      // If the existing DB name is generic/missing, let UserService reconcile safely.
      // (We keep the local updates path for email/role, but avoid writing generic names here.)
      if (userByUid.role !== 'parent') {
        updates.role = 'parent';
      }

      if (Object.keys(updates).length > 0) {
        await userByUid.update(updates);
      }

      // Reconcile displayName through UserService (ensures firebaseDisplayName is considered)
      userByUid = await UserService.findOrCreateUser(
        {
          firebaseUid: effectiveUid,
          email: normalizedEmail,
          displayName: normalizedDisplayName || null,
          firebaseDisplayName,
          role: 'parent',
          avatar: '👪',
          language: 'en',
        },
        {
          displayName: normalizedDisplayName || null,
          email: normalizedEmail,
        }
      );

      // Persist consent row (MariaDB source of truth)
      await ParentConsent.create({
        user_id: userByUid.id as number,
        consent_json: consent,
        accepted_at: acceptedAt ? new Date(acceptedAt) : new Date(),
        policy_version: typeof policyVersion === 'string' ? policyVersion : null,
        language: typeof language === 'string' ? language : null,
        source: 'ftue',
      } as any);

      res.json({
        success: true,
        userId: userByUid.id,
        email: normalizedEmail,
        displayName: userByUid.display_name,
        role: 'parent',
        acceptedAt: acceptedAt || new Date().toISOString(),
        source: 'updated_user',
      });
      return;
    } else {
      // User doesn't exist - CREATE via UserService
      userByUid = await UserService.findOrCreateUser(
        {
          firebaseUid: effectiveUid,
          email: normalizedEmail,
          displayName: normalizedDisplayName || null,
          firebaseDisplayName,
          role: 'parent',
          avatar: '👪',
          language: 'en',
        },
        {
          displayName: normalizedDisplayName,
          email: normalizedEmail
        }
      );

      await ParentConsent.create({
        user_id: userByUid.id as number,
        consent_json: consent,
        accepted_at: acceptedAt ? new Date(acceptedAt) : new Date(),
        policy_version: typeof policyVersion === 'string' ? policyVersion : null,
        language: typeof language === 'string' ? language : null,
        source: 'ftue',
      } as any);

      res.json({
        success: true,
        userId: userByUid.id,
        email: normalizedEmail,
        displayName: userByUid.display_name,
        role: 'parent',
        acceptedAt: acceptedAt || new Date().toISOString(),
        source: 'created_user',
      });
      return;
    }
  }

  // If we got here, something is off (should have effectiveUid). Treat as unauthorized.
  throw ApiError.unauthorized('Authentication required to save consent');
}));

/**
 * GET /api/v1/parent/consent - Get parent consent status
 */
router.get('/consent', asyncHandler(async (req: Request, res: Response) => {
  const email = req.query.email as string;

  if (!email) {
    throw ApiError.badRequest('Email query parameter is required');
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Check if user exists
  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (user) {
    res.json({
      exists: true,
      userId: user.id,
      email: user.email,
      role: user.role,
      source: 'user',
    });
    return;
  }

  // Check pending consents in DB
  const pending = await PendingConsent.findOne({ where: { normalized_email: normalizedEmail, consumed: false } });
  if (pending) {
    res.json({
      exists: false,
      email: normalizedEmail,
      hasPendingConsent: true,
      acceptedAt: pending.accepted_at ? (pending.accepted_at as Date).toISOString() : null,
      source: 'pending',
    });
    return;
  }

  res.json({
    exists: false,
    email: normalizedEmail,
    hasPendingConsent: false,
  });
}));

/**
 * GET /api/v1/parent/check - Check if parent exists by email or phone
 * Query params: email (optional), phone (optional)
 */
router.get('/check', parentCheckLimiter, asyncHandler(async (req: Request, res: Response) => {
  const email = typeof req.query.email === 'string' && req.query.email.trim() ? req.query.email.toLowerCase().trim() : null;
  const phone = typeof req.query.phone === 'string' && req.query.phone.trim() ? req.query.phone.replace(/[\s()-]/g, '') : null;

  if (!email && !phone) {
    throw ApiError.badRequest('email or phone query parameter is required');
  }

  // 1) Check SQL users table (authoritative)
  let user = null;
  if (email) {
    const normalizedEmail = email.toLowerCase().trim();
    user = await User.findOne({ where: { [Op.or]: [{ normalized_email: normalizedEmail }, { email: normalizedEmail }] } });
    if (user) {
      res.json({ exists: true, source: 'user', userId: user.id, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
      return;
    }
  }

  if (phone) {
    const normalizedPhone = phone.replace(/[\s()-]/g, '');
    user = await User.findOne({ where: { [Op.or]: [{ normalized_phone: normalizedPhone }, { phone: normalizedPhone }] } });
    if (user) {
      res.json({ exists: true, source: 'user', userId: user.id, hasPendingConsent: false, nextAction: 'sign_in' });
      return;
    }
  }

  // 2) Check pending consents in DB
  if (email) {
    const pending = await PendingConsent.findOne({ where: { normalized_email: email, consumed: false } });
    if (pending) {
      res.json({ exists: false, source: 'pending', hasPendingConsent: true, acceptedAt: pending.accepted_at ? (pending.accepted_at as Date).toISOString() : null });
      return;
    }
  }
  if (phone) {
    // pendingConsents is keyed by email only in current design; skip phone pending check
  }

  // 3) Check Firebase Auth (treat Auth-only as existing)
  try {
    if (email) {
      try {
        const fbUser = await firebaseAuth.getUserByEmail(email);
        if (fbUser) {
          res.json({ exists: true, source: 'firebase', userId: null, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
          return;
        }
      } catch (_err) {
        // getUserByEmail throws if not found
      }
    }

    if (phone) {
      try {
        const fbUser = await firebaseAuth.getUserByPhoneNumber(phone);
        if (fbUser) {
          res.json({ exists: true, source: 'firebase', userId: null, hasPendingConsent: false, nextAction: 'sign_in' });
          return;
        }
      } catch (_err) {
        // not found
      }
    }
  } catch (_err) {
    console.warn('[parent/check] Firebase auth check failed', _err);
  }

  // 4) Optionally: check Firestore users collection if available (skip if not configured)
  try {
    const admin = firebaseAdmin;
    if (admin) {
      let db: unknown = null;
      try {
        const anyAdmin = admin as unknown as { firestore?: unknown };
        if (typeof anyAdmin.firestore === 'function') {
          db = (anyAdmin.firestore as () => unknown)();
        } else if (anyAdmin.firestore) {
          db = anyAdmin.firestore;
        }
      } catch (_e) {
        db = null;
      }

      const fs = db as unknown as { collection?: (name: string) => any };
      if (fs && typeof fs.collection === 'function') {
        if (email) {
          const usersRef = fs.collection('users');
          const q = usersRef.where('emailOrPhone', '==', email).limit(1);
          const snap = await q.get();
          if (!snap.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
            return;
          }
          const q2 = usersRef.where('email', '==', email).limit(1);
          const snap2 = await q2.get();
          if (!snap2.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
            return;
          }
        }
        if (phone) {
          const usersRef = fs.collection('users');
          const q = usersRef.where('emailOrPhone', '==', phone).limit(1);
          const snap = await q.get();
          if (!snap.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in' });
            return;
          }
          const q2 = usersRef.where('phone', '==', phone).limit(1);
          const snap2 = await q2.get();
          if (!snap2.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in' });
            return;
          }
        }
      }
    }
  } catch (err) {
    console.warn('[parent/check] Firestore lookup failed or not configured', err);
  }

  // Nothing found
  res.json({ exists: false, source: 'none', hasPendingConsent: false });
}));

/**
 * POST /api/v1/parent/link-pending - Authenticated endpoint to link pending consent to signed-in user
 */
router.post('/link-pending', authMiddleware, requireVerifiedEmail(), asyncHandler(async (req: Request, res: Response) => {
  // authMiddleware should populate req.user — ensure it exists
  const firebaseUser = (req as unknown as { user?: unknown }).user as null | { uid?: string; email?: string | null };
  if (!firebaseUser || !firebaseUser.uid) {
    throw ApiError.unauthorized();
  }

  const { email } = req.body as { email?: string };
  const normalizedEmail = email ? email.toLowerCase().trim() : (firebaseUser.email ? String(firebaseUser.email).toLowerCase().trim() : null);

  if (!normalizedEmail) {
    throw ApiError.badRequest('Email is required to link pending consent');
  }

  // Transactional linking
  const transaction = await sequelize.transaction();
  try {
    // Find pending consent in DB
    const pending = await PendingConsent.findOne({ where: { normalized_email: normalizedEmail, consumed: false }, transaction });
    if (!pending) {
      await transaction.rollback();
      res.json({ merged: false, reason: 'no_pending' });
      return;
    }

    // Find or create user by firebase_uid
    let user = await User.findOne({ where: { firebase_uid: firebaseUser.uid }, transaction });

    console.debug('[parent/link-pending] firebaseUser.uid=', firebaseUser.uid, 'found user by uid=', !!user);

    if (!user) {
      // Try find by email
      user = await User.findOne({ where: { normalized_email: normalizedEmail }, transaction });

      console.debug('[parent/link-pending] find by normalized_email=', normalizedEmail, 'found=', !!user, 'user_id=', user?.id);

      if (user) {
        // If user exists but has no firebase_uid, and token email matches, link
        if (!user.firebase_uid) {
          console.debug('[parent/link-pending] user has no firebase_uid, linking to', firebaseUser.uid);
          // Auto-link since token email is considered verified by Firebase
          await user.update({ firebase_uid: firebaseUser.uid }, { transaction });
          console.debug('[parent/link-pending] user updated firebase_uid=', firebaseUser.uid);
        } else if (user.firebase_uid !== firebaseUser.uid) {
          // Conflict
          console.debug('[parent/link-pending] conflict: user.firebase_uid=', user.firebase_uid, 'token.uid=', firebaseUser.uid);
          await transaction.rollback();
          res.json({ merged: false, reason: 'conflict', details: 'different_firebase_bound' });
          return;
        }
      } else {
        // Create new user via UserService (single point of truth)
        console.debug('[parent/link-pending] creating new user via UserService for uid=', firebaseUser.uid, 'email=', firebaseUser.email ?? normalizedEmail);

        // Commit the current transaction first because UserService doesn't accept a transaction.
        // This endpoint is best-effort; we keep linking semantics correct by consuming pending consent below.
        await transaction.commit();

        const created = await UserService.findOrCreateUser(
          {
            firebaseUid: firebaseUser.uid,
            email: (firebaseUser.email ?? normalizedEmail)?.toLowerCase().trim(),
            displayName: null,
            firebaseDisplayName: null,
            role: 'parent',
            avatar: '👪',
            language: 'en',
          },
          {
            displayName: null,
            email: (firebaseUser.email ?? normalizedEmail)?.toLowerCase().trim(),
          }
        );

        // Start a new transaction for consuming pending consent
        const tx2 = await sequelize.transaction();
        try {
          const pending2 = await PendingConsent.findOne({ where: { normalized_email: normalizedEmail, consumed: false }, transaction: tx2 });
          if (pending2) {
            pending2.consumed = true;
            pending2.consumed_at = new Date();
            pending2.consumed_by_user_id = created.id;
            await pending2.save({ transaction: tx2 });
          }
          await tx2.commit();
        } catch (e) {
          await tx2.rollback();
          console.warn('[parent/link-pending] failed to consume pending after user create (non-blocking)', e);
        }

        res.json({ merged: true, user: { id: created.id, firebase_uid: created.firebase_uid, email: created.email, display_name: created.display_name, role: created.role }, consumedAt: new Date().toISOString() });
        return;
      }
    }

    // Save consent - here we could insert into a user_consents table; for now, update user or log
    // Persist consent ledger row (MariaDB source of truth) from the pending consent record
    if (pending.consent_json && typeof pending.consent_json === 'object') {
      await ParentConsent.create({
        user_id: user.id as number,
        consent_json: pending.consent_json as unknown as Record<string, unknown>,
        accepted_at: pending.accepted_at ? new Date(pending.accepted_at as unknown as string) : new Date(),
        policy_version: null,
        language: null,
        source: 'pending_link',
      } as any, { transaction });
    }

    // Mark pending consumed
    pending.consumed = true;
    pending.consumed_at = new Date();
    pending.consumed_by_user_id = user.id;
    await pending.save({ transaction });

    await transaction.commit();

    res.json({ merged: true, user: { id: user.id, firebase_uid: user.firebase_uid, email: user.email, display_name: user.display_name, role: user.role }, consumedAt: pending.consumed_at });
    return;
  } catch (err) {
    await transaction.rollback();
    console.error('[parent/link-pending] Error linking pending consent', err);
    throw err;
  }
}));

/**
 * Helper function to get and consume pending consent (called when user signs in)
 * This is exported for use by the users route when creating a new user
 */
export async function getPendingConsent(email: string): Promise<{ consent: unknown; acceptedAt: string } | null> {
  const normalizedEmail = email.toLowerCase().trim();

  // First check DB
  try {
    const pending = await PendingConsent.findOne({ where: { normalized_email: normalizedEmail, consumed: false } });
    if (pending) {
      // consume it
      pending.consumed = true;
      pending.consumed_at = new Date();
      await pending.save();
      return { consent: pending.consent_json, acceptedAt: pending.accepted_at ? (pending.accepted_at as Date).toISOString() : new Date().toISOString() };
    }
  } catch (err) {
    console.warn('[parent/getPendingConsent] DB lookup failed', err);
  }


  return null;
}

export default router;
