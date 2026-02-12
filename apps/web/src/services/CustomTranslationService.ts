/**
 * Custom Translation Service
 *
 * Allows parents, teachers, and admins to provide custom translations
 * for questions that don't have official translations yet.
 *
 * Priority: Custom (parent/teacher) > Admin-provided > System default
 */

import type { SupportedLanguage } from '@/contexts/LanguageContext';

export interface CustomTranslation {
  id: string; // unique translation ID
  questionId: string; // the question being translated
  language: SupportedLanguage;
  field: string; // e.g., 'scenario.setup', 'challenge', 'choices[0].action'
  originalText: string;
  translatedText: string;
  providedBy: {
    role: 'parent' | 'teacher' | 'admin';
    userId: string;
    userName?: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  updatedAt: number;
  approvedBy?: {
    adminId: string;
    adminName: string;
    timestamp: number;
  };
  notes?: string;
}

export interface TranslationRequest {
  questionId: string;
  gameMode: string;
  language: SupportedLanguage;
  missingFields: string[];
  requestedBy: {
    role: string;
    userId: string;
  };
  timestamp: number;
  priority: 'low' | 'medium' | 'high';
}

const CUSTOM_TRANSLATIONS_KEY = 'custom_translations_v1';
const TRANSLATION_REQUESTS_KEY = 'translation_requests_v1';
const PENDING_NOTIFICATION_KEY = 'pending_translations_notified';

export class CustomTranslationService {

