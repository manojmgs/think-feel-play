const TEACHER_ONBOARDING_PROFILE_KEY = 'pequemente_teacher_onboarding_profile';

/** Local teacher onboarding details used to personalize the teacher dashboard before backend hydration. */
export interface TeacherOnboardingProfile {
  name: string;
  email: string;
  institutionName?: string;
  className?: string;
  completedAtIso: string;
}

/** Persists the latest teacher onboarding profile to localStorage. */
export function saveTeacherOnboardingProfile(profile: TeacherOnboardingProfile): void {
  try {
    localStorage.setItem(TEACHER_ONBOARDING_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore local-only persistence failures
  }
}

/** Reads the local teacher onboarding profile when available. */
export function readTeacherOnboardingProfile(): TeacherOnboardingProfile | null {
  try {
    const raw = localStorage.getItem(TEACHER_ONBOARDING_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TeacherOnboardingProfile;
  } catch {
    return null;
  }
}

/** Clears the cached teacher onboarding profile. */
export function clearTeacherOnboardingProfile(): void {
  try {
    localStorage.removeItem(TEACHER_ONBOARDING_PROFILE_KEY);
  } catch {
    // ignore local-only persistence failures
  }
}

