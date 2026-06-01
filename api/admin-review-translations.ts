import { verifyRequest, jsonError, requireRole } from './_lib/auth';
import { SupabaseContentRepository, createContentPlatformServices } from '../packages/content/src/content-platform';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const moduleId = url.searchParams.get('moduleId') ?? undefined;
    const locale = url.searchParams.get('locale') ?? undefined;
    const ownerId = url.searchParams.get('ownerId') ?? undefined;
    const currentSourceVersionId = url.searchParams.get('currentSourceVersionId') ?? undefined;

    const { profile, supabase } = await verifyRequest(req);
    requireRole(profile, 'systemAdmin');

    const repository = new SupabaseContentRepository(supabase);
    const services = createContentPlatformServices(repository);

    const query: Record<string, unknown> = {};
    if (moduleId) query.moduleId = moduleId;
    if (locale) query.locale = locale;
    if (ownerId) query.ownerId = ownerId;
    if (currentSourceVersionId) query.currentSourceVersionId = currentSourceVersionId;

    const result = await services.adminApiAdapter.safeGetTranslations(query);
    return Response.json(result);
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}
