import React, { useState } from 'react';
import type { SupportedLanguage } from '@/contexts/i18n';
import { TranslationRequestService, RequesterType } from '@/services/translation/TranslationRequestService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';

type UploadOption = {
  text?: Partial<Record<SupportedLanguage, string>>;
  feedback?: Partial<Record<SupportedLanguage, string>>;
  wrongReason?: Partial<Record<SupportedLanguage, string>>;
};

type UploadItem = {
  questionId: string;
  language: SupportedLanguage;
  story?: Partial<Record<SupportedLanguage, string>>;
  question?: Partial<Record<SupportedLanguage, string>>;
  options?: UploadOption[];
};

// Types used for the import payload (match service expectations)
type ImportOption = { text?: Partial<Record<SupportedLanguage,string>> & Record<'en',string>; feedback?: Partial<Record<SupportedLanguage,string>> & Record<'en',string>; wrongReason?: Partial<Record<SupportedLanguage,string>> & Record<'en',string> };

type ImportItem = { questionId: string; language: SupportedLanguage; story?: Partial<Record<SupportedLanguage,string>> & Record<'en',string>; question?: Partial<Record<SupportedLanguage,string>> & Record<'en',string>; options?: ImportOption[] };

type ImportResult = { questionId: string; language: SupportedLanguage; status: 'applied' | 'skipped' | 'error'; reason?: string };

// Simple JSON template generator
const makeTemplate = (language: SupportedLanguage) => ({
  translations: [
    {
      questionId: 'question-1',
      language,
      story: { [language]: 'Translated story text here' },
      question: { [language]: 'Translated question text here' },
      options: [
        { text: { [language]: 'Option A' }, feedback: { [language]: 'Feedback for A' } },
        { text: { [language]: 'Option B' }, feedback: { [language]: 'Feedback for B' } }
      ]
    }
  ]
});

