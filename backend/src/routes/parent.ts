/**
 * Parent Routes
 * Handles parent-specific operations like consent management
 */

import { Router, Request, Response } from 'express';
import { User } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { firebaseAdmin, auth as firebaseAuth } from '../config/firebase-admin';
import { Op } from 'sequelize';
import rateLimit from 'express-rate-limit';
import { PendingConsent } from '../models';
import { sequelize } from '../config/database';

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

// In-memory consent storage for FTUE (before Firebase sign-in)
// In production, this should be stored in Redis or a separate DB table
interface PendingConsentData {
  consent: unknown;
  acceptedAt: string;
  createdAt: Date;
  firebaseUid?: string;
  email?: string;
  displayName?: string;
  role?: 'parent' | 'teacher'; // Role from FTUE flow
}

const pendingConsents = new Map<string, PendingConsentData>();

/**
 * Helper function to get pending consent data by firebase_uid
 * Used by /users/me to get email from FTUE when creating new user
 */
export function getPendingConsentByFirebaseUid(firebaseUid: string): { email?: string; displayName?: string; role?: string } | null {
  for (const [email, data] of pendingConsents.entries()) {
    if (data.firebaseUid === firebaseUid) {
      return { email, displayName: data.displayName, role: data.role };
    }
  }
  return null;
}

/**
 * POST /api/v1/parent/consent - Save parent consent settings
 * This endpoint can be called without full auth (skipAuth) during FTUE
 * to capture parent email and consent before Firebase sign-in is complete.
 *
 * If firebase_uid is provided, we'll also update the user's email in the DB.
 */
