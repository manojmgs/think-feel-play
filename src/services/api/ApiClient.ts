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
    if (!skipAuth) {
      const token = await getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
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
    }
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
  health: () => apiRequest<HealthStatus>('/health', { skipAuth: true })
};

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface User {
  id: number;
  firebase_uid: string;
  email?: string;
  display_name?: string;
  role: 'parent' | 'teacher' | 'admin' | 'guest';
  avatar: string;
  language: string;
}

export interface Profile {
  id: number;
  user_id: number;
  name: string;
  avatar: string;
  age: number;
  age_group: string;
  language: string;
  parental_controls?: {
    dailyTimeLimit: number;
    contentFilters: string[];
    voiceEnabled: boolean;
  };
  allowed_categories?: string[];
  current_difficulty: string;
  total_play_time_minutes: number;
  games_completed: number;
  total_score: number;
}

export interface CreateProfileData {
  name: string;
  avatar?: string;
  age: number;
  language?: string;
  parental_controls?: Profile['parental_controls'];
  allowed_categories?: string[];
}

export interface ProfileStats {
  profileId: number;
  name: string;
  totalGames: number;
  totalScore: number;
  avgScore: number;
  totalTimeMinutes: number;
  skills: {
    emotion: number;
    empathy: number;
    logic: number;
    'problem-solving': number;
  };
  recentSessions: GameSession[];
}

export interface GameSession {
  id: number;
  profile_id: number;
  game_type: string;
  difficulty: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  time_spent_seconds: number;
  skills?: Record<string, number>;
  started_at: string;
  completed_at?: string;
  is_completed: boolean;
}

export interface CreateSessionData {
  profile_id: number;
  game_type: string;
  difficulty: string;
}

export interface UpdateSessionData {
  score?: number;
  correct_answers?: number;
  total_questions?: number;
  time_spent_seconds?: number;
  skills?: Record<string, number>;
  is_completed?: boolean;
}

export interface QuestionAttempt {
  question_id: string;
  is_correct: boolean;
  attempts?: number;
  time_spent_seconds?: number;
}

export interface Assignment {
  id: number;
  teacher_user_id: number;
  title: string;
  description?: string;
  target_type: string;
  game_type: string;
  difficulty: string;
  due_date?: string;
  status: string;
}

export interface CreateAssignmentData {
  title: string;
  description?: string;
  target_type?: string;
  target_profiles?: number[];
  target_age_group?: string;
  game_type: string;
  difficulty: string;
  question_ids?: string[];
  min_questions?: number;
  due_date?: string;
}

export interface CustomQuestion {
  id: number;
  creator_user_id: number;
  creator_type: string;
  game_type: string;
  age_group: string;
  difficulty: string;
  skill_focus?: string;
  question_data: Record<string, unknown>;
  translations?: Record<string, unknown>;
  status: string;
}

export interface CreateQuestionData {
  game_type: string;
  age_group: string;
  difficulty: string;
  skill_focus?: string;
  question_data: Record<string, unknown>;
  translations?: Record<string, unknown>;
}

export interface QuestionHistory {
  profileId: number;
  recentQuestions: string[];
  history: Array<{
    question_id: string;
    game_mode: string;
    difficulty: string;
    is_correct: boolean;
    played_at: string;
  }>;
}

export interface QuestionPool {
  profileId: number;
  gameType: string;
  difficulty: string;
  ageGroup: string;
  excludedCount: number;
  availableCustomQuestions: number;
  customQuestions: CustomQuestion[];
}

export interface AnalyticsEvent {
  event_type: string;
  event_category?: string;
  details?: Record<string, unknown>;
  profile_id?: number;
}

export interface AnalyticsSummary {
  period: string;
  profiles: Array<{ id: number; name: string }>;
  sessionStats: unknown[];
  dailyActivity: unknown[];
  eventCounts: unknown[];
}

export interface ProfileAnalytics {
  profile: { id: number; name: string; age: number; ageGroup: string };
  period: string;
  totalSessions: number;
  totalTime: number;
  avgScore: number;
  skillAnalytics: Array<{
    skill: string;
    average: number;
    trend: string;
    dataPoints: number;
  }>;
  recentSessions: GameSession[];
}

export interface NotificationList {
  notifications: Array<{
    id: number;
    title: string;
    body?: string;
    notification_type: string;
    is_read: boolean;
    created_at: string;
  }>;
  unreadCount: number;
}

export interface HealthStatus {
  status: string;
  timestamp: string;
  database: string;
  version: string;
}

export interface ParentAnalytics {
  parentId: number;
  parentUid: string;
  childrenCount: number;
  totalGames: number;
  totalScore: number;
  averageScore: number;
  children: Array<{
    profileId: number;
    name: string;
    age: number;
    totalGames: number;
    totalScore: number;
    avgScore: number;
    totalPlayTimeMinutes: number;
    skills: Record<string, number>;
    recentSessions: GameSession[];
  }>;
}

export default ApiClient;
