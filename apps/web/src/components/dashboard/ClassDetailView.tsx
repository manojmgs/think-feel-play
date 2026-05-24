import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClassRealtime, type ClassRealtimeAnswer } from '@/hooks/useClassRealtime';

/**
 * ClassDetailView — lightweight class dashboard route for a single classroom.
 */
export function ClassDetailView() {
  const navigate = useNavigate();
  const { classId } = useParams<{ classId: string }>();
  const [answers, setAnswers] = useState<ClassRealtimeAnswer[]>([]);

  useClassRealtime(classId ?? null, (answer) => {
    setAnswers((prev) => [answer, ...prev].slice(0, 12));
  });

  const hasAnswers = answers.length > 0;

  return (
    <div className="min-h-screen bg-muted/20 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <button
          type="button"
          onClick={() => navigate('/teacher')}
          className="self-start rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
        >
          ← Back to classes
        </button>

        <header className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Class overview</p>
          <h1 className="mt-2 text-2xl font-black text-foreground">{classId ?? 'Class'}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Live responses appear here as students connect.
          </p>
        </header>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold text-foreground">Students</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This route is ready for a class roster and heatmap view.
          </p>
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-sm text-muted-foreground">
            No students are shown yet.
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold text-foreground">Live updates</h2>
          {!hasAnswers ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No live responses yet. When students answer, the feed will update automatically.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {answers.map((answer) => (
                <li key={answer.id} className="rounded-2xl border border-border bg-muted/30 p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    <span className="font-semibold text-foreground">Child</span>
                    <span>•</span>
                    <span>{new Date(answer.created_at).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span>{answer.question_id ?? 'Session response'}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}


