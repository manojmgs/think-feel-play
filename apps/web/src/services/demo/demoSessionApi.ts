/**
 * Browser-side API helpers for public demo session endpoints.
 */

export const DEMO_API_ROUTES = {
  start: '/api/demo-session-start',
  lookup: '/api/demo-session-lookup',
  update: '/api/demo-session-update',
  convert: '/api/demo-session-convert',
  event: '/api/demo-analytics-event',
} as const;

export const DEMO_AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
export type DemoAgeBand = (typeof DEMO_AGE_BANDS)[number];
export type DemoDeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown';
export type DemoType = 'kid' | 'parent' | 'teacher';
export type DemoEventType = 'demo_started' | 'question_answered' | 'insight_viewed' | 'conversion_viewed' | 'converted' | 'heartbeat';

/** Input required to create a public demo session. */
export interface DemoSessionStartRequest {
  sessionToken: string;
  childNickname: string;
  ageBand: DemoAgeBand;
  email?: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  countryCode?: string;
  deviceType: DemoDeviceType;
  language: string;
  demoType: DemoType;
}

/** Summary returned when a device checks for an active demo by email. */
export interface DemoSessionLookupResponse {
  found: boolean;
  childNickname?: string;
  insightGenerated?: string | null;
  questionsAnswered?: number;
  ageBand?: DemoAgeBand;
}

/** Response returned when a demo session starts. */
export interface DemoSessionStartResponse {
  analyticsId: string;
  sessionId: string | null;
}

/** Answer payload saved during an active demo session. */
export interface DemoSessionAnswer {
  questionId: string;
  choiceId: string;
  helpfulness: number;
}

/** Incremental update request for demo sessions. */
export interface DemoSessionUpdateRequest {
  sessionId?: string;
  analyticsId?: string;
  answer: DemoSessionAnswer;
  milestone?: {
    insight?: string;
    conversionShown?: boolean;
  };
}

/** Analytics event request for public demo milestones. */
export interface DemoAnalyticsEventRequest {
  sessionToken: string;
  eventType: DemoEventType;
  durationSeconds?: number;
  skillKey?: string;
}

/** Mark a demo session as converted into a real profile. */
export interface DemoSessionConvertRequest {
  sessionId: string;
  realProfileId: string;
}

interface ApiSuccess<T> {
  data: T;
  error: null;
}

interface ApiFailure {
  data: null;
  error: string;
}

type ApiResult<T> = ApiSuccess<T> | ApiFailure;

/** Start a public demo session and create the restore row when email is consented. */
export async function startDemoSession(request: DemoSessionStartRequest): Promise<ApiResult<DemoSessionStartResponse>> {
  return postJson<DemoSessionStartResponse>(DEMO_API_ROUTES.start, request);
}

/** Lookup an active demo session by email for cross-device welcome-back prompts. */
export async function lookupDemoSession(email: string): Promise<ApiResult<DemoSessionLookupResponse>> {
  return postJson<DemoSessionLookupResponse>(DEMO_API_ROUTES.lookup, { email });
}

/** Append a new answer and milestone state to the active demo session. */
export async function updateDemoSession(request: DemoSessionUpdateRequest): Promise<ApiResult<{ updated: boolean }>> {
  return postJson<{ updated: boolean }>(DEMO_API_ROUTES.update, request);
}

/** Persist a milestone-only public analytics event for demo flows. */
export async function trackDemoAnalyticsEvent(request: DemoAnalyticsEventRequest): Promise<ApiResult<{ updated: boolean }>> {
  return postJson<{ updated: boolean }>(DEMO_API_ROUTES.event, request);
}

/** Mark a demo session as converted into a real child profile. */
export async function convertDemoSession(request: DemoSessionConvertRequest): Promise<ApiResult<{ success: true }>> {
  return postJson<{ success: true }>(DEMO_API_ROUTES.convert, request);
}

/** Infer a coarse device bucket from the current browser environment. */
export function detectDemoDeviceType(): DemoDeviceType {
  const ua = navigator.userAgent;
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (ua) return 'desktop';
  return 'unknown';
}

/** Infer a 2-letter ISO-ish country hint from the browser locale when available. */
export function detectCountryCode(): string | undefined {
  const region = navigator.language.split('-')[1];
  return region && /^[A-Za-z]{2}$/.test(region) ? region.toUpperCase() : undefined;
}

/** Map an age band to a representative age for existing FTUE/demo routing helpers. */
export function getRepresentativeAge(ageBand: DemoAgeBand): number {
  if (ageBand === '3-5') return 5;
  if (ageBand === '5-7') return 6;
  if (ageBand === '8-10') return 9;
  if (ageBand === '11-13') return 12;
  return 15;
}

async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({} as Record<string, unknown>));
    if (!response.ok) {
      return { data: null, error: String(data.error ?? data.message ?? 'Request failed') };
    }
    return { data: data as T, error: null };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : 'Request failed' };
  }
}

