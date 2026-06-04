import { jsonError, verifyRequest } from './_lib/auth';
import {
  JsonRecord,
  ensureQuestionOwnership,
  isAdminProfile,
  json,
  readJson,
  routeOf,
  stringParam,
} from './_lib/questions';

// TODO: implement pg_cron or Supabase Edge Function to process translation_queue

async function enqueueTranslation(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = await readJson(req);
  const questionId = stringParam(String(body.questionId ?? body.question_id ?? ''));
  const lang = stringParam(String(body.lang ?? body.target_language ?? body.targetLanguage ?? ''));
  if (!questionId || !lang) {
    throw Object.assign(new Error('questionId and lang are required'), { status: 400 });
  }

  await ensureQuestionOwnership(supabase, questionId, profile.id, isAdminProfile(profile));
  const { data, error } = await supabase
    .from('translation_queue')
    .insert({ question_id: questionId, target_language: lang, status: 'pending' })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to enqueue translation request'), { status: 400 });
  return json({ success: true, request: data }, 201);
}

async function importTranslations(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = await readJson(req);
  const translations = Array.isArray(body.translations) ? body.translations as JsonRecord[] : [];
  if (translations.length === 0) {
    throw Object.assign(new Error('Payload must include translations array'), { status: 400 });
  }

  const results: JsonRecord[] = [];
  for (const item of translations) {
    const questionId = stringParam(String(item.questionId ?? item.question_id ?? ''));
    const lang = stringParam(String(item.lang ?? item.target_language ?? ''));
    const translation = item.translation;

    if (!questionId || !lang || !translation || typeof translation !== 'object' || Array.isArray(translation)) {
      results.push({ questionId, lang, status: 'error', error: 'Missing questionId/lang/translation' });
      continue;
    }

    try {
      const existing = await ensureQuestionOwnership(supabase, questionId, profile.id, isAdminProfile(profile));
      const questionData = { ...((existing.question_data ?? {}) as JsonRecord) };
      const currentTranslations = questionData.translations && typeof questionData.translations === 'object' && !Array.isArray(questionData.translations)
        ? { ...(questionData.translations as JsonRecord) }
        : {};

      currentTranslations[lang] = {
        ...(currentTranslations[lang] as JsonRecord | undefined),
        ...(translation as JsonRecord),
        provenance: item.provenance ?? 'human',
        translationStatus: 'approved',
        approvedAt: new Date().toISOString(),
      };

      questionData.translations = currentTranslations;

      const { error } = await supabase
        .from('custom_questions')
        .update({ question_data: questionData, updated_at: new Date().toISOString() })
        .eq('id', questionId);

      if (error) throw error;
      results.push({ questionId, lang, status: 'applied' });
    } catch (error) {
      results.push({ questionId, lang, status: 'error', error: error instanceof Error ? error.message : 'Failed to apply translation' });
    }
  }

  return json({ success: true, results });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'POST' && route === 'enqueue') return await enqueueTranslation(req);
    if (req.method === 'POST' && route === 'import-translations') return await importTranslations(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

