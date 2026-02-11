/**
 * Parent PIN Routes
 *
 * Endpoints:
 * POST /api/v1/parent/pin - Set/update parent PIN
 * GET /api/v1/parent/pin/status - Check if PIN is set
 * POST /api/v1/parent/pin/verify - Verify PIN
 */

import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { authMiddleware, requireVerifiedEmail } from '../middleware/authMiddleware';
import { ApiError, asyncHandler } from '../middleware/errorHandler';
import * as ParentPinService from '../services/ParentPinService';
import * as ParentSecurityQuestionService from '../services/ParentSecurityQuestionService';
import * as ParentPinRecoveryService from '../services/ParentPinRecoveryService';

const router = Router();

// Stricter limiter for PIN verification operations (brute-force mitigation)
const pinVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many PIN attempts. Please try again later.' }
});

/**
 * Set or update parent PIN
 * POST /api/v1/parent/pin
 */
router.post(
  '/pin',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const finalUserId = (req.user as unknown as { id?: number } | undefined)?.id;
    if (!finalUserId) {
      throw ApiError.unauthorized('User ID not found');
    }

    const { pin } = req.body as { pin?: string };
    if (!pin || !/^\d{4}$/.test(pin)) {
      throw ApiError.badRequest('PIN must be 4 digits');
    }

    await ParentPinService.saveParentPin(finalUserId, pin);

    res.status(200).json({ success: true, message: 'Parent PIN set successfully' });
  })
);

/**
 * Check if parent PIN is set
 * GET /api/v1/parent/pin/status
 */
router.get(
  '/pin/status',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  // Mirror /profiles behavior: allow local QA when emulator/dev-bypass is enabled.
  (process.env.FIREBASE_USE_EMULATOR === 'true' || process.env.ALLOW_DEV_BYPASS === 'true')
    ? ((req, _res, next) => next())
    : requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) {
      throw ApiError.unauthorized('User ID not found');
    }

    const status = await ParentPinService.getParentPinStatus(dbUserId);

    res.status(200).json({
      isPinSet: status.isPinSet,
      pinSetAt: status.pinSetAt ? status.pinSetAt.toISOString() : null,
      message: status.isPinSet ? 'PIN is set' : 'PIN is not set'
    });
  })
);

/**
 * Verify parent PIN
 * POST /api/v1/parent/pin/verify
 */
router.post(
  '/pin/verify',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  pinVerifyLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) {
      throw ApiError.unauthorized('User ID not found');
    }

    const { pin } = req.body as { pin?: string };
    if (!pin || !/^\d{4}$/.test(pin)) {
      throw ApiError.badRequest('PIN must be 4 digits');
    }

    const isValid = await ParentPinService.verifyParentPin(dbUserId, pin);

    if (!isValid) {
      res.status(401).json({ success: false, message: 'Incorrect PIN' });
      return;
    }

    res.status(200).json({ success: true, message: 'PIN verified successfully' });
  })
);

/**
 * Reset parent PIN (after recovery)
 * POST /api/v1/parent/pin/reset
 */
router.post(
  '/pin/reset',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  pinVerifyLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) {
      throw ApiError.unauthorized('User ID not found');
    }

    const { newPin, recoveryProof } = req.body as { newPin?: string; recoveryProof?: { sessionId?: number; proofToken?: string } };
    if (!newPin || !/^\d{4}$/.test(newPin)) {
      throw ApiError.badRequest('PIN must be 4 digits');
    }

    const sessionId = Number(recoveryProof?.sessionId);
    const proofToken = recoveryProof?.proofToken;
    if (!Number.isFinite(sessionId) || !proofToken || typeof proofToken !== 'string') {
      throw ApiError.unauthorized('Recovery proof required');
    }

    await ParentPinRecoveryService.consumeProofOrThrow({ userId: dbUserId, sessionId, proofToken });
    await ParentPinService.resetParentPin(dbUserId, newPin);

    res.status(200).json({ success: true, message: 'Parent PIN reset successfully' });
  })
);

/**
 * Security Questions (MariaDB authoritative)
 */
router.get(
  '/pin/security-questions/status',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const status = await ParentSecurityQuestionService.getSecurityQuestionStatus({ userId: dbUserId });
    res.json(status);
  })
);

router.get(
  '/pin/security-questions',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const prompts = await ParentSecurityQuestionService.getSecurityQuestionPublicPrompts({ userId: dbUserId, language });
    res.json({ questions: prompts });
  })
);

router.post(
  '/pin/security-questions',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const { questions } = req.body as { questions?: Array<{ question_i18n: Record<string, string>; answer: string }> };
    const result = await ParentSecurityQuestionService.setSecurityQuestions({ userId: dbUserId, questions: questions || [] });
    res.json({ success: true, ...result });
  })
);

router.delete(
  '/pin/security-questions',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    await ParentSecurityQuestionService.clearSecurityQuestions({ userId: dbUserId });
    res.json({ success: true });
  })
);

router.post(
  '/pin/recovery/start',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const { method } = req.body as { method?: 'security_qa' | 'email_link' };
    if (method !== 'security_qa' && method !== 'email_link') throw ApiError.badRequest('Invalid method');

    const session = await ParentPinRecoveryService.startRecoverySession({ userId: dbUserId, method });
    res.status(200).json({ ok: true, ...session });
  })
);

router.get(
  '/pin/recovery/:sessionId/security-questions',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const sessionId = Number(req.params.sessionId);
    if (!Number.isFinite(sessionId)) throw ApiError.badRequest('Invalid sessionId');

    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const prompts = await ParentPinRecoveryService.getSecurityPrompts({ userId: dbUserId, sessionId, language });
    res.status(200).json({ questions: prompts });
  })
);

router.post(
  '/pin/recovery/:sessionId/security-questions/verify',
  process.env.NODE_ENV === 'test' ? ((req, _res, next) => next()) : authMiddleware,
  requireVerifiedEmail(),
  pinVerifyLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const dbUserId = (req as unknown as { user?: { id?: number } }).user?.id;
    if (!dbUserId) throw ApiError.unauthorized('User ID not found');

    const sessionId = Number(req.params.sessionId);
    if (!Number.isFinite(sessionId)) throw ApiError.badRequest('Invalid sessionId');

    const { answers } = req.body as { answers?: Array<{ id: number; answer: string }> };
    const result = await ParentPinRecoveryService.verifySecurityAnswersAndIssueProof({
      userId: dbUserId,
      sessionId,
      answers: answers || [],
    });

    res.status(result.ok ? 200 : 401).json(result);
  })
);

export default router;
