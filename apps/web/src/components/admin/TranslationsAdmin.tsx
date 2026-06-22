import React, { useEffect, useState } from 'react';
import { TranslationRequestService, TranslationRequest } from '@/services/translation/TranslationRequestService';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import type { SupportedLanguage } from '@/contexts/i18n';
import { MultiLangQuestion, getStoredMultiLangQuestions } from '@/data/multiLangQuestions';
import { TranslationUploader } from './TranslationUploader';

export const TranslationsAdmin = () => {
  const [requests, setRequests] = useState<TranslationRequest[]>([]);
  const [selected, setSelected] = useState<TranslationRequest | null>(null);
  const [storyDraft, setStoryDraft] = useState('');
  const [questionDraft, setQuestionDraft] = useState('');
  const { t } = useLanguage(); // Keep provider context active; language not needed in this admin view yet

  useEffect(() => {
    setRequests(TranslationRequestService.getPendingRequests());
  }, []);

  const reload = () => setRequests(TranslationRequestService.getPendingRequests());

  const openRequest = (r: TranslationRequest) => {
    setSelected(r);
    // Prefill drafts as empty — translators will paste the MT/human text here
    setStoryDraft('');
    setQuestionDraft('');
  };

  const submitDraft = () => {
    if (!selected) return;
    try {
      // Build typed story/question objects including a placeholder 'en' key (required by type)
      const storyObj: Partial<Record<SupportedLanguage, string>> & Record<'en', string> = { en: '' };
      storyObj[selected.targetLanguage as SupportedLanguage] = storyDraft;

      const questionObj: Partial<Record<SupportedLanguage, string>> & Record<'en', string> = { en: '' };
      questionObj[selected.targetLanguage as SupportedLanguage] = questionDraft;

      const translatedData: Partial<Pick<MultiLangQuestion, 'story' | 'question' | 'options'>> = {
        story: storyObj,
        question: questionObj,
      };

      TranslationRequestService.submitTranslation(selected.questionId, selected.targetLanguage as SupportedLanguage, translatedData, 'admin');
      toast({ title: t('admin.translation.draftSaved') });
      reload();
    } catch (e) {
      toast({ title: t('admin.translation.draftSaveFailed'), description: String(e), variant: 'destructive' });
    }
  };

  const approve = () => {
    if (!selected) return;
    try {
      TranslationRequestService.approveTranslation(selected.questionId, selected.targetLanguage, 'admin');
      toast({ title: t('admin.translation.translationApproved') });
      setSelected(null);
      reload();
    } catch (e) {
      toast({ title: t('admin.translation.translationApproveFailed'), description: String(e), variant: 'destructive' });
    }
  };

  const reject = () => {
    if (!selected) return;
    try {
      TranslationRequestService.rejectTranslation(selected.questionId, selected.targetLanguage, 'admin');
      toast({ title: t('admin.translation.translationRejected') });
      setSelected(null);
      reload();
    } catch (e) {
      toast({ title: t('admin.translation.translationRejectFailed'), description: String(e), variant: 'destructive' });
    }
  };

  type ProvenanceType = 'human' | 'ai' | 'mixed';
  type TranslationStatusType = 'original-only' | 'pending-review' | 'approved';

  // Helper to get provenance and status for a question
  const getQuestionMeta = (questionId: string): { provenance: ProvenanceType; translationStatus: TranslationStatusType } => {
    const ml = getStoredMultiLangQuestions();
    const q = ml.find(x => x.id === questionId);
    if (!q) return { provenance: 'human', translationStatus: 'original-only' };
    return { provenance: (q.provenance as ProvenanceType) || 'human', translationStatus: (q.translationStatus as TranslationStatusType) || 'original-only' };
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">{t('admin.translation.managementTitle')}</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <h3 className="font-semibold">{t('admin.translation.pendingRequests')}</h3>
          <ul>
            {requests.map(r => {
              const meta = getQuestionMeta(r.questionId);
              const provenance = meta.provenance as string;
              return (
              <li key={r.id} className="p-2 border-b">
                <div className="flex items-center justify-between gap-2">
                  <button className="w-full text-left" onClick={() => openRequest(r)}>
                    {r.questionId} → {r.targetLanguage} ({r.priority})
                  </button>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${provenance === 'ai' ? 'bg-yellow-100 text-yellow-800' : provenance === 'mixed' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                    {provenance === 'ai' ? t('admin.translation.provenance.short.ai') : provenance === 'mixed' ? t('admin.translation.provenance.short.mixed') : t('admin.translation.provenance.short.human')}
                  </span>
                </div>
              </li>
            )})}
           </ul>
         </div>

         <div className="col-span-2">
           <TranslationUploader />
           {selected ? (
             <div>
              <h3 className="font-semibold">{t('admin.translation.editTitle', { id: selected.questionId, lang: selected.targetLanguage })}</h3>
              {/* Show provenance / status for the selected question */}
              {(() => {
                const meta = getQuestionMeta(selected.questionId);
                return (
                  <div className="mt-2 mb-3 flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${meta.provenance === 'ai' ? 'bg-yellow-50 text-yellow-800' : meta.provenance === 'mixed' ? 'bg-purple-50 text-purple-800' : 'bg-green-50 text-green-800'}`}>
                      {meta.provenance === 'ai' ? t('admin.translation.provenance.label.ai') : meta.provenance === 'mixed' ? t('admin.translation.provenance.label.mixed') : t('admin.translation.provenance.label.human')}
                    </span>
                    <span className="text-xs text-muted-foreground">{t('admin.translation.statusLabel')}: {meta.translationStatus}</span>
                  </div>
                );
              })()}

               <label className="block mt-3">{t('admin.storyLabel')}</label>
               <textarea className="w-full h-24 border p-2" value={storyDraft} onChange={e => setStoryDraft(e.target.value)} />

               <label className="block mt-3">{t('admin.optionLabel')}</label>
               <textarea className="w-full h-12 border p-2" value={questionDraft} onChange={e => setQuestionDraft(e.target.value)} />

               <div className="flex gap-2 mt-3">
                 <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={submitDraft}>{t('admin.translation.saveDraftBtn')}</button>
                 <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={approve}>{t('admin.translation.approveBtn')}</button>
                 <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={reject}>{t('admin.translation.rejectBtn')}</button>
                 <button className="px-3 py-1 rounded" onClick={() => setSelected(null)}>{t('admin.translation.closeBtn')}</button>
               </div>
             </div>
           ) : (
             <div>
               <p>{t('admin.translation.selectPending')}</p>
             </div>
           )}
         </div>
       </div>
     </div>
   );
};
