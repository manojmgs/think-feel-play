/**
 * TeacherEQQuestionForm — Teacher-persona wrapper around EQQuestionUploadWizard.
 *
 * Adds:
 *  - Role guard (teacherAdmin / collegeAdmin only)
 *  - "Submit for approval" label reminder
 *  - Back navigation
 *  - "My Questions" list with rejection notes
 */

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import { EQQuestionUploadWizard } from '../eq-question-upload/EQQuestionUploadWizard';
import { EQAdminApprovalQueue } from '../eq-question-upload/EQAdminApprovalQueue';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

type View = 'list' | 'create';

interface MyQuestion {
  id: string;
  skill_focus: string;
  age_group: string;
  difficulty: string;
  status: 'draft' | 'active' | 'archived';
  is_approved: boolean;
  created_at: string;
  question_data?: { _rejection?: { reason: string } };
}

type QuestionStatusFilter = 'draft' | 'active';

function MyQuestionsList({ token }: { token: string }) {
  const [statusFilter, setStatusFilter] = useState<QuestionStatusFilter>('draft');
  const [questions, setQuestions] = useState<MyQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (status: QuestionStatusFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/eq-questions?route=list&status=${status}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json() as MyQuestion[];
      setQuestions(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Load error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(statusFilter); }, [load, statusFilter]);

  const handleTabChange = (s: QuestionStatusFilter) => {
    setStatusFilter(s);
    setQuestions([]);
  };

  const emptyLabel = statusFilter === 'draft'
    ? 'No pending questions. Questions awaiting review will appear here.'
    : 'No approved questions yet. Submitted questions appear here once an admin approves them.';

  return (
    <div className="space-y-3">
      {/* Draft / Active tab toggle */}
      <div className="flex items-center gap-2">
        <div className="flex rounded-lg border overflow-hidden text-xs">
          <button
            onClick={() => handleTabChange('draft')}
            className={`px-3 py-1.5 font-semibold transition-colors ${
              statusFilter === 'draft'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            ⏳ Pending
          </button>
          <button
            onClick={() => handleTabChange('active')}
            className={`px-3 py-1.5 font-semibold transition-colors ${
              statusFilter === 'active'
                ? 'bg-emerald-600 text-white'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            ✅ Approved
          </button>
        </div>
        <Button variant="ghost" size="sm" onClick={() => load(statusFilter)} className="gap-1 text-xs ml-auto">
          <RefreshCw className="w-3 h-3" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
      ) : questions.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-xl text-muted-foreground text-sm">
          <p>{emptyLabel}</p>
          {statusFilter === 'draft' && (
            <p className="text-xs mt-1">Click "Create EQ Question" to get started.</p>
          )}
        </div>
      ) : (
        questions.map(q => {
          const rejection = (q.question_data as { _rejection?: { reason: string } } | undefined)?._rejection;
          return (
            <div key={q.id} className="rounded-xl border border-border p-4 space-y-1 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs text-muted-foreground">{q.skill_focus || '—'}</span>
                <Badge variant="outline" className="text-xs">Ages {q.age_group}</Badge>
                <Badge className="text-xs capitalize">{q.difficulty}</Badge>
                <Badge
                  variant={q.status === 'active' ? 'default' : 'secondary'}
                  className={`text-xs ${q.status === 'active' ? 'bg-emerald-600 text-white' : ''}`}
                >
                  {q.is_approved ? '✅ Approved' : q.status === 'draft' ? '⏳ Pending' : q.status}
                </Badge>
                <span className="text-xs text-muted-foreground ml-auto">
                  {new Date(q.created_at).toLocaleDateString()}
                </span>
              </div>
              {rejection && (
                <div className="mt-2 rounded-lg bg-destructive/10 border border-destructive/20 p-2 text-xs text-destructive">
                  <strong>Rejected:</strong> {rejection.reason}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export function TeacherEQQuestionPanel() {
  const { user } = useAuth();
  const [view, setView] = useState<View>('list');
  const [successId, setSuccessId] = useState<string | null>(null);
  const [token, setToken] = useState<string>('');

  // Resolve Firebase token once on mount
  useEffect(() => {
    const authClient = (window as Window & { __authClient?: { currentUser?: { getIdToken: () => Promise<string> } } }).__authClient;
    authClient?.currentUser?.getIdToken().then(t => setToken(t)).catch(() => {/* ignore */});
  }, []);

  const isTeacher = user.role === 'teacherAdmin' || user.role === 'collegeAdmin';
  const isAdmin = user.role === 'admin';

  if (!isTeacher && !isAdmin) {
    return (
      <Alert>
        <AlertTitle>Access Restricted</AlertTitle>
        <AlertDescription>
          EQ question creation is available for Teacher and Admin accounts.
        </AlertDescription>
      </Alert>
    );
  }

  if (view === 'create') {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setView('list'); setSuccessId(null); }}
          className="gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Back to questions
        </Button>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div className="text-sm text-blue-700">
              <p className="font-semibold mb-1">Teacher Question Creation</p>
              <ul className="list-disc list-inside space-y-0.5 text-xs">
                <li>Your question will be submitted for <strong>Admin review</strong> before it appears in the game.</li>
                <li>All three languages (English, Hindi, Spanish) are required.</li>
                <li>Never use "correct/incorrect" — the system uses consequences, not judgment.</li>
                <li>Child progress data is <strong>never affected</strong> until your question is approved and played.</li>
              </ul>
            </div>
          </div>
        </div>

        {successId && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-700">
            ✅ Question #{successId} submitted! An admin will review it shortly.
          </div>
        )}

        <EQQuestionUploadWizard
          creatorType={isAdmin ? 'admin' : 'teacher'}
          onSuccess={(id) => { setSuccessId(id); setView('list'); }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">🧠 EQ Question Library</h3>
        <Button onClick={() => setView('create')} className="gap-1">
          <BookOpen className="w-4 h-4" /> Create EQ Question
        </Button>
      </div>

      {isAdmin ? (
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">⏳ Pending Approval</TabsTrigger>
            <TabsTrigger value="mine">✍️ My Questions</TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            <EQAdminApprovalQueue />
          </TabsContent>
          <TabsContent value="mine">
            <MyQuestionsList token={token} />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700">
            <p className="font-semibold">📋 Your submitted questions</p>
            <p className="text-xs mt-0.5">Questions pending approval are shown below. Rejected questions show the admin's feedback.</p>
          </div>
          <MyQuestionsList token={token} />
        </div>
      )}
    </div>
  );
}

