/**
 * Translation Queue (skeleton)
 * - Enqueue translation requests
 * - Auto-translate via mock or external API
 * - Update question translations and create TranslationRequest rows
 */

import { TranslationRequest, CustomQuestion } from '../models';

export async function enqueueTranslation(questionId: number, lang: string, requestedBy: number) {
  // Create translation request record
  const req = await TranslationRequest.create({
    question_id: String(questionId),
    question_source: 'teacher',
    target_language: lang,
    status: 'pending',
    priority: 'medium',
    requested_by: requestedBy,
    requested_by_type: 'teacher',
    requested_at: new Date()
  });

  // For now, run mock auto-translate asynchronously (fire-and-forget)
  setTimeout(async () => {
    try {
      const q = await CustomQuestion.findByPk(questionId);
      if (!q) return;

      // Mock translate: copy original question_data to translations[lang]
      const translations = (q.translations as Record<string, unknown>) || {};
      // Try to map known shapes without using `any`
      const original = q.question_data as Record<string, unknown>;
      translations[lang] = { scenario: original, choices: (original['choices'] as unknown) || [] };

      await q.update({ translations });

      await req.update({ status: 'completed' });
    } catch (e) {
      console.error('Auto-translate failed', e);
      try { await req.update({ status: 'rejected' }); } catch { /* ignore */ }
    }
  }, 1000);

  return req;
}

export default { enqueueTranslation };
