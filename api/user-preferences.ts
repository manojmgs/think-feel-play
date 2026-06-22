import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

/**
 * User preferences endpoints:
 * - GET /api/user-preferences?route=language â†’ get user's saved language
 * - POST /api/user-preferences?route=language â†’ save language preference
 */

async function getLanguagePreference(supabase: any, userProfileId: string) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('preferred_language')
    .eq('id', userProfileId)
    .maybeSingle();

  if (error) {
    console.error('[user-preferences] Error fetching language:', error);
    throw error;
  }

  return {
    language: data?.preferred_language || 'en',
    source: 'database'
  };
}

async function setLanguagePreference(supabase: any, userProfileId: string, language: string) {
  // Validate language code
  const supportedLanguages = ['en', 'es', 'fr', 'ar', 'hi', 'de'];
  if (!supportedLanguages.includes(language)) {
    throw Object.assign(new Error(`Unsupported language: ${language}`), { status: 400 });
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .update({ preferred_language: language, updated_at: new Date().toISOString() })
    .eq('id', userProfileId)
    .select('id, preferred_language')
    .single();

  if (error) {
    console.error('[user-preferences] Error setting language:', error);
    throw error;
  }

  console.log(`[user-preferences] Language saved for ${userProfileId}: ${language}`);
  return {
    language: data?.preferred_language || language,
    source: 'database',
    saved: true
  };
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const url = new URL(req.url);
    const route = url.searchParams.get('route');

    // GET /api/user-preferences?route=language
    if (req.method === 'GET' && route === 'language') {
      const { profile, supabase } = await verifyRequest(req);
      if (!profile?.id) throw Object.assign(new Error('Profile not found'), { status: 404 });

      const result = await getLanguagePreference(supabase, profile.id);
      return Response.json(result);
    }

    // POST /api/user-preferences?route=language
    if (req.method === 'POST' && route === 'language') {
      const { profile, supabase } = await verifyRequest(req);
      if (!profile?.id) throw Object.assign(new Error('Profile not found'), { status: 404 });

      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as { language: string };

      if (!body.language) {
        throw Object.assign(new Error('language field is required'), { status: 400 });
      }

      const result = await setLanguagePreference(supabase, profile.id, body.language);
      return Response.json(result);
    }

    return jsonError('Not found', 404);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[user-preferences] Error:', message);
    return jsonError(message, status);
  }
}


