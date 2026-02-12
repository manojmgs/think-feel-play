import { ApiError } from '../middleware/errorHandler';
import { ParentSecurityQuestion, User } from '../models';
import { hashSecret, verifySecret } from './kdf';

export function normalizeSecurityAnswer(input: string): string {
  return input
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

type SetQuestionInput = {
  question_i18n: Record<string, string>;
  answer: string;
};

export async function setSecurityQuestions(params: {
  userId: number;
  questions: SetQuestionInput[];
}): Promise<{ count: number }> {
  const { userId, questions } = params;

  if (!userId) throw ApiError.unauthorized('User ID not found');
  if (!Array.isArray(questions) || questions.length < 1 || questions.length > 3) {
    throw ApiError.badRequest('Must provide 1-3 security questions');
  }

  const user = await User.findByPk(userId);
  if (!user) throw ApiError.notFound('User');

  // Replace-all semantics (simple + deterministic)
  await ParentSecurityQuestion.destroy({ where: { user_id: userId } });

  for (const q of questions) {
    if (!q || typeof q !== 'object') throw ApiError.badRequest('Invalid question payload');
    if (!q.question_i18n || typeof q.question_i18n !== 'object') throw ApiError.badRequest('question_i18n is required');
    if (!q.answer || typeof q.answer !== 'string') throw ApiError.badRequest('answer is required');

    const normalizedAnswer = normalizeSecurityAnswer(q.answer);
    if (!normalizedAnswer) throw ApiError.badRequest('answer cannot be empty');

    const kdf = await hashSecret(normalizedAnswer);

    await ParentSecurityQuestion.create({
      user_id: userId,
      question_i18n: q.question_i18n,
      answer_kdf: kdf,
    } as unknown as ParentSecurityQuestion);
  }

  return { count: questions.length };
}

export async function getSecurityQuestionPublicPrompts(params: {
  userId: number;
  language: string;
}): Promise<Array<{ id: number; question: string }>> {
  const { userId, language } = params;
  const rows = await ParentSecurityQuestion.findAll({ where: { user_id: userId }, order: [['id', 'ASC']] });

  return rows.map((r) => {
    const i18n = (r.question_i18n || {}) as Record<string, string>;
    const question = i18n[language] || i18n.en || Object.values(i18n)[0] || '';
    return { id: r.id as number, question };
  });
}

export async function getSecurityQuestionStatus(params: { userId: number }): Promise<{ isSet: boolean; count: number }> {
  const count = await ParentSecurityQuestion.count({ where: { user_id: params.userId } });
  return { isSet: count > 0, count };
}

export async function clearSecurityQuestions(params: { userId: number }): Promise<void> {
  await ParentSecurityQuestion.destroy({ where: { user_id: params.userId } });
}

export type VerifyAnswersInput = Array<{ id: number; answer: string }>;

export async function verifySecurityAnswers(params: {
  userId: number;
  answers: VerifyAnswersInput;
}): Promise<{ ok: boolean; requiredCorrect: number; correctCount: number }> {
  const { userId, answers } = params;
  if (!Array.isArray(answers) || answers.length === 0) {
    throw ApiError.badRequest('answers are required');
  }

  const rows = await ParentSecurityQuestion.findAll({ where: { user_id: userId } });
  if (!rows.length) throw ApiError.badRequest('Security questions not set');

  const byId = new Map<number, ParentSecurityQuestion>();
  for (const r of rows) byId.set(r.id as number, r);

  let correctCount = 0;
  let compared = 0;

  for (const a of answers) {
    const row = byId.get(a.id);
    if (!row) continue;
    compared++;
    const normalized = normalizeSecurityAnswer(a.answer ?? '');
    if (!normalized) continue;
    const ok = await verifySecret(normalized, row.answer_kdf);
    if (ok) correctCount++;
  }

  const requiredCorrect = Math.min(2, rows.length);
  return { ok: correctCount >= requiredCorrect && compared > 0, requiredCorrect, correctCount };
}

