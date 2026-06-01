import { getServerlessBaseUrlCandidates, buildServerlessUrl } from './serverlessBaseUrl';
import { supabase } from '@/lib/supabase';

type ApiResponse<T> = { data: T | null; error: string | null; status: number };

function success<T>(data: T, status = 200): ApiResponse<T> {
  return { data, error: null, status };
}

function failure<T>(error: string, status: number): ApiResponse<T> {
  return { data: null, error, status };
}

async function getAuthToken(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data?.session) return null;
    return data.session.access_token ?? null;
  } catch {
    return null;
  }
}

function buildQuery(params?: Record<string, string | undefined>): string {
  const qp = new URLSearchParams();
  if (!params) return qp.toString();
  if (params.moduleId) qp.set('moduleId', params.moduleId);
  if (params.locale) qp.set('locale', params.locale);
  if (params.ownerId) qp.set('ownerId', params.ownerId);
  if (params.currentSourceVersionId) qp.set('currentSourceVersionId', params.currentSourceVersionId);
  return qp.toString();
}

async function serverlessGet<T>(path: string, params?: Record<string, string | undefined>): Promise<ApiResponse<T>> {
  const qs = buildQuery(params);
  const token = await getAuthToken();
  if (!token) return failure('Unauthorized', 401);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const candidates = getServerlessBaseUrlCandidates();
  const timeout = 30000;

  for (const base of candidates) {
    const url = buildServerlessUrl(base, path + (qs ? `?${qs}` : ''));
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      const res = await fetch(url, { method: 'GET', headers, signal: controller.signal });
      clearTimeout(id);
      let data: unknown = null;
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) {
        return { data: null, error: String((data as any)?.error ?? (data as any)?.message ?? 'Request failed'), status: res.status };
      }
      return { data: data as T, error: null, status: res.status };
    } catch {
      // try next candidate
    }
  }

  return failure('Request timeout', 408);
}

export async function getAdminReviewDashboard(query?: Record<string, string | undefined>) {
  return serverlessGet('/api/admin-review/dashboard', query);
}

export async function getAdminReviewTranslations(query?: Record<string, string | undefined>) {
  return serverlessGet('/api/admin-review/translations', query);
}

export async function getAdminReviewSources(query?: Record<string, string | undefined>) {
  return serverlessGet('/api/admin-review/sources', query);
}

export async function getAdminReviewOverview(query?: Record<string, string | undefined>) {
  return serverlessGet('/api/admin-review/overview', query);
}

export default {
  getAdminReviewDashboard,
  getAdminReviewTranslations,
  getAdminReviewSources,
  getAdminReviewOverview,
};
