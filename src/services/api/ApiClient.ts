/**
 * API Client - Frontend service for communicating with backend
 *
 * Handles:
 * - Firebase token injection
 * - Request/response transformation
 * - Error handling
 * - Offline fallback to localStorage
 */

import { auth } from '@/config/firebase';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  skipAuth?: boolean;
  timeout?: number;
}

// Temporary type placeholders (to be replaced with proper interfaces)
/* eslint-disable @typescript-eslint/no-explicit-any */
type User = any;
type Profile = any;
type CreateProfileData = any;
type ProfileStats = any;
type GameSession = any;
type CreateSessionData = any;
type UpdateSessionData = any;
type QuestionAttempt = any;
type Assignment = any;
type CreateAssignmentData = any;
type CustomQuestion = any;
type CreateQuestionData = any;
type QuestionHistory = any;
type QuestionPool = any;
type AnalyticsEvent = any;
type AnalyticsSummary = any;
type ProfileAnalytics = any;
type NotificationList = any;
type HealthStatus = any;
type LanguageBeeScheduleDto = any;
type LanguageBeeProgressDto = any;
type LanguageBeeWordMasteryDto = any;
type LanguageBeeParentCustomWordDto = any;
type LanguageBeeTeacherAssignmentDto = any;
type ParentAnalytics = any;
/* eslint-enable @typescript-eslint/no-explicit-any */


/**
 * Get Firebase ID token for authenticated requests
 */
async function getAuthToken(): Promise<string | null> {
  try {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  } catch (error) {
    console.error('Failed to get auth token:', error);
    return null;
  }
}

