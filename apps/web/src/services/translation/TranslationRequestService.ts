import { storageService } from '@/services/storage/storageService';
import { contentRepository } from '@/services/storage/contentRepository';
import { MultiLangQuestion, getLocalizedQuestion } from '@/data/multiLangQuestions';
import { SupportedLanguage } from '@/contexts/LanguageContext';

export type RequesterType = 'admin' | 'teacher' | 'parent' | 'system';
export type TranslationStatus = 'pending' | 'in-progress' | 'completed' | 'rejected';

export interface TranslationRequest {
  id: string;
  questionId: string;
  questionSource: 'system' | 'teacher' | 'parent';
  targetLanguage: SupportedLanguage;
  status: TranslationStatus;
  requestedBy: string | null;
  requestedByType: RequesterType;
  requestedAt: number;
  priority: 'high' | 'medium' | 'low';
  studentCount?: number;
  translatedBy?: string | null;
  translatedAt?: number | null;
  reviewedBy?: string | null;
  reviewedAt?: number | null;
}

const REQUESTS_KEY = 'translation_requests_v1';

const generateId = (prefix = 'tr') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export const TranslationRequestService = {
  private_getAll(): TranslationRequest[] {
    return storageService.getItem<TranslationRequest[]>(REQUESTS_KEY) || [];
  },

  private_saveAll(requests: TranslationRequest[]) {
    storageService.setItem(REQUESTS_KEY, requests);
  },

  requestTranslation(
    questionId: string,
    targetLanguage: SupportedLanguage,
    requesterId: string | null,
    requesterType: RequesterType,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): TranslationRequest {
    const existing = this.private_getAll().find(r => r.questionId === questionId && r.targetLanguage === targetLanguage);
    if (existing) return existing;

    const req: TranslationRequest = {
      id: generateId('tr'),
      questionId,
      questionSource: 'system',
      targetLanguage,
      status: 'pending',
      requestedBy: requesterId,
      requestedByType: requesterType,
      requestedAt: Date.now(),
      priority,
      studentCount: 1,
    };

    const all = this.private_getAll();
    all.push(req);
    this.private_saveAll(all);
    return req;
  },

  getPendingRequests(filters?: { language?: SupportedLanguage; priority?: 'high' | 'medium' | 'low' }) {
    const all = this.private_getAll();
    return all.filter(r => r.status === 'pending'
      && (!filters?.language || r.targetLanguage === filters.language)
      && (!filters?.priority || r.priority === filters.priority)
    );
  },

  // Public: get all requests regardless of status (admin use)
  getAllRequests(): TranslationRequest[] {
    return this.private_getAll();
  },

  // Approve a translation: mark the MultiLangQuestion as approved and update the request
  approveTranslation(questionId: string, language: SupportedLanguage, reviewerId: string) {
    const ml = contentRepository.getMultiLangQuestions();
    const q = ml.find(x => x.id === questionId);
    if (!q) throw new Error('Question not found: ' + questionId);

    q.translationStatus = 'approved';
    q.availableLanguages = Array.from(new Set([...(q.availableLanguages || []), language]));
    contentRepository.saveMultiLangQuestions(ml);

    const requests = this.private_getAll();
    const req = requests.find(r => r.questionId === questionId && r.targetLanguage === language);
    if (req) {
      req.status = 'completed';
      req.reviewedBy = reviewerId;
      req.reviewedAt = Date.now();
      this.private_saveAll(requests);
    }
    return q;
  },

  // Reject a translation request and mark request accordingly
  rejectTranslation(questionId: string, language: SupportedLanguage, reviewerId: string, reason?: string) {
    const requests = this.private_getAll();
    const req = requests.find(r => r.questionId === questionId && r.targetLanguage === language);
    if (!req) throw new Error('Translation request not found');
    req.status = 'rejected';
    req.reviewedBy = reviewerId;
    req.reviewedAt = Date.now();
    this.private_saveAll(requests);
    return req;
  },

  submitTranslation(
    questionId: string,
    language: SupportedLanguage,
    translatedData: Partial<Pick<MultiLangQuestion, 'story' | 'question' | 'options'>>,
    translatorId: string,
    provenance: 'human' | 'ai' | 'mixed' = 'human'
  ) {
    // Find or create multi-lang question
    const ml = contentRepository.getMultiLangQuestions();
    const idx = ml.findIndex(q => q.id === questionId);
    const now = Date.now();

    if (idx === -1) {
      // Nothing to attach to - can't submit
      throw new Error('Question not found for translation: ' + questionId);
    }

    const q = ml[idx];

    // Merge translated fields carefully (do not overwrite other locales)
    if (translatedData.story && translatedData.story[language]) {
      // Ensure we have a properly typed base object with `en` present
      const baseStory: Partial<Record<SupportedLanguage, string>> & Record<'en', string> = { en: (q.story && q.story.en) ? q.story.en : '' };
      if (q.story) Object.assign(baseStory, q.story as Partial<Record<SupportedLanguage, string>>);
      baseStory[language] = translatedData.story[language] as string;
      q.story = baseStory;
    }

    if (translatedData.question && translatedData.question[language]) {
      const baseQuestion: Partial<Record<SupportedLanguage, string>> & Record<'en', string> = { en: (q.question && q.question.en) ? q.question.en : '' };
      if (q.question) Object.assign(baseQuestion, q.question as Partial<Record<SupportedLanguage, string>>);
      baseQuestion[language] = translatedData.question[language] as string;
      q.question = baseQuestion;
    }

    if (translatedData.options && translatedData.options.length) {
      // Map translations by option index
      q.options = q.options || [];
      translatedData.options.forEach((optTrans, i) => {
        if (!q.options[i]) return;

        // existing text and feedback typed correctly
        const existingText = (q.options[i].text ?? { en: '' }) as Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
        const optTextTrans = optTrans.text as Partial<Record<SupportedLanguage, string>> | undefined;
        const newText = (optTextTrans && optTextTrans[language]) ? { ...existingText, [language]: optTextTrans[language] } : existingText;
        q.options[i].text = newText;

        const existingFeedback = (q.options[i].feedback ?? { en: '' }) as Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
        const optFeedbackTrans = optTrans.feedback as Partial<Record<SupportedLanguage, string>> | undefined;
        const newFeedback = (optFeedbackTrans && optFeedbackTrans[language]) ? { ...existingFeedback, [language]: optFeedbackTrans[language] } : existingFeedback;
        q.options[i].feedback = newFeedback;

        // Merge wrongReason if present
        const optWrongTrans = optTrans.wrongReason as Partial<Record<SupportedLanguage, string>> | undefined;
        if (optWrongTrans && optWrongTrans[language]) {
          const existingWrong = (q.options[i].wrongReason ?? { en: '' }) as Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
          q.options[i].wrongReason = { ...existingWrong, [language]: optWrongTrans[language] };
        }
      });
    }

    // Mark metadata
    q.availableLanguages = Array.from(new Set([...(q.availableLanguages || []), language]));
    q.translationStatus = 'pending-review';
    // Mark provenance when translation is AI-generated so UI can show a warning
    if (provenance === 'ai') {
      q.provenance = 'ai';
    } else if (provenance === 'mixed') {
      q.provenance = 'mixed';
    } else {
      q.provenance = q.provenance || 'human';
    }

    // Save back
    contentRepository.saveMultiLangQuestions(ml);

    // Update translation request if existed
    const requests = this.private_getAll();
    const req = requests.find(r => r.questionId === questionId && r.targetLanguage === language);
    if (req) {
      req.status = 'in-progress';
      req.translatedBy = translatorId;
      req.translatedAt = now;
      // Mark request origin as AI when applicable
      if (provenance === 'ai') req.requestedByType = req.requestedByType || 'system';
      this.private_saveAll(requests);
    }

    return q;
  },

  isAvailableInLanguage(questionId: string, language: SupportedLanguage): boolean {
    const ml = contentRepository.getMultiLangQuestions();
    const q = ml.find(x => x.id === questionId);
    if (!q) return false;
    return q.availableLanguages?.includes(language) && q.translationStatus === 'approved';
  },

  getQuestionInLanguage(questionId: string, preferredLanguage: SupportedLanguage) {
    const ml = contentRepository.getMultiLangQuestions();
    const q = ml.find(x => x.id === questionId);
    if (!q) return { question: null, actualLanguage: 'en' as SupportedLanguage, isOriginal: false };

    if (q.availableLanguages?.includes(preferredLanguage) && q.translationStatus === 'approved') {
      return { question: getLocalizedQuestion(q, preferredLanguage), actualLanguage: preferredLanguage, isOriginal: q.originalLanguage === preferredLanguage };
    }

    // Fall back to original
    return { question: getLocalizedQuestion(q, q.originalLanguage || 'en'), actualLanguage: q.originalLanguage || 'en', isOriginal: true };
  },

  /**
   * Import a batch of translations from a JSON template.
   * Template item shape:
   * { questionId: string, language: SupportedLanguage, story?: { [lang]: string }, question?: { [lang]: string }, options?: [ { text?: { [lang]: string }, feedback?: { [lang]: string } } ] }
   * If uploaderType is 'admin' | 'teacher' | 'parent' the translations are auto-approved (provenance='human').
   */
  importTranslations(
    translations: Array<{
      questionId: string;
      language: SupportedLanguage;
      story?: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
      question?: Partial<Record<SupportedLanguage, string>> & Record<'en', string>;
      options?: Array<Partial<Pick<MultiLangQuestion, 'options'>> | any>;
    }>,
    uploaderId: string | null,
    uploaderType: RequesterType
  ) {
    const ml = contentRepository.getMultiLangQuestions();
    const requests = this.private_getAll();
    const now = Date.now();
    const results: { questionId: string; language: SupportedLanguage; status: 'applied' | 'skipped' | 'error'; reason?: string }[] = [];

    translations.forEach(item => {
      try {
        const { questionId, language } = item;
        const qIdx = ml.findIndex(x => x.id === questionId);
        if (qIdx === -1) {
          results.push({ questionId, language, status: 'error', reason: 'question-not-found' });
          return;
        }

        const q = ml[qIdx];

        // Merge story/question/options similar to submitTranslation but synchronous
        if (item.story && item.story[language]) {
          q.story = q.story || { en: q.story?.en || '' } as any;
          (q.story as any)[language] = item.story[language] as string;
        }
        if (item.question && item.question[language]) {
          q.question = q.question || { en: q.question?.en || '' } as any;
          (q.question as any)[language] = item.question[language] as string;
        }

        if (item.options && item.options.length) {
          q.options = q.options || [];
          item.options.forEach((optTrans: any, i: number) => {
            if (!q.options[i]) return; // skip if option index doesn't exist
            if (optTrans.text && optTrans.text[language]) {
              q.options[i].text = { ...(q.options[i].text || { en: '' }) as any, [language]: optTrans.text[language] } as any;
            }
            if (optTrans.feedback && optTrans.feedback[language]) {
              q.options[i].feedback = { ...(q.options[i].feedback || { en: '' }) as any, [language]: optTrans.feedback[language] } as any;
            }
            if (optTrans.wrongReason && optTrans.wrongReason[language]) {
              q.options[i].wrongReason = { ...(q.options[i].wrongReason || { en: '' }) as any, [language]: optTrans.wrongReason[language] } as any;
            }
          });
        }

        // If uploader is trusted role, auto-approve
        const trusted = uploaderType === 'admin' || uploaderType === 'teacher' || uploaderType === 'parent';
        if (trusted) {
          q.translationStatus = 'approved';
          q.provenance = 'human';
          q.availableLanguages = Array.from(new Set([...(q.availableLanguages || []), language]));
        } else {
          q.translationStatus = 'pending-review';
          q.provenance = q.provenance || 'ai';
        }

        // Save or update a translation request record
        let req = requests.find(r => r.questionId === questionId && r.targetLanguage === language);
        if (!req) {
          req = {
            id: generateId('tr'),
            questionId,
            questionSource: 'system',
            targetLanguage: language,
            status: trusted ? 'completed' : 'in-progress',
            requestedBy: uploaderId,
            requestedByType: uploaderType,
            requestedAt: now,
            priority: 'medium',
            studentCount: 0,
            translatedBy: trusted ? uploaderId || null : uploaderId || null,
            translatedAt: trusted ? now : undefined,
            reviewedBy: trusted ? uploaderId || null : undefined,
            reviewedAt: trusted ? now : undefined,
          } as TranslationRequest;
          requests.push(req);
        } else {
          req.status = trusted ? 'completed' : 'in-progress';
          req.translatedBy = uploaderId || null;
          req.translatedAt = now;
          if (trusted) {
            req.reviewedBy = uploaderId || null;
            req.reviewedAt = now;
          }
        }

        results.push({ questionId, language, status: 'applied' });
      } catch (e) {
        results.push({ questionId: item.questionId, language: item.language, status: 'error', reason: String(e) });
      }
    });

    // persist
    contentRepository.saveMultiLangQuestions(ml);
    this.private_saveAll(requests);
    return results;
  },
};
