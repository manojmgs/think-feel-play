import { Router, Request, Response } from 'express';
import { PendingConsent } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';

const router = Router();

// Helper to normalize email
function normalizeEmail(email?: string | null): string | null {
  if (!email) return null;
  return email.trim().toLowerCase();
}

// POST /api/v1/pending/consent
// Body: { email, phone?, consent, acceptedAt? }
router.post('/consent', asyncHandler(async (req: Request, res: Response) => {
  const { email, phone, consent, acceptedAt } = req.body;

  if (!email || typeof email !== 'string') {
    throw ApiError.badRequest('Email is required');
  }

  if (!consent || typeof consent !== 'object') {
    throw ApiError.badRequest('Consent object is required');
  }

  const normalizedEmail = normalizeEmail(email)!;
  const normalizedPhone = phone && typeof phone === 'string' ? phone.replace(/[\s()\-]/g, '') : null;

  // TTL 48 hours
  const ttlHours = 48;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

  // Upsert: if an unconsumed pending exists for the email, update it; otherwise create
  let pending = await PendingConsent.findOne({ where: { normalized_email: normalizedEmail, consumed: false } });
  if (pending) {
    pending.consent_json = consent;
    pending.contact_phone = normalizedPhone;
    pending.accepted_at = acceptedAt ? new Date(acceptedAt) : now;
    pending.expires_at = expiresAt;
    await pending.save();
  } else {
    pending = await PendingConsent.create({
      normalized_email: normalizedEmail,
      contact_phone: normalizedPhone,
      consent_json: consent,
      accepted_at: acceptedAt ? new Date(acceptedAt) : now,
      expires_at: expiresAt,
      consumed: false
    } as any);
  }

  res.json({ success: true, expiresAt: pending.expires_at });
}));

export default router;