/**
 * Main API request function
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, skipAuth = false, timeout = 30000 } = options;

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Version': '1.0.0'
    };

    // Add auth token if not skipped
    let tokenUsed: string | null = null;
    if (!skipAuth) {
      const token = await getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        tokenUsed = token;
      }
    }

    // Debug: log request info (do not print full token in logs)
    try {
      const safeTokenPresent = !!tokenUsed;
      // Mask token for logs
      const masked = safeTokenPresent ? `${String(tokenUsed).slice(0,6)}...${String(tokenUsed).slice(-6)}` : 'none';
      // eslint-disable-next-line no-console
      console.debug(`[ApiClient] ${method} ${endpoint} skipAuth=${skipAuth} tokenPresent=${safeTokenPresent} token=${masked}`);
    } catch (err) {
      // If logging fails, don't break the request flow; record a debug message.
      // eslint-disable-next-line no-console
      console.debug('[ApiClient] Debug log failed', err);
    }

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      // Debug: log 401 details to help local debugging
      if (response.status === 401) {
        try {
          // eslint-disable-next-line no-console
          console.warn(`[ApiClient] 401 Unauthorized for ${endpoint}. skipAuth=${skipAuth}. Headers:`, { Authorization: headers['Authorization'] ? 'REDACTED' : 'none' });
        } catch (err) {
          // eslint-disable-next-line no-console
          console.debug('[ApiClient] Failed to log 401 details', err);
        }
      }
      return {
        data: null,
        error: data.message || data.error || 'Request failed',
        status: response.status
      };
    }

    return {
      data,
      error: null,
      status: response.status
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          data: null,
          error: 'Request timeout',
          status: 408
        };
      }
      return {
        data: null,
        error: error.message,
        status: 0
      };
    }
    return {
      data: null,
      error: 'Unknown error',
      status: 0
    };
  }
}

// ============================================
// API METHODS
// ============================================

export const ApiClient = {
  // --- Users ---
  users: {
    getMe: () => apiRequest<User>('/users/me'),
    updateMe: (data: Partial<User>) => apiRequest<User>('/users/me', { method: 'PUT', body: data }),
    registerFcm: (fcmToken: string) => apiRequest('/users/register-fcm', { method: 'POST', body: { fcm_token: fcmToken } })
  },

  // --- Profiles ---
  profiles: {
    list: () => apiRequest<Profile[]>('/profiles'),
    get: (id: number) => apiRequest<Profile>(`/profiles/${id}`),
    create: (data: CreateProfileData) => apiRequest<Profile>('/profiles', { method: 'POST', body: data }),
    update: (id: number, data: Partial<Profile>) => apiRequest<Profile>(`/profiles/${id}`, { method: 'PUT', body: data }),
    delete: (id: number) => apiRequest(`/profiles/${id}`, { method: 'DELETE' }),
    getStats: (id: number) => apiRequest<ProfileStats>(`/profiles/${id}/stats`)
  },

  // --- Game Sessions ---
  sessions: {
    list: (params?: { profile_id?: number; game_type?: string }) => {
      const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
      return apiRequest<GameSession[]>(`/sessions${query}`);
    },
    get: (id: number) => apiRequest<GameSession>(`/sessions/${id}`),
    create: (data: CreateSessionData) => apiRequest<GameSession>('/sessions', { method: 'POST', body: data }),
    update: (id: number, data: UpdateSessionData) => apiRequest<GameSession>(`/sessions/${id}`, { method: 'PUT', body: data }),
    recordQuestions: (sessionId: number, questions: QuestionAttempt[]) =>
      apiRequest(`/sessions/${sessionId}/questions`, { method: 'POST', body: { questions } })
  },

  // --- Assignments ---
  assignments: {
    list: () => apiRequest<Assignment[]>('/assignments'),
    create: (data: CreateAssignmentData) => apiRequest<Assignment>('/assignments', { method: 'POST', body: data }),
    update: (id: number, data: Partial<Assignment>) => apiRequest<Assignment>(`/assignments/${id}`, { method: 'PUT', body: data }),
    submit: (id: number, data: { profile_id: number; session_id?: number; score?: number }) =>
      apiRequest(`/assignments/${id}/submit`, { method: 'POST', body: data }),
    grade: (id: number, data: { profile_id: number; score: number; feedback?: string }) =>
      apiRequest(`/assignments/${id}/grade`, { method: 'POST', body: data }),
    delete: (id: number) => apiRequest(`/assignments/${id}`, { method: 'DELETE' })
  },

  // --- Custom Questions ---
  questions: {
    listCustom: (params?: { game_type?: string; age_group?: string }) => {
      const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
      return apiRequest<CustomQuestion[]>(`/questions/custom${query}`);
    },
    createCustom: (data: CreateQuestionData) => apiRequest<CustomQuestion>('/questions/custom', { method: 'POST', body: data }),
    updateCustom: (id: number, data: Partial<CustomQuestion>) =>
      apiRequest<CustomQuestion>(`/questions/custom/${id}`, { method: 'PUT', body: data }),
    deleteCustom: (id: number) => apiRequest(`/questions/custom/${id}`, { method: 'DELETE' }),
    getHistory: (profileId: number, gameMode?: string) => {
      const query = gameMode ? `?game_mode=${gameMode}` : '';
      return apiRequest<QuestionHistory>(`/questions/history/${profileId}${query}`);
    },
    getPool: (params: { profile_id: number; game_type: string; difficulty: string; age_group: string }) => {
      const queryParams = {
        profile_id: String(params.profile_id),
        game_type: params.game_type,
        difficulty: params.difficulty,
        age_group: params.age_group
      };
      const query = '?' + new URLSearchParams(queryParams).toString();
      return apiRequest<QuestionPool>(`/questions/pool${query}`);
    },
    forProfile: (profileId: number, params?: { game_type?: string; difficulty?: string; age_group?: string; limit?: number }) => {
      const qp: Record<string, string> = { profileId: String(profileId) };
      if (params) {
        if (params.game_type) qp.game_type = params.game_type;
        if (params.difficulty) qp.difficulty = params.difficulty;
        if (params.age_group) qp.age_group = params.age_group;
        if (params.limit) qp.limit = String(params.limit);
      }
      const query = '?' + new URLSearchParams(qp).toString();
      return apiRequest<{ questions: CustomQuestion[] }>(`/questions/for-profile${query}`);
    },
    importTranslations: (payload: { translations: unknown[] }) => apiRequest('/questions/custom/import-translations', { method: 'POST', body: payload }),
  },

  // --- Analytics ---
  analytics: {
    trackEvent: (event: AnalyticsEvent) => apiRequest('/analytics/event', { method: 'POST', body: event, skipAuth: true }),
    getSummary: (days?: number) => apiRequest<AnalyticsSummary>(`/analytics/summary?days=${days || 30}`),
    getProfileAnalytics: (profileId: number, days?: number) =>
      apiRequest<ProfileAnalytics>(`/analytics/profile/${profileId}?days=${days || 30}`),
    getParentAnalytics: () => apiRequest<ParentAnalytics>('/users/analytics')
  },

  // --- Notifications ---
  notifications: {
    list: (unreadOnly?: boolean) => {
      const query = unreadOnly ? '?unread_only=true' : '';
      return apiRequest<NotificationList>(`/notifications${query}`);
    },
    markRead: (id: number) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
    markAllRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
    delete: (id: number) => apiRequest(`/notifications/${id}`, { method: 'DELETE' })
  },

  // --- Health Check ---
  health: () => apiRequest<HealthStatus>('/health', { skipAuth: true }),

  // --- LanguageBee (Phase 2 / MariaDB-backed) ---
  languagebee: {
    ping: () => apiRequest<{ ok: true }>('/languagebee/ping'),

    // Word schedules (SRS)
    getSchedules: (profileId: number) => apiRequest<LanguageBeeScheduleDto[]>(`/languagebee/profiles/${profileId}/schedules`),
    getWordsDue: (profileId: number) => apiRequest<string[]>(`/languagebee/profiles/${profileId}/words-due`),
    upsertSchedule: (schedule: LanguageBeeScheduleDto) => apiRequest<{ ok: true }>('/languagebee/schedules', { method: 'POST', body: schedule }),
    batchUpsertSchedules: (schedules: LanguageBeeScheduleDto[]) =>
      apiRequest<{ ok: true }>('/languagebee/schedules/batch', { method: 'POST', body: { schedules } }),

    // Sessions
    saveSession: (results: unknown) => apiRequest<{ sessionDbId: number }>('/languagebee/sessions', { method: 'POST', body: results }),
    getRecentSessions: (profileId: number, limit: number) =>
      apiRequest<unknown[]>(`/languagebee/profiles/${profileId}/sessions?limit=${limit}`),
    getSessionStats: (profileId: number, range: { start: string; end: string }) =>
      apiRequest<unknown>(
        `/languagebee/profiles/${profileId}/session-stats?start=${encodeURIComponent(range.start)}&end=${encodeURIComponent(range.end)}`
      ),

    // Mastery
    getMastery: (profileId: number) => apiRequest<LanguageBeeWordMasteryDto[]>(`/languagebee/profiles/${profileId}/mastery`),
    getProgress: (profileId: number) => apiRequest<LanguageBeeProgressDto>(`/languagebee/profiles/${profileId}/progress`),
    getMasteredWords: (profileId: number) => apiRequest<string[]>(`/languagebee/profiles/${profileId}/mastered-words`),

    // Parent custom words
    getParentCustomWords: (parentUserId: number, profileId?: number) => {
      const qp = new URLSearchParams();
      qp.set('parentUserId', String(parentUserId));
      if (profileId != null) qp.set('profileId', String(profileId));
      return apiRequest<LanguageBeeParentCustomWordDto[]>(`/languagebee/parent/custom-words?${qp.toString()}`);
    },
    addParentCustomWord: (word: Omit<LanguageBeeParentCustomWordDto, 'id' | 'createdAt' | 'updatedAt'>) =>
      apiRequest<{ id: number }>('/languagebee/parent/custom-words', { method: 'POST', body: word }),
    updateParentCustomWord: (id: number, updates: Partial<LanguageBeeParentCustomWordDto>) =>
      apiRequest<{ ok: true }>(`/languagebee/parent/custom-words/${id}`, { method: 'PUT', body: updates }),
    deleteParentCustomWord: (id: number) => apiRequest<{ ok: true }>(`/languagebee/parent/custom-words/${id}`, { method: 'DELETE' }),

    // Teacher assignments
    getTeacherAssignments: (teacherUserId: number) =>
      apiRequest<LanguageBeeTeacherAssignmentDto[]>(`/languagebee/teacher/assignments?teacherUserId=${teacherUserId}`),
    createTeacherAssignment: (assignment: Omit<LanguageBeeTeacherAssignmentDto, 'id' | 'createdAt' | 'updatedAt'>) =>
      apiRequest<{ id: number }>('/languagebee/teacher/assignments', { method: 'POST', body: assignment }),
    updateTeacherAssignmentProgress: (assignmentId: number, updates: { completionPercent: number; isCompleted: boolean }) =>
      apiRequest<{ ok: true }>(`/languagebee/teacher/assignments/${assignmentId}/progress`, { method: 'PATCH', body: updates }),
  },

  // --- Parent ---
  parent: {
    saveConsent: async (data: { email: string; consent: ConsentSettings; acceptedAt?: string; firebase_uid?: string; displayName?: string; policyVersion?: string; language?: string }) => {
      // Get current Firebase user uid to link email to user record
      let firebaseUid: string | undefined;
      try {
        const { auth } = await import('@/config/firebase');
        firebaseUid = auth.currentUser?.uid;
      } catch (e) {
        console.debug('[Parent] Could not get Firebase uid', e);
      }

      // Prefer explicit firebase_uid passed by caller
      if (data && typeof data.firebase_uid === 'string' && data.firebase_uid) {
        firebaseUid = data.firebase_uid;
      }

      // One-shot DB write. If it fails, surface the error to the caller.
      const response = await apiRequest<{ success: boolean; source?: string; message?: string }>('/parent/consent', {
        method: 'POST',
        body: {
          ...data,
          firebase_uid: firebaseUid,
        },
      });

      if (response.error) {
        return { success: false as const, source: 'backend' as const, error: response.error, status: response.status };
      }

      return { success: true as const, source: response.data?.source || 'backend' };
    },
    linkPending: (data: { email?: string }) => apiRequest('/parent/link-pending', { method: 'POST', body: data }),
    // You can add more parent-related APIs here if needed
  },

  // --- FTUE ---
  ftue: {
    complete: (data: {
      role: 'parent' | 'teacher' | 'kid';
      parentEmail?: string;
      parentName: string;
      teacherEmail?: string;
      childProfile?: {
        name: string;
        avatar: string;
        age: number;
        language?: string;
      };
      language?: string;
      consentSettings?: Record<string, unknown>;
      parentSettings?: {
        screenTimeLimit?: number;
        ageAppropriateOnly?: boolean;
        allowCompetitive?: boolean;
        allowSocial?: boolean;
      };
    }) => apiRequest('/ftue/complete', { method: 'POST', body: data }),

    getStatus: () => apiRequest<{
      completed: boolean;
      userExists: boolean;
      role?: string;
      profileCount?: number;
      displayName?: string;
    }>('/ftue/status', { method: 'GET' }),
  },

  // --- Parent PIN (DB authoritative, verified email required) ---
  parentPin: {
    setPin: (data: { pin: string }) => apiRequest('/parent/pin', { method: 'POST', body: data }),
    getStatus: () => apiRequest<{ isPinSet: boolean; pinSetAt: string | null; message?: string }>('/parent/pin/status', { method: 'GET' }),
    verifyPin: (data: { pin: string }) => apiRequest<{ success: boolean; message?: string }>('/parent/pin/verify', { method: 'POST', body: data }),

    // --- Security Questions (DB authoritative, multilingual prompts) ---
    getSecurityQuestionsStatus: () =>
      apiRequest<{ isSet: boolean; count: number }>('/parent/pin/security-questions/status', { method: 'GET' }),

    getSecurityQuestions: (params: { language: string }) =>
      apiRequest<{ questions: Array<{ id: number; question: string }> }>(
        `/parent/pin/security-questions?language=${encodeURIComponent(params.language)}`,
        { method: 'GET' }
      ),

    setSecurityQuestions: (payload: { questions: Array<{ question_i18n: Record<string, string>; answer: string }> }) =>
      apiRequest<{ success: true; count: number }>('/parent/pin/security-questions', { method: 'POST', body: payload }),

    clearSecurityQuestions: () => apiRequest<{ success: true }>('/parent/pin/security-questions', { method: 'DELETE' }),

    // --- Recovery sessions (proof-based) ---
    resetPin: (data: { newPin: string; recoveryProof: { sessionId: number; proofToken: string } }) =>
      apiRequest<{ success: boolean; message?: string }>('/parent/pin/reset', { method: 'POST', body: data }),

    startRecovery: (payload: { method: 'security_qa' | 'email_link' }) =>
      apiRequest<{ ok: true; sessionId: number; expiresAtIso: string }>('/parent/pin/recovery/start', { method: 'POST', body: payload }),

    getRecoverySecurityQuestions: (params: { sessionId: number; language: string }) =>
      apiRequest<{ questions: Array<{ id: number; question: string }> }>(
        `/parent/pin/recovery/${params.sessionId}/security-questions?language=${encodeURIComponent(params.language)}`,
        { method: 'GET' }
      ),

    verifyRecoverySecurityAnswers: (params: { sessionId: number; answers: Array<{ id: number; answer: string }> }) =>
      apiRequest<{ ok: boolean; proofToken?: string; proofExpiresAtIso?: string; requiredCorrect: number; correctCount: number }>(
        `/parent/pin/recovery/${params.sessionId}/security-questions/verify`,
        { method: 'POST', body: { answers: params.answers } }
      ),
  },
};

// Export both named and default the same way for consistent typing
export default ApiClient;
export const apiClient = ApiClient;
export type ApiClientType = typeof ApiClient;
