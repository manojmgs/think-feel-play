import { useRef, useState } from 'react';
import { Send, Square, Sparkles, FileCode2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import type { ArchitectChatTurn } from '@/services/ollama/ollamaArchitectClient';

const SAMPLE_QUESTIONS = [
  'How does this project’s Clean/Hexagonal Architecture map to Java Spring Ports & Adapters?',
  'Explain the React Context, ServiceProvider, and state/storage architecture in apps/web.',
  'How do Vercel api/* serverless functions and Supabase Auth/RLS work together here?',
  'What ESLint complexity gates, testing layers, and module boundaries does this repo enforce?',
];

function ChatMessageCard({ turn }: { turn: ArchitectChatTurn }) {
  const isUser = turn.role === 'user';
  const matchedPaths = turn.matchedPaths ?? [];

  return (
    <div
      className={`rounded-lg border p-3.5 ${
        isUser ? 'ml-auto max-w-3xl border-indigo-200 bg-indigo-50/70' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-700">
          {isUser ? 'You (Java & React Architect)' : `Ollama Architect · ${turn.model ?? 'model'}`}
        </span>
        {!isUser && turn.latencyMs !== undefined && (
          <span>
            {turn.latencyMs} ms{turn.tokensPerSec ? ` · ${turn.tokensPerSec} tok/s` : ''}
          </span>
        )}
      </div>
      <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{turn.content}</div>
      {matchedPaths.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <FileCode2 className="h-3.5 w-3.5 text-slate-400" />
          {matchedPaths.map((filePath) => (
            <Badge key={filePath} variant="outline" className="font-mono text-[10px]">
              {filePath}
            </Badge>
          ))}
        </div>
      )}
      {turn.thinking && (
        <details className="mt-2 text-xs text-slate-500">
          <summary className="cursor-pointer font-medium hover:text-slate-700">Model reasoning trace</summary>
          <pre className="mt-1.5 whitespace-pre-wrap rounded bg-slate-50 p-2 font-mono text-[11px] text-slate-600">
            {turn.thinking}
          </pre>
        </details>
      )}
    </div>
  );
}

function SampleQuestionChips({
  disabled,
  onSelect,
}: {
  disabled: boolean;
  onSelect: (sample: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {SAMPLE_QUESTIONS.map((sample) => (
        <Button
          key={sample}
          type="button"
          variant="outline"
          size="sm"
          className="h-auto whitespace-normal py-1.5 text-left text-xs"
          disabled={disabled}
          onClick={() => onSelect(sample)}
        >
          {sample}
        </Button>
      ))}
    </div>
  );
}

function QuestionForm(props: {
  question: string;
  onQuestionChange: (v: string) => void;
  disabled: boolean;
  isAsking: boolean;
  onSubmit: () => void;
  onStop: () => void;
}) {
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        props.onSubmit();
      }}
    >
      <Textarea
        aria-label="Architectural question"
        placeholder="Ask anything about packages/*, api/*, apps/web, Clean Architecture, React hooks/contexts, or Java/Spring equivalents..."
        value={props.question}
        onChange={(e) => props.onQuestionChange(e.target.value)}
        rows={3}
        disabled={props.isAsking}
      />
      <div className="flex items-center justify-end gap-2">
        {props.isAsking && (
          <Button type="button" variant="outline" onClick={props.onStop}>
            <Square className="mr-1.5 h-3.5 w-3.5" />
            Stop
          </Button>
        )}
        <Button type="submit" disabled={props.disabled} data-testid="ask-architect-btn">
          <Send className="mr-1.5 h-4 w-4" />
          {props.isAsking ? 'Querying Ollama...' : 'Ask Architect'}
        </Button>
      </div>
    </form>
  );
}

function ChatPanelHeader({
  selectedModel,
  hasTurns,
  onClear,
}: {
  selectedModel: string;
  hasTurns: boolean;
  onClear: () => void;
}) {
  return (
    <CardHeader className="pb-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            Ask About This Project (Java &amp; React Architect Lens)
          </CardTitle>
          <CardDescription>
            Active model: <code className="font-semibold">{selectedModel || 'none selected'}</code>
          </CardDescription>
        </div>
        {hasTurns && (
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            <Trash2 className="mr-1.5 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>
    </CardHeader>
  );
}

interface ArchitectChatPanelProps {
  selectedModel: string;
  turns: ArchitectChatTurn[];
  isAsking: boolean;
  askError: string | null;
  onAsk: (prompt: string, signal: AbortSignal) => Promise<void>;
  onClear: () => void;
}

export function ArchitectChatPanel({
  selectedModel,
  turns,
  isAsking,
  askError,
  onAsk,
  onClear,
}: ArchitectChatPanelProps) {
  const [question, setQuestion] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  async function submitPrompt(rawPrompt?: string) {
    const promptText = (rawPrompt ?? question).trim();
    if (!promptText || !selectedModel || isAsking) return;
    if (!rawPrompt) setQuestion('');

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await onAsk(promptText, controller.signal);
    } finally {
      abortRef.current = null;
    }
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <ChatPanelHeader selectedModel={selectedModel} hasTurns={turns.length > 0} onClear={onClear} />
      <CardContent className="space-y-4">
        <SampleQuestionChips disabled={!selectedModel || isAsking} onSelect={(s) => void submitPrompt(s)} />
        {turns.length > 0 && (
          <div className="space-y-3" data-testid="architect-chat-history">
            {turns.map((turn, idx) => (
              <ChatMessageCard key={`${turn.role}-${idx}`} turn={turn} />
            ))}
          </div>
        )}
        {askError && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{askError}</div>}
        <QuestionForm
          question={question}
          onQuestionChange={setQuestion}
          disabled={!selectedModel || !question.trim() || isAsking}
          isAsking={isAsking}
          onSubmit={() => void submitPrompt()}
          onStop={() => abortRef.current?.abort()}
        />
      </CardContent>
    </Card>
  );
}
