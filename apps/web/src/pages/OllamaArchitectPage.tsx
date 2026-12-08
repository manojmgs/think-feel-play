import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { TagsEndpointPanel } from '@/components/architect/TagsEndpointPanel';
import { ArchitectChatPanel } from '@/components/architect/ArchitectChatPanel';
import {
  DEFAULT_OLLAMA_BASE_URL,
  fetchArchitectContext,
  queryOllamaAsArchitect,
  testOllamaTagsEndpoint,
  type ArchitectChatTurn,
  type OllamaTagsTestResult,
} from '@/services/ollama/ollamaArchitectClient';

async function executeArchitectTurn(params: {
  baseUrl: string;
  selectedModel: string;
  turns: ArchitectChatTurn[];
  promptText: string;
  signal: AbortSignal;
}) {
  const ctx = await fetchArchitectContext(params.promptText);
  const reply = await queryOllamaAsArchitect({
    baseUrl: params.baseUrl,
    model: params.selectedModel,
    history: params.turns,
    question: params.promptText,
    contextText: ctx.combinedContext,
    signal: params.signal,
  });

  return {
    source: ctx.source,
    assistantTurn: {
      role: 'assistant' as const,
      content: reply.content || '(Empty response from model)',
      thinking: reply.thinking ?? undefined,
      model: params.selectedModel,
      latencyMs: reply.latencyMs,
      tokensPerSec: reply.tokensPerSec ?? undefined,
      matchedPaths: ctx.matchedFiles.map((f) => f.path),
    },
  };
}

function useOllamaArchitectState() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_OLLAMA_BASE_URL);
  const [tagsResult, setTagsResult] = useState<OllamaTagsTestResult | null>(null);
  const [isTestingTags, setIsTestingTags] = useState(false);
  const [selectedModel, setSelectedModel] = useState('');
  const [turns, setTurns] = useState<ArchitectChatTurn[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [contextSource, setContextSource] = useState<'live-repo' | 'static-fallback' | null>(null);

  const runTagsCheck = useCallback(async () => {
    setIsTestingTags(true);
    const result = await testOllamaTagsEndpoint(baseUrl);
    setTagsResult(result);
    if (result.ok && result.models.length > 0) {
      setSelectedModel((prev) =>
        prev && result.models.some((m) => m.name === prev) ? prev : result.models[0].name,
      );
    }
    setIsTestingTags(false);
  }, [baseUrl]);

  useEffect(() => {
    void runTagsCheck();
  }, [runTagsCheck]);

  const handleAsk = useCallback(
    async (promptText: string, signal: AbortSignal) => {
      setAskError(null);
      setIsAsking(true);
      setTurns((prev) => [...prev, { role: 'user', content: promptText }]);
      try {
        const res = await executeArchitectTurn({ baseUrl, selectedModel, turns, promptText, signal });
        setContextSource(res.source);
        setTurns((prev) => [...prev, res.assistantTurn]);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setAskError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        setIsAsking(false);
      }
    },
    [baseUrl, selectedModel, turns],
  );

  return {
    baseUrl, setBaseUrl, tagsResult, isTestingTags, selectedModel, setSelectedModel,
    turns, clearTurns: () => setTurns([]), isAsking, askError, contextSource, runTagsCheck, handleAsk,
  };
}

export default function OllamaArchitectPage() {
  const state = useOllamaArchitectState();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">PequeMente · Java &amp; React Architect Q&amp;A</h1>
            {state.contextSource && (
              <Badge variant="outline">
                {state.contextSource === 'live-repo' ? 'Live Repo Context Active' : 'Static Brief Fallback'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-600">
            Test <code>localhost:11434/api/tags</code> and query local Ollama models about this project&apos;s architecture.
          </p>
        </header>

        <TagsEndpointPanel
          baseUrl={state.baseUrl}
          onBaseUrlChange={state.setBaseUrl}
          onRunTest={() => void state.runTagsCheck()}
          isTesting={state.isTestingTags}
          result={state.tagsResult}
          selectedModel={state.selectedModel}
          onSelectModel={state.setSelectedModel}
        />

        <ArchitectChatPanel
          selectedModel={state.selectedModel}
          turns={state.turns}
          isAsking={state.isAsking}
          askError={state.askError}
          onAsk={state.handleAsk}
          onClear={state.clearTurns}
        />
      </div>
    </main>
  );
}
