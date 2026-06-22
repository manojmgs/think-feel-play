/**
 * Translation Request Service
 *
 * Manages translation requests for custom questions.
 * Implements the workflow: Original Only → Pending → Reviewed → Approved
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 6: Translation Workflow
 */

import { v4 as uuidv4 } from 'uuid';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, type SupportedLanguageValue } from '@/config/questionConfig';
import type {
  TranslationRequest,
  TranslationRequestStatus,
  TranslationPriority,
  TranslationStatus,
  QuestionTranslation,
} from '@pequemente/shared/types/skills';

// ============================================================================
// STORAGE
// ============================================================================

const STORAGE_KEY = 'translation_requests';
const TRANSLATIONS_KEY = 'question_translations';

interface StoredTranslationData {
  requests: TranslationRequest[];
  translations: Record<string, Record<string, QuestionTranslation>>; // questionId → language → translation
  lastUpdated: number;
}

// ============================================================================
// SERVICE
// ============================================================================

export class TranslationRequestService {
  private data: StoredTranslationData | null = null;

  // ============================================
  // PUBLIC API - Requests
  // ============================================

  /**
   * Request a translation for a question
   */
  requestTranslation(
    questionId: string,
    questionSource: 'system' | 'teacher' | 'parent',
    targetLanguage: SupportedLanguageValue,
    requesterId: string,
    requesterType: 'teacher' | 'parent' | 'system'
  ): TranslationRequest {
    const data = this.loadData();

    // Check if request already exists
    const existing = data.requests.find(
      r => r.questionId === questionId && r.targetLanguage === targetLanguage
    );

    if (existing) {
      // Increment student count and update priority if needed
      existing.studentCount++;
      existing.priority = this.calculatePriority(existing.studentCount);
      this.saveData(data);
      return existing;
    }

    // Create new request
    const request: TranslationRequest = {
      id: `tr_${uuidv4()}`,
      questionId,
      questionSource,
      targetLanguage,
      status: 'pending',
      priority: 'medium',
      requestedBy: requesterId,
      requestedByType: requesterType,
      requestedAt: Date.now(),
      studentCount: 1,
    };

    data.requests.push(request);
    this.saveData(data);

    // Schedule admin notification (after 48 hours if still pending)
    this.scheduleAdminNotification(request.id);

    return request;
  }

