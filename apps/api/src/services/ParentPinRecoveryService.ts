import crypto from 'crypto';
import { Op } from 'sequelize';
import ParentPinRecoverySession from '../models/ParentPinRecoverySession';
import ParentPinRecoveryProof from '../models/ParentPinRecoveryProof';
import * as ParentSecurityQuestionService from './ParentSecurityQuestionService';
import { ApiError } from '../middleware/errorHandler';

const SESSION_TTL_MS = 15 * 60 * 1000;
const PROOF_TTL_MS = 10 * 60 * 1000;

function now() {
  return new Date();
}

function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

function newOpaqueToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function startRecoverySession(params: {
  userId: number;
  method: 'security_qa' | 'email_link';
}): Promise<{ sessionId: number; expiresAtIso: string }> {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const session = await ParentPinRecoverySession.create({
    user_id: params.userId,
    method: params.method,
    status: 'started',
    attempt_count: 0,
    max_attempts: 5,
    expires_at: expiresAt,
  });

  return { sessionId: session.id as number, expiresAtIso: expiresAt.toISOString() };
}

export async function getSession(params: { userId: number; sessionId: number }) {
  const session = await ParentPinRecoverySession.findByPk(params.sessionId);
  if (!session || session.user_id !== params.userId) throw ApiError.notFound('Recovery session not found');
  return session;
}

export async function getSecurityPrompts(params: { userId: number; sessionId: number; language: string }) {
  const session = await getSession({ userId: params.userId, sessionId: params.sessionId });
  if (new Date(session.expires_at).getTime() < Date.now()) throw ApiError.unauthorized('Recovery session expired');

  return ParentSecurityQuestionService.getSecurityQuestionPublicPrompts({ userId: params.userId, language: params.language });
}

export async function verifySecurityAnswersAndIssueProof(params: {
  userId: number;
  sessionId: number;
  answers: Array<{ id: number; answer: string }>;
}): Promise<{ ok: boolean; proofToken?: string; proofExpiresAtIso?: string; requiredCorrect: number; correctCount: number }> {
  const session = await getSession({ userId: params.userId, sessionId: params.sessionId });

  if (new Date(session.expires_at).getTime() < Date.now()) {
    await session.update({ status: 'expired' });
    throw ApiError.unauthorized('Recovery session expired');
  }

  if (session.status !== 'started') {
    throw ApiError.badRequest('Recovery session is not in a startable state');
  }

  if ((session.attempt_count as number) >= (session.max_attempts as number)) {
    await session.update({ status: 'failed' });
    throw ApiError.unauthorized('Too many recovery attempts');
  }

  // increment attempts
  await session.update({ attempt_count: (session.attempt_count as number) + 1 });

  const result = await ParentSecurityQuestionService.verifySecurityAnswers({
    userId: params.userId,
    answers: params.answers,
  });

  if (!result.ok) {
    return { ok: false, requiredCorrect: result.requiredCorrect, correctCount: result.correctCount };
  }

  const proofToken = newOpaqueToken();
  const proofHash = sha256Hex(proofToken);
  const proofExpiresAt = new Date(Date.now() + PROOF_TTL_MS);

  await ParentPinRecoveryProof.upsert({
    session_id: session.id as number,
    user_id: params.userId,
    proof_token_hash: proofHash,
    expires_at: proofExpiresAt,
    consumed_at: null,
  });

  await session.update({ status: 'verified', verified_at: now() });

  return {
    ok: true,
    proofToken,
    proofExpiresAtIso: proofExpiresAt.toISOString(),
    requiredCorrect: result.requiredCorrect,
    correctCount: result.correctCount,
  };
}

export async function consumeProofOrThrow(params: { userId: number; sessionId: number; proofToken: string }) {
  const session = await getSession({ userId: params.userId, sessionId: params.sessionId });
  if (session.status !== 'verified') throw ApiError.unauthorized('Recovery session not verified');

  const proofHash = sha256Hex(params.proofToken);

  const proof = await ParentPinRecoveryProof.findOne({
    where: {
      session_id: params.sessionId,
      user_id: params.userId,
      proof_token_hash: proofHash,
      consumed_at: { [Op.is]: null },
      expires_at: { [Op.gt]: now() },
    },
  });

  if (!proof) throw ApiError.unauthorized('Invalid or expired recovery proof');

  await proof.update({ consumed_at: now() });
  await session.update({ status: 'consumed', consumed_at: now() });

  // best-effort cleanup of older expired proofs
  void ParentPinRecoveryProof.destroy({ where: { expires_at: { [Op.lt]: now() } } });
}
