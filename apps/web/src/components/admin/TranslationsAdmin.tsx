import React, { useEffect, useState } from 'react';
import { TranslationRequestService, TranslationRequest } from '@/services/translation/TranslationRequestService';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import { MultiLangQuestion, getStoredMultiLangQuestions } from '@/data/multiLangQuestions';
import { TranslationUploader } from './TranslationUploader';

export const TranslationsAdmin = () => {
  const [requests, setRequests] = useState<TranslationRequest[]>([]);
  const [selected, setSelected] = useState<TranslationRequest | null>(null);
  const [storyDraft, setStoryDraft] = useState('');
  const [questionDraft, setQuestionDraft] = useState('');
  useLanguage(); // Keep provider context active; language not needed in this admin view yet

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
      alert('Draft saved (pending review)');
      reload();
    } catch (e) {
      alert('Failed to save draft: ' + e);
    }
  };

  const approve = () => {
    if (!selected) return;
    try {
      TranslationRequestService.approveTranslation(selected.questionId, selected.targetLanguage, 'admin');
      alert('Translation approved');
      setSelected(null);
      reload();
    } catch (e) {
      alert('Failed to approve: ' + e);
    }
  };

  const reject = () => {
    if (!selected) return;
    try {
      TranslationRequestService.rejectTranslation(selected.questionId, selected.targetLanguage, 'admin');
      alert('Translation rejected');
      setSelected(null);
      reload();
    } catch (e) {
      alert('Failed to reject: ' + e);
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
      <h2 className="text-2xl font-bold mb-4">Translations Admin</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <h3 className="font-semibold">Pending Requests</h3>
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
                    {provenance === 'ai' ? 'AI' : provenance === 'mixed' ? 'Mixed' : 'Human'}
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
              <h3 className="font-semibold">Edit Translation for {selected.questionId} ({selected.targetLanguage})</h3>
              {/* Show provenance / status for the selected question */}
              {(() => {
                const meta = getQuestionMeta(selected.questionId);
                return (
                  <div className="mt-2 mb-3 flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${meta.provenance === 'ai' ? 'bg-yellow-50 text-yellow-800' : meta.provenance === 'mixed' ? 'bg-purple-50 text-purple-800' : 'bg-green-50 text-green-800'}`}>
                      {meta.provenance === 'ai' ? 'AI-generated' : meta.provenance === 'mixed' ? 'AI + Human' : 'Human/Admin'}
                    </span>
                    <span className="text-xs text-muted-foreground">Status: {meta.translationStatus}</span>
                  </div>
                );
              })()}

               <label className="block mt-3">Story</label>
               <textarea className="w-full h-24 border p-2" value={storyDraft} onChange={e => setStoryDraft(e.target.value)} />

               <label className="block mt-3">Question</label>
               <textarea className="w-full h-12 border p-2" value={questionDraft} onChange={e => setQuestionDraft(e.target.value)} />

               <div className="flex gap-2 mt-3">
                 <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={submitDraft}>Save Draft</button>
                 <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={approve}>Approve</button>
                 <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={reject}>Reject</button>
                 <button className="px-3 py-1 rounded" onClick={() => setSelected(null)}>Close</button>
               </div>
             </div>
           ) : (
             <div>
               <p>Select a pending translation to review and approve.</p>
             </div>
           )}
         </div>
       </div>
     </div>
   );
};