  /**
   * Get all custom translations
   */
  getAllTranslations(): CustomTranslation[] {
    try {
      const stored = localStorage.getItem(CUSTOM_TRANSLATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load custom translations', e);
      return [];
    }
  }

  /**
   * Save custom translation
   */
  saveTranslation(translation: Omit<CustomTranslation, 'id' | 'createdAt' | 'updatedAt'>): CustomTranslation {
    const translations = this.getAllTranslations();

    const newTranslation: CustomTranslation = {
      ...translation,
      id: `trans_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    translations.push(newTranslation);
    this.saveAllTranslations(translations);

    // If provided by parent/teacher, create admin notification
    if (translation.providedBy.role !== 'admin') {
      this.notifyAdminOfNewTranslation(newTranslation);
    }

    return newTranslation;
  }

  /**
   * Update existing translation
   */
  updateTranslation(id: string, updates: Partial<CustomTranslation>): boolean {
    const translations = this.getAllTranslations();
    const index = translations.findIndex(t => t.id === id);

    if (index === -1) return false;

    translations[index] = {
      ...translations[index],
      ...updates,
      updatedAt: Date.now(),
    };

    this.saveAllTranslations(translations);
    return true;
  }

  /**
   * Approve translation (admin only)
   */
  approveTranslation(id: string, adminId: string, adminName: string): boolean {
    return this.updateTranslation(id, {
      status: 'approved',
      approvedBy: {
        adminId,
        adminName,
        timestamp: Date.now(),
      },
    });
  }

  /**
   * Reject translation (admin only)
   */
  rejectTranslation(id: string, reason?: string): boolean {
    return this.updateTranslation(id, {
      status: 'rejected',
      notes: reason,
    });
  }

  /**
   * Get translations for a specific question
   */
  getTranslationsForQuestion(
    questionId: string,
    language: SupportedLanguage,
    status?: 'pending' | 'approved' | 'rejected'
  ): CustomTranslation[] {
    const translations = this.getAllTranslations();
    return translations.filter(
      t =>
        t.questionId === questionId &&
        t.language === language &&
        (!status || t.status === status)
    );
  }

  /**
   * Get approved translation for a specific field
   */
  getApprovedTranslation(
    questionId: string,
    language: SupportedLanguage,
    field: string
  ): string | null {
    const translations = this.getTranslationsForQuestion(questionId, language, 'approved');
    const fieldTranslation = translations.find(t => t.field === field);
    return fieldTranslation ? fieldTranslation.translatedText : null;
  }

  /**
   * Apply custom translations to a question object
   */
  applyCustomTranslations(
    questionId: string,
    language: SupportedLanguage,
    questionObject: Record<string, unknown>
  ): Record<string, unknown> {
    const translations = this.getTranslationsForQuestion(questionId, language, 'approved');

    if (translations.length === 0) return questionObject;

    const translated = JSON.parse(JSON.stringify(questionObject)); // Deep clone

    translations.forEach(trans => {
      const path = trans.field.split('.');
      let current: Record<string, unknown> = translated;

      // Navigate to the field
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];

        // Handle array notation like 'choices[0]'
        const arrayMatch = key.match(/(\w+)\[(\d+)\]/);
        if (arrayMatch) {
          const arrName = arrayMatch[1];
          const index = parseInt(arrayMatch[2]);
          current = (current[arrName] as Record<string, unknown>[])[index];
        } else {
          current = current[key] as Record<string, unknown>;
        }
      }

      // Set the translated value
      const finalKey = path[path.length - 1];
      current[finalKey] = trans.translatedText;
    });

    return translated;
  }

  /**
   * Request translation for a question
   */
  requestTranslation(
    questionId: string,
    gameMode: string,
    language: SupportedLanguage,
    missingFields: string[],
    userId: string,
    userRole: string,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): TranslationRequest {
    const requests = this.getAllRequests();

    const request: TranslationRequest = {
      questionId,
      gameMode,
      language,
      missingFields,
      requestedBy: {
        role: userRole,
        userId,
      },
      timestamp: Date.now(),
      priority,
    };

    requests.push(request);
    this.saveAllRequests(requests);

    return request;
  }

  /**
   * Get all translation requests
   */
  getAllRequests(): TranslationRequest[] {
    try {
      const stored = localStorage.getItem(TRANSLATION_REQUESTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load translation requests', e);
      return [];
    }
  }

  /**
   * Get pending translation count (for admin notification badge)
   */
  getPendingCount(): number {
    const translations = this.getAllTranslations();
    return translations.filter(t => t.status === 'pending').length;
  }

  /**
   * Get requests by language
   */
  getRequestsByLanguage(language: SupportedLanguage): TranslationRequest[] {
    return this.getAllRequests().filter(r => r.language === language);
  }

  /**
   * Mark request as fulfilled
   */
  fulfillRequest(questionId: string, language: SupportedLanguage): void {
    const requests = this.getAllRequests();
    const filtered = requests.filter(
      r => !(r.questionId === questionId && r.language === language)
    );
    this.saveAllRequests(filtered);
  }

  /**
   * Get statistics for admin dashboard
   */
  getStats(): {
    totalTranslations: number;
    pending: number;
    approved: number;
    rejected: number;
    byLanguage: Record<SupportedLanguage, number>;
    byRole: Record<string, number>;
  } {
    const translations = this.getAllTranslations();

    const stats = {
      totalTranslations: translations.length,
      pending: translations.filter(t => t.status === 'pending').length,
      approved: translations.filter(t => t.status === 'approved').length,
      rejected: translations.filter(t => t.status === 'rejected').length,
      byLanguage: {} as Record<SupportedLanguage, number>,
      byRole: {} as Record<string, number>,
    };

    translations.forEach(t => {
      // Count by language
      stats.byLanguage[t.language] = (stats.byLanguage[t.language] || 0) + 1;

      // Count by provider role
      stats.byRole[t.providedBy.role] = (stats.byRole[t.providedBy.role] || 0) + 1;
    });

    return stats;
  }

  /**
   * Export translations for backup
   */
  exportTranslations(): string {
    const translations = this.getAllTranslations();
    return JSON.stringify(translations, null, 2);
  }

  /**
   * Import translations from backup
   */
  importTranslations(jsonData: string): { success: number; failed: number } {
    try {
      const imported = JSON.parse(jsonData) as CustomTranslation[];
      const existing = this.getAllTranslations();

      let success = 0;
      let failed = 0;

      imported.forEach(trans => {
        try {
          // Check if translation already exists
          const exists = existing.some(
            e =>
              e.questionId === trans.questionId &&
              e.language === trans.language &&
              e.field === trans.field
          );

          if (!exists) {
            existing.push(trans);
            success++;
          } else {
            failed++;
          }
        } catch (e) {
          failed++;
        }
      });

      this.saveAllTranslations(existing);

      return { success, failed };
    } catch (e) {
      console.error('Failed to import translations', e);
      return { success: 0, failed: 0 };
    }
  }

  /**
   * Delete translation
   */
  deleteTranslation(id: string): boolean {
    const translations = this.getAllTranslations();
    const filtered = translations.filter(t => t.id !== id);

    if (filtered.length === translations.length) return false;

    this.saveAllTranslations(filtered);
    return true;
  }

  /**
   * Check if admin has been notified about pending translations
   */
  hasUnreadNotifications(): boolean {
    const pendingCount = this.getPendingCount();
    if (pendingCount === 0) return false;

    try {
      const lastNotified = localStorage.getItem(PENDING_NOTIFICATION_KEY);
      const lastCount = lastNotified ? parseInt(lastNotified) : 0;
      return pendingCount > lastCount;
    } catch (e) {
      return true;
    }
  }

  /**
   * Mark notifications as read
   */
  markNotificationsRead(): void {
    const count = this.getPendingCount();
    try {
      localStorage.setItem(PENDING_NOTIFICATION_KEY, count.toString());
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Private: Save all translations to localStorage
   */
  private saveAllTranslations(translations: CustomTranslation[]): void {
    try {
      localStorage.setItem(CUSTOM_TRANSLATIONS_KEY, JSON.stringify(translations));
    } catch (e) {
      console.error('Failed to save translations', e);
    }
  }

  /**
   * Private: Save all requests to localStorage
   */
  private saveAllRequests(requests: TranslationRequest[]): void {
    try {
      localStorage.setItem(TRANSLATION_REQUESTS_KEY, JSON.stringify(requests));
    } catch (e) {
      console.error('Failed to save translation requests', e);
    }
  }

  /**
   * Private: Notify admin of new translation submission
   */
  private notifyAdminOfNewTranslation(translation: CustomTranslation): void {
    // This will be used by the admin panel to show notifications
    console.log(
      `[Translation] New submission from ${translation.providedBy.role}: ${translation.questionId} (${translation.language})`
    );

    // In production, this would trigger:
    // 1. Firebase notification to admin
    // 2. Email notification
    // 3. In-app notification badge
  }
}

// Singleton instance
export const customTranslationService = new CustomTranslationService();

export default customTranslationService;