router.post('/consent', asyncHandler(async (req: Request, res: Response) => {
  const { email, consent, acceptedAt, firebase_uid, displayName } = req.body;

  if (!email || typeof email !== 'string') {
    throw ApiError.badRequest('Email is required');
  }

  if (!consent || typeof consent !== 'object') {
    throw ApiError.badRequest('Consent settings are required');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedDisplayName = displayName?.trim() || undefined;
  console.info('[parent/consent] Saving consent for email:', normalizedEmail, 'displayName:', normalizedDisplayName, 'firebase_uid:', firebase_uid || 'not provided');

  // If firebase_uid is provided, find or CREATE the user
  if (firebase_uid && typeof firebase_uid === 'string') {
    let userByUid = await User.findOne({ where: { firebase_uid } });

    if (userByUid) {
      // User exists with this firebase_uid - update their email, display_name, normalized_email, and role
      const updates: Record<string, string> = {};
      if (!userByUid.email || userByUid.email !== normalizedEmail) {
        updates.email = normalizedEmail;
        updates.normalized_email = normalizedEmail;
      }
      if (normalizedDisplayName && (!userByUid.display_name || userByUid.display_name === 'User' || userByUid.display_name === 'parent' || userByUid.display_name === 'Parent')) {
        updates.display_name = normalizedDisplayName;
      }
      if (userByUid.role !== 'parent') {
        updates.role = 'parent';
      }

      if (Object.keys(updates).length > 0) {
        await userByUid.update(updates);
        console.info('[parent/consent] Updated user for firebase_uid:', firebase_uid, 'updates:', updates);
      }

      res.json({
        success: true,
        userId: userByUid.id,
        email: normalizedEmail,
        displayName: normalizedDisplayName,
        role: 'parent',
        acceptedAt: acceptedAt || new Date().toISOString(),
        source: 'updated_user',
      });
      return;
    } else {
      // User doesn't exist - CREATE the user now (this is the canonical path for parent FTUE)
      console.info('[parent/consent] Creating new user for firebase_uid:', firebase_uid, 'email:', normalizedEmail, 'displayName:', normalizedDisplayName);
      userByUid = await User.create({
        firebase_uid,
        email: normalizedEmail,
        normalized_email: normalizedEmail,
        display_name: normalizedDisplayName || 'Parent',
        role: 'parent',
        avatar: '👪',
        language: 'en',
      } as any);

      // Also store in pending consents for any other code that might check
      pendingConsents.set(normalizedEmail, {
        consent,
        acceptedAt: acceptedAt || new Date().toISOString(),
        createdAt: new Date(),
        firebaseUid: firebase_uid,
        email: normalizedEmail,
        displayName: normalizedDisplayName,
        role: 'parent',
      });

      res.json({
        success: true,
        userId: userByUid.id,
        email: normalizedEmail,
        displayName: normalizedDisplayName,
        role: 'parent',
        acceptedAt: acceptedAt || new Date().toISOString(),
        source: 'created_user',
      });
      return;
    }
  }

  // Check if a user with this email already exists (no firebase_uid provided)
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });

  if (existingUser) {
    // Update role to parent if not already
    if (existingUser.role !== 'parent') {
      await existingUser.update({ role: 'parent' });
    }
    // Update display_name if provided and not set properly
    if (normalizedDisplayName && (!existingUser.display_name || existingUser.display_name === 'User' || existingUser.display_name === 'parent')) {
      await existingUser.update({ display_name: normalizedDisplayName });
    }
    console.info('[parent/consent] Found existing user for email:', normalizedEmail, 'id:', existingUser.id);
    res.json({
      success: true,
      userId: existingUser.id,
      email: existingUser.email,
      role: 'parent',
      acceptedAt: acceptedAt || new Date().toISOString(),
      source: 'existing_user',
    });
    return;
  }

  // No firebase_uid and no existing user - store consent in pending storage
  pendingConsents.set(normalizedEmail, {
    consent,
    acceptedAt: acceptedAt || new Date().toISOString(),
    createdAt: new Date(),
    firebaseUid: firebase_uid,
    email: normalizedEmail,
    displayName: normalizedDisplayName,
    role: 'parent', // Store role in pending consent
  });

  console.info('[parent/consent] Stored pending consent for email:', normalizedEmail, 'with firebase_uid:', firebase_uid || 'none');

  // Clean up old pending consents (older than 24 hours)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  for (const [key, value] of pendingConsents.entries()) {
    if (value.createdAt < oneDayAgo) {
      pendingConsents.delete(key);
    }
  }

  res.json({
    success: true,
    email: normalizedEmail,
    acceptedAt: acceptedAt || new Date().toISOString(),
    source: 'pending',
    message: 'Consent stored. Will be linked to your account when you complete sign-in.',
  });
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

  // Check pending consents
  const pending = pendingConsents.get(normalizedEmail);
  if (pending) {
    res.json({
      exists: false,
      email: normalizedEmail,
      hasPendingConsent: true,
      acceptedAt: pending.acceptedAt,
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
  const phone = typeof req.query.phone === 'string' && req.query.phone.trim() ? req.query.phone.replace(/[\s()\-]/g, '') : null;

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
    const normalizedPhone = phone.replace(/[\s()\-]/g, '');
    user = await User.findOne({ where: { [Op.or]: [{ normalized_phone: normalizedPhone }, { phone: normalizedPhone }] } });
    if (user) {
      res.json({ exists: true, source: 'user', userId: user.id, hasPendingConsent: false, nextAction: 'sign_in' });
      return;
    }
  }

  // 2) Check pending consents
  if (email) {
    const pending = pendingConsents.get(email);
    if (pending) {
      res.json({ exists: false, source: 'pending', hasPendingConsent: true, acceptedAt: pending.acceptedAt });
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
      } catch (err) {
        // getUserByEmail throws if not found
        // console.debug('[parent/check] firebase getUserByEmail not found', err);
      }
    }

    if (phone) {
      try {
        const fbUser = await firebaseAuth.getUserByPhoneNumber(phone);
        if (fbUser) {
          res.json({ exists: true, source: 'firebase', userId: null, hasPendingConsent: false, nextAction: 'sign_in' });
          return;
        }
      } catch (err) {
        // not found
      }
    }
  } catch (err) {
    console.warn('[parent/check] Firebase auth check failed', err);
  }

  // 4) Optionally: check Firestore users collection if available (skip if not configured)
  try {
    const admin = firebaseAdmin;
    if (admin) {
      // Some firebase-admin builds expose firestore as a function, others expose an initialized
      // firestore instance. Avoid checking a function's truthiness directly (TS2774). Use
      // typeof checks and a safe try/catch when attempting to obtain the firestore instance.
      let db: any = null;
      try {
        if (typeof (admin as any).firestore === 'function') {
          db = (admin as any).firestore();
        } else if ((admin as any).firestore) {
          db = (admin as any).firestore;
        }
      } catch (e) {
        db = null;
      }

      if (db) {
        if (email) {
          const usersRef = db.collection('users');
          const q = usersRef.where('emailOrPhone', '==', email).limit(1);
          const snap = await q.get();
          if (!snap.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
            return;
          }
          // also check 'email' field
          const q2 = usersRef.where('email', '==', email).limit(1);
          const snap2 = await q2.get();
          if (!snap2.empty) {
            res.json({ exists: true, source: 'firestore', userId: null, hasPendingConsent: false, nextAction: 'sign_in', prefillEmail: email });
            return;
          }
        }
        if (phone) {
          const usersRef = db.collection('users');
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
router.post('/link-pending', asyncHandler(async (req: Request, res: Response) => {
  // authMiddleware should populate req.user — ensure it exists
  const firebaseUser = (req as any).user;
  if (!firebaseUser || !firebaseUser.uid) {
    throw ApiError.unauthorized();
  }

  const { email } = req.body as { email?: string };
  const normalizedEmail = email && typeof email === 'string' ? email.toLowerCase().trim() : (firebaseUser.email ? (firebaseUser.email as string).toLowerCase().trim() : null);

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
        // Create new user
        console.debug('[parent/link-pending] creating new user for uid=', firebaseUser.uid, 'email=', firebaseUser.email ?? normalizedEmail);
        user = await User.create({
          firebase_uid: firebaseUser.uid,
          email: firebaseUser.email ?? normalizedEmail,
          normalized_email: (firebaseUser.email ?? normalizedEmail)?.toLowerCase().trim(),
          display_name: firebaseUser.name ?? null,
          role: 'parent'
        } as any, { transaction });
        console.debug('[parent/link-pending] created user id=', user.id);
      }
    }

    // Save consent - here we could insert into a user_consents table; for now, update user or log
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

  // Fallback to in-memory (back-compat)
  const pendingInMem = pendingConsents.get(normalizedEmail);
  if (pendingInMem) {
    pendingConsents.delete(normalizedEmail);
    return { consent: pendingInMem.consent, acceptedAt: pendingInMem.acceptedAt };
  }

  return null;
}

export default router;