  /**
   * Get pending translation requests (for admin)
   */
  getPendingRequests(filters?: {
    language?: SupportedLanguageValue;
    questionSource?: 'system' | 'teacher' | 'parent';
    priority?: TranslationPriority;
  }): TranslationRequest[] {
    const data = this.loadData();

    let requests = data.requests.filter(r => r.status === 'pending' || r.status === 'in-progress');

    if (filters?.language) {
      requests = requests.filter(r => r.targetLanguage === filters.language);
    }

    if (filters?.questionSource) {
      requests = requests.filter(r => r.questionSource === filters.questionSource);
    }

    if (filters?.priority) {
      requests = requests.filter(r => r.priority === filters.priority);
    }

    // Sort by priority (high first) then by date (oldest first)
    return requests.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.requestedAt - b.requestedAt;
    });
  }

  /**
   * Get all requests for a specific question
   */
  getRequestsForQuestion(questionId: string): TranslationRequest[] {
    const data = this.loadData();
    return data.requests.filter(r => r.questionId === questionId);
  }

  /**
   * Update request status
   */
  updateRequestStatus(
    requestId: string,
    status: TranslationRequestStatus,
    updatedBy?: string
  ): void {
    const data = this.loadData();
    const request = data.requests.find(r => r.id === requestId);

    if (request) {
      request.status = status;

      if (status === 'completed' && updatedBy) {
        request.translatedBy = updatedBy;
        request.translatedAt = Date.now();
      }

      this.saveData(data);
    }
  }

  // ============================================
  // PUBLIC API - Translations
  // ============================================

  /**
   * Submit a translation for a question
   */
  submitTranslation(
    questionId: string,
    language: SupportedLanguageValue,
    translatedData: Partial<QuestionTranslation>,
    translatorId: string,
    translatorType: 'teacher' | 'parent' | 'admin'
  ): void {
    const data = this.loadData();

    if (!data.translations[questionId]) {
      data.translations[questionId] = {};
    }

    const translation: QuestionTranslation = {
      language,
      scenario: translatedData.scenario,
      challenge: translatedData.challenge,
      choices: translatedData.choices,
      reflection: translatedData.reflection,
      translatedBy: translatorId,
      translatedAt: Date.now(),
    };

    // If admin, auto-approve
    if (translatorType === 'admin') {
      translation.approvedBy = translatorId;
      translation.approvedAt = Date.now();
    }

    data.translations[questionId][language] = translation;

    // Update any pending requests for this question/language
    const request = data.requests.find(
      r => r.questionId === questionId && r.targetLanguage === language
    );

    if (request) {
      request.status = translatorType === 'admin' ? 'completed' : 'in-progress';
      request.translatedBy = translatorId;
      request.translatedAt = Date.now();

      if (translatorType === 'admin') {
        request.reviewedBy = translatorId;
        request.reviewedAt = Date.now();
      }
    }

    this.saveData(data);
  }

  /**
   * Approve a translation (admin only)
   */
  approveTranslation(
    questionId: string,
    language: SupportedLanguageValue,
    adminId: string
  ): boolean {
    const data = this.loadData();

    const translation = data.translations[questionId]?.[language];
    if (!translation) {
      return false;
    }

    translation.approvedBy = adminId;
    translation.approvedAt = Date.now();

    // Update request
    const request = data.requests.find(
      r => r.questionId === questionId && r.targetLanguage === language
    );

    if (request) {
      request.status = 'completed';
      request.reviewedBy = adminId;
      request.reviewedAt = Date.now();
    }

    this.saveData(data);
    return true;
  }

  /**
   * Check if a question has an approved translation for a language
   */
  isAvailableInLanguage(questionId: string, language: SupportedLanguageValue): boolean {
    const data = this.loadData();
    const translation = data.translations[questionId]?.[language];

    // Available if approved or if it's the original language (system questions)
    return translation?.approvedAt !== undefined;
  }

  /**
   * Get available languages for a question
   */
  getAvailableLanguages(questionId: string): SupportedLanguageValue[] {
    const data = this.loadData();
    const translations = data.translations[questionId];

    if (!translations) {
      return [DEFAULT_LANGUAGE]; // Only original language
    }

    const available: SupportedLanguageValue[] = [DEFAULT_LANGUAGE];

    for (const [lang, translation] of Object.entries(translations)) {
      if (translation.approvedAt) {
        available.push(lang as SupportedLanguageValue);
      }
    }

    return [...new Set(available)];
  }

  /**
   * Get translation for a question in a specific language
   */
  getTranslation(
    questionId: string,
    language: SupportedLanguageValue
  ): QuestionTranslation | null {
    const data = this.loadData();
    const translation = data.translations[questionId]?.[language];

    // Only return if approved
    if (translation?.approvedAt) {
      return translation;
    }

    return null;
  }

  /**
   * Get question in best available language
   * Returns original if translation not available
   */
  getQuestionLanguageInfo(
    questionId: string,
    preferredLanguage: SupportedLanguageValue,
    originalLanguage: SupportedLanguageValue = DEFAULT_LANGUAGE
  ): {
    availableInPreferred: boolean;
    actualLanguage: SupportedLanguageValue;
    isOriginal: boolean;
    languageTag: string | null;
  } {
    const isAvailable = this.isAvailableInLanguage(questionId, preferredLanguage);

    if (isAvailable) {
      return {
        availableInPreferred: true,
        actualLanguage: preferredLanguage,
        isOriginal: preferredLanguage === originalLanguage,
        languageTag: null,
      };
    }

    // Fall back to original
    // Auto-queue translation request
    this.requestTranslation(
      questionId,
      'system', // Will be overridden if we know the source
      preferredLanguage,
      'system',
      'system'
    );

    return {
      availableInPreferred: false,
      actualLanguage: originalLanguage,
      isOriginal: true,
      languageTag: originalLanguage.toUpperCase(), // e.g., [EN]
    };
  }

  // ============================================
  // ADMIN NOTIFICATIONS
  // ============================================

  /**
   * Get requests needing admin attention (pending > 48 hours)
   */
  getRequestsNeedingAttention(): TranslationRequest[] {
    const data = this.loadData();
    const cutoff = Date.now() - (48 * 60 * 60 * 1000); // 48 hours ago

    return data.requests.filter(
      r => r.status === 'pending' &&
           r.requestedAt < cutoff &&
           !r.adminNotifiedAt
    );
  }

  /**
   * Mark request as admin notified
   */
  markAdminNotified(requestId: string): void {
    const data = this.loadData();
    const request = data.requests.find(r => r.id === requestId);

    if (request) {
      request.adminNotifiedAt = Date.now();
      this.saveData(data);
    }
  }

  /**
   * Get translation statistics
   */
  getStatistics(): {
    totalRequests: number;
    pendingRequests: number;
    completedRequests: number;
    requestsByLanguage: Record<string, number>;
    avgCompletionTimeHours: number;
  } {
    const data = this.loadData();

    const requestsByLanguage: Record<string, number> = {};
    let totalCompletionTime = 0;
    let completedCount = 0;

    for (const request of data.requests) {
      requestsByLanguage[request.targetLanguage] =
        (requestsByLanguage[request.targetLanguage] || 0) + 1;

      if (request.status === 'completed' && request.translatedAt) {
        totalCompletionTime += request.translatedAt - request.requestedAt;
        completedCount++;
      }
    }

    return {
      totalRequests: data.requests.length,
      pendingRequests: data.requests.filter(r => r.status === 'pending').length,
      completedRequests: completedCount,
      requestsByLanguage,
      avgCompletionTimeHours: completedCount > 0
        ? Math.round(totalCompletionTime / completedCount / (60 * 60 * 1000))
        : 0,
    };
  }

  // ============================================
  // PRIVATE HELPERS
  // ============================================

  private loadData(): StoredTranslationData {
    if (this.data) {
      return this.data;
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        this.data = JSON.parse(stored);
        return this.data!;
      } catch (e) {
        console.error('[TranslationRequestService] Failed to parse stored data:', e);
      }
    }

    this.data = {
      requests: [],
      translations: {},
      lastUpdated: Date.now(),
    };

    return this.data;
  }

  private saveData(data: StoredTranslationData): void {
    data.lastUpdated = Date.now();
    this.data = data;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('[TranslationRequestService] Failed to save data:', e);
    }
  }

  private calculatePriority(studentCount: number): TranslationPriority {
    if (studentCount >= 10) return 'high';
    if (studentCount >= 3) return 'medium';
    return 'low';
  }

  private scheduleAdminNotification(_requestId: string): void {
    // In a real implementation, this would schedule a background task
    // For now, notifications are checked when getRequestsNeedingAttention() is called
    console.log(`[TranslationRequestService] Admin notification scheduled for request`);
  }

  /**
   * Clear all data (for testing)
   */
  clearData(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TRANSLATIONS_KEY);
    this.data = null;
  }
}

// Singleton instance
export const translationRequestService = new TranslationRequestService();

export default translationRequestService;