export const TranslationUploader: React.FC = () => {
  const [language, setLanguage] = useState<SupportedLanguage>('es');
  const [fileName, setFileName] = useState<string | null>(null);
  const { user } = useAuth();

  // New state: store last import results so they can be exported
  const [importResults, setImportResults] = useState<ImportResult[] | null>(null);
  // Stage payload so confirmation modal can present uploader info before executing
  const [stagedPayload, setStagedPayload] = useState<ImportItem[] | null>(null);
  const [stagedUploader, setStagedUploader] = useState<{ id: string | null; type: RequesterType } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const downloadTemplate = () => {
    const tpl = makeTemplate(language);
    const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-template-${language}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadReport = (results: ImportResult[] | null) => {
    const data = results || importResults || [];
    const blob = new Blob([JSON.stringify({ results: data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-import-report-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const mapRoleToRequesterType = (role?: string) => {
    if (!role) return 'system' as const;
    if (role === 'systemAdmin') return 'admin' as const;
    if (role === 'parent' || role === 'parentAdmin') return 'parent' as const;
    if (role === 'teacher' || role === 'teacherAdmin' || role === 'schoolAdmin' || role === 'orgAdmin' || role === 'collegeAdmin') return 'teacher' as const;
    return 'system' as const;
  };

  const executeImport = (payload: ImportItem[], uploaderId: string | null, uploaderType: RequesterType) => {
    try {
      const res = TranslationRequestService.importTranslations(payload, uploaderId, uploaderType);
      setImportResults(res as ImportResult[]);
      const applied = res.filter((r: ImportResult) => r.status === 'applied').length;
      const errors = res.filter((r: ImportResult) => r.status === 'error');
      toast({ title: 'Upload complete', description: `Applied: ${applied}, Errors: ${errors.length}` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast({ title: 'Upload failed', description: msg });
    } finally {
      // clear staged
      setStagedPayload(null);
      setStagedUploader(null);
      setShowConfirm(false);
    }
  };

  const handleFile = async (f: File | null) => {
    if (!f) return;
    setFileName(f.name);
    try {
      const text = await f.text();
      const parsed = JSON.parse(text);
      const entriesRaw = Array.isArray(parsed) ? parsed : (parsed.translations || []);
      if (!Array.isArray(entriesRaw) || entriesRaw.length === 0) {
        toast({ title: 'Invalid file', description: 'No translations found in uploaded file' });
        return;
      }

      // Strongly validate and normalize each entry
      const entries: UploadItem[] = entriesRaw.map((raw) => {
        if (typeof raw !== 'object' || raw === null) throw new Error('Invalid entry format');
        const r = raw as Record<string, unknown>;
        const questionId = String(r.questionId ?? '').trim();
        const language = String(r.language ?? '').trim() as SupportedLanguage;
        if (!questionId || !language) throw new Error('Each item must contain questionId and language');

        // Normalize story and ensure 'en' key exists (required shape for import)
        let story: Partial<Record<SupportedLanguage, string>> | undefined = undefined;
        if (r.story && typeof r.story === 'object') {
          story = {} as Partial<Record<SupportedLanguage, string>>;
          const srec = r.story as Record<string, unknown>;
          Object.entries(srec).forEach(([k, v]) => { if (typeof v === 'string') (story as Record<string, string>)[k] = v; });
          if (!('en' in story)) (story as Record<string, string>).en = '';
        }

        // Normalize question and ensure 'en'
        let question: Partial<Record<SupportedLanguage, string>> | undefined = undefined;
        if (r.question && typeof r.question === 'object') {
          question = {} as Partial<Record<SupportedLanguage, string>>;
          const qrec = r.question as Record<string, unknown>;
          Object.entries(qrec).forEach(([k, v]) => { if (typeof v === 'string') (question as Record<string, string>)[k] = v; });
          if (!('en' in question)) (question as Record<string, string>).en = '';
        }

        // Normalize options
        let options: UploadOption[] | undefined = undefined;
        if (Array.isArray(r.options)) {
          options = (r.options as unknown[]).map(o => {
            const optObj: UploadOption = {};
            if (o && typeof o === 'object') {
              const orec = o as Record<string, unknown>;
              if (orec.text && typeof orec.text === 'object') {
                optObj.text = {} as Partial<Record<SupportedLanguage, string>>;
                const trec = orec.text as Record<string, unknown>;
                Object.entries(trec).forEach(([k, v]) => { if (typeof v === 'string') (optObj.text as Record<string, string>)[k] = v; });
                if (!('en' in (optObj.text as Record<string, string>))) (optObj.text as Record<string, string>).en = '';
              }
              if (orec.feedback && typeof orec.feedback === 'object') {
                optObj.feedback = {} as Partial<Record<SupportedLanguage, string>>;
                const frec = orec.feedback as Record<string, unknown>;
                Object.entries(frec).forEach(([k, v]) => { if (typeof v === 'string') (optObj.feedback as Record<string, string>)[k] = v; });
                if (!('en' in (optObj.feedback as Record<string, string>))) (optObj.feedback as Record<string, string>).en = '';
              }
              if (orec.wrongReason && typeof orec.wrongReason === 'object') {
                optObj.wrongReason = {} as Partial<Record<SupportedLanguage, string>>;
                const wrec = orec.wrongReason as Record<string, unknown>;
                Object.entries(wrec).forEach(([k, v]) => { if (typeof v === 'string') (optObj.wrongReason as Record<string, string>)[k] = v; });
                if (!('en' in (optObj.wrongReason as Record<string, string>))) (optObj.wrongReason as Record<string, string>).en = '';
              }
            }
            return optObj;
          });
        }

        return {
          questionId,
          language,
          story: story as UploadItem['story'] | undefined,
          question: question as UploadItem['question'] | undefined,
          options,
        };
      });

      const mismatches = entries.filter((n) => n.language !== language);
      if (mismatches.length) {
        toast({ title: 'Language mismatch', description: 'Uploaded items include entries for other languages. Please upload matched language file.' });
        return;
      }

      const uploaderType = mapRoleToRequesterType(user?.role) as RequesterType;
      const uploaderId = user?.id ?? null;

      const importPayload: ImportItem[] = entries.map(e => {
        const storyTyped = e.story ? ({ ...(e.story as Record<string,string>), en: (e.story as Record<string,string>).en ?? '' }) as Partial<Record<SupportedLanguage,string>> & Record<'en',string> : undefined;
        const questionTyped = e.question ? ({ ...(e.question as Record<string,string>), en: (e.question as Record<string,string>).en ?? '' }) as Partial<Record<SupportedLanguage,string>> & Record<'en',string> : undefined;

        const optionsTyped = e.options ? e.options.map(opt => {
          const textTyped = opt.text ? ({ ...(opt.text as Record<string,string>), en: (opt.text as Record<string,string>).en ?? '' }) as Partial<Record<SupportedLanguage,string>> & Record<'en',string> : undefined;
          const feedbackTyped = opt.feedback ? ({ ...(opt.feedback as Record<string,string>), en: (opt.feedback as Record<string,string>).en ?? '' }) as Partial<Record<SupportedLanguage,string>> & Record<'en',string> : undefined;
          const wrongTyped = opt.wrongReason ? ({ ...(opt.wrongReason as Record<string,string>), en: (opt.wrongReason as Record<string,string>).en ?? '' }) as Partial<Record<SupportedLanguage,string>> & Record<'en',string> : undefined;
          return { text: textTyped, feedback: feedbackTyped, wrongReason: wrongTyped } as ImportOption;
        }) : undefined;

        return {
          questionId: e.questionId,
          language: e.language,
          story: storyTyped,
          question: questionTyped,
          options: optionsTyped,
        } as ImportItem;
      });

      // If uploader is trusted role require explicit confirmation before executing auto-approve
      const trusted = uploaderType === 'admin' || uploaderType === 'teacher' || uploaderType === 'parent';
      if (trusted) {
        // Stage payload and show confirm modal
        setStagedPayload(importPayload);
        setStagedUploader({ id: uploaderId, type: uploaderType });
        setShowConfirm(true);
        return;
      }

      // Non-trusted: execute immediately
      executeImport(importPayload, uploaderId, uploaderType);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast({ title: 'Upload failed', description: msg });
    }
  };

  return (
    <div className="p-4 border rounded mb-4 bg-card">
      <h3 className="font-semibold mb-2">Bulk Translation Upload</h3>
      <div className="flex items-center gap-3">
        <label className="block">
          <span className="text-sm">Language</span>
          <select value={language} onChange={e => setLanguage(e.target.value as SupportedLanguage)} className="ml-2 p-1 border rounded">
            <option value="es">Spanish (es)</option>
            <option value="hi">Hindi (hi)</option>
            <option value="de">German (de)</option>
            <option value="ar">Arabic (ar)</option>
          </select>
        </label>

        <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={downloadTemplate}>Download JSON Template</button>

        <label className="ml-4">
          <input type="file" accept="application/json" onChange={e => handleFile(e.target.files ? e.target.files[0] : null)} />
        </label>

        <div className="ml-auto text-sm text-muted-foreground">{fileName || 'No file selected'}</div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button className="px-2 py-1 border rounded" onClick={() => downloadReport(null)} disabled={!importResults}>Export Import Report</button>
        {importResults && <div className="text-sm text-muted-foreground">Last import: {importResults.length} items</div>}
      </div>

      <p className="text-xs text-muted-foreground mt-2">Note: Uploads by Admin/Teacher/Parent are auto-approved and will not show the AI-warning.</p>

      {/* Confirmation modal - simple inline implementation */}
      {showConfirm && stagedPayload && stagedUploader && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded shadow-lg w-11/12 max-w-xl">
            <h4 className="font-semibold mb-2">Confirm Auto-Approve Upload</h4>
            <p className="text-sm mb-2">You are about to auto-approve translations as <strong>{stagedUploader.type}</strong>. This action will immediately mark translations as approved and apply them to the question bank.</p>
            <p className="text-sm mb-4">Uploader ID: <code>{stagedUploader.id || 'anonymous'}</code></p>
            <div className="flex justify-end gap-2">
              <button className="px-3 py-1 border rounded" onClick={() => { setShowConfirm(false); setStagedPayload(null); setStagedUploader(null); }}>Cancel</button>
              <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={() => executeImport(stagedPayload!, stagedUploader!.id, stagedUploader!.type)}>Confirm and Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
