/**
 * API Type Definitions
 *
 * Shared types for API client and services
 */

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  skipAuth?: boolean;
  timeout?: number;
}

// TODO: Replace 'any' types with proper interfaces from backend models
// These are temporary placeholders to maintain backward compatibility
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type User = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Profile = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CreateProfileData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ProfileStats = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type GameSession = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CreateSessionData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type UpdateSessionData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type QuestionAttempt = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Assignment = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CreateAssignmentData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CustomQuestion = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CreateQuestionData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type QuestionHistory = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type QuestionPool = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnalyticsEvent = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnalyticsSummary = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ProfileAnalytics = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type NotificationList = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type HealthStatus = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LanguageBeeScheduleDto = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LanguageBeeProgressDto = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LanguageBeeWordMasteryDto = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LanguageBeeParentCustomWordDto = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LanguageBeeTeacherAssignmentDto = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ParentAnalytics = any;

