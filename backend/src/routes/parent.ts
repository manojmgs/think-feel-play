/**
 * Parent Routes
 * Handles parent-specific operations like consent management
 */

import { Router, Request, Response } from 'express';
import { User } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';

const router = Router();

// In-memory consent storage for FTUE (before Firebase sign-in)
// In production, this should be stored in Redis or a separate DB table
const pendingConsents = new Map<string, { consent: unknown; acceptedAt: string; createdAt: Date; firebaseUid?: string }>();

/**
 * POST /api/v1/parent/consent - Save parent consent settings
 * This endpoint can be called without full auth (skipAuth) during FTUE
 * to capture parent email and consent before Firebase sign-in is complete.
 *
 * If firebase_uid is provided, we'll also update the user's email in the DB.
 */
router.post('/consent', asyncHandler(async (req: Request, res: Response) => {
  const { email, consent, acceptedAt, firebase_uid } = req.body;

  if (!email || typeof email !== 'string') {
    throw ApiError.badRequest('Email is required');
  }

  if (!consent || typeof consent !== 'object') {
    throw ApiError.badRequest('Consent settings are required');
  }

  const normalizedEmail = email.toLowerCase().trim();
  console.info('[parent/consent] Saving consent for email:', normalizedEmail, 'firebase_uid:', firebase_uid || 'not provided');

  // If firebase_uid is provided, try to update the existing user's email
  if (firebase_uid && typeof firebase_uid === 'string') {
    const userByUid = await User.findOne({ where: { firebase_uid } });

    if (userByUid) {
      // User exists with this firebase_uid - update their email if not set
      if (!userByUid.email || userByUid.email !== normalizedEmail) {
        await userByUid.update({ email: normalizedEmail });
        console.info('[parent/consent] Updated user email for firebase_uid:', firebase_uid, 'email:', normalizedEmail);
      }

      res.json({
        success: true,
        userId: userByUid.id,
        email: normalizedEmail,
        acceptedAt: acceptedAt || new Date().toISOString(),
        source: 'updated_user',
      });
      return;
    }
  }

  // Check if a user with this email already exists
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });

  if (existingUser) {
    console.info('[parent/consent] Found existing user for email:', normalizedEmail, 'id:', existingUser.id);
    res.json({
      success: true,
      userId: existingUser.id,
      email: existingUser.email,
      acceptedAt: acceptedAt || new Date().toISOString(),
      source: 'existing_user',
    });
    return;
  }

  // User doesn't exist yet - store consent in pending storage with firebase_uid if provided
  pendingConsents.set(normalizedEmail, {
    consent,
    acceptedAt: acceptedAt || new Date().toISOString(),
    createdAt: new Date(),
    firebaseUid: firebase_uid,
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
 * Helper function to get and consume pending consent (called when user signs in)
 * This is exported for use by the users route when creating a new user
 */
export function getPendingConsent(email: string): { consent: unknown; acceptedAt: string } | null {
  const normalizedEmail = email.toLowerCase().trim();
  const pending = pendingConsents.get(normalizedEmail);
  if (pending) {
    pendingConsents.delete(normalizedEmail); // Consume it
    return { consent: pending.consent, acceptedAt: pending.acceptedAt };
  }
  return null;
}

export default router;
