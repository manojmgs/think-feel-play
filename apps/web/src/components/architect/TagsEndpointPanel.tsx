import { useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DEFAULT_OLLAMA_BASE_URL,
  PROXY_OLLAMA_BASE_URL,
  formatModelSizeGiB,
  type OllamaTagModel,
  type OllamaTagsTestResult,
} from '@/services/ollama/ollamaArchitectClient';

function formatModelSummary(item: OllamaTagModel): string {
  const details = item.details ?? {};
  const parts = [
    details.family || 'unknown',
    details.parameter_size || 'n/a',
    details.quantization_level || 'n/a',
    formatModelSizeGiB(item.size),
  ];
  return parts.join(' · ');
}

function ModelCard({
  item,
  isSelected,
  onSelect,
}: {
  item: OllamaTagModel;
  isSelected: boolean;
  onSelect: (modelName: string) => void;
}) {
  const caps = item.capabilities ?? [];
  const borderClass = isSelected
    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
    : 'border-slate-200 bg-white hover:border-slate-300';

  return (
    <button
      type="button"
      onClick={() => onSelect(item.name)}
      className={`rounded-lg border p-3 text-left transition ${borderClass}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-slate-900">{item.name}</span>
        {isSelected && <Badge variant="secondary">Active</Badge>}
      </div>
      <p className="mt-1 text-xs text-slate-600">{formatModelSummary(item)}</p>
      {caps.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {caps.map((cap) => (
            <Badge key={cap} variant="outline" className="text-[10px]">
              {cap}
            </Badge>
          ))}
        </div>
      )}
    </button>
  );
}

function TagsStatusBadge({ result }: { result: OllamaTagsTestResult | null }) {
  if (!result) return null;
  return (
    <Badge variant={result.ok ? 'default' : 'destructive'} className="gap-1">
      {result.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
      {result.ok ? `HTTP ${result.status} · ${result.latencyMs} ms` : `Failed · ${result.latencyMs} ms`}
    </Badge>
  );
}

function RawJsonViewer({ rawJson }: { rawJson: string }) {
  const [showRawJson, setShowRawJson] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setShowRawJson((prev) => !prev)}
        className="text-xs font-medium text-indigo-600 hover:underline"
      >
        {showRawJson ? 'Hide raw /api/tags JSON' : 'Show raw /api/tags JSON'}
      </button>
      {showRawJson && (
        <pre className="mt-2 max-h-60 overflow-auto rounded-md bg-slate-950 p-3 font-mono text-xs text-slate-100">
          {rawJson}
        </pre>
      )}
    </div>
  );
}

function EndpointControls(props: {
  baseUrl: string;
  onBaseUrlChange: (url: string) => void;
  onRunTest: () => void;
  isTesting: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        aria-label="Ollama Base URL"
        value={props.baseUrl}
        onChange={(e) => props.onBaseUrlChange(e.target.value)}
        placeholder={DEFAULT_OLLAMA_BASE_URL}
        className="min-w-[240px] flex-1 font-mono text-sm"
      />
      <Button type="button" variant="outline" size="sm" onClick={() => props.onBaseUrlChange(DEFAULT_OLLAMA_BASE_URL)}>
        Direct (:11434)
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => props.onBaseUrlChange(PROXY_OLLAMA_BASE_URL)}>
        Vite Proxy (/ollama)
      </Button>
      <Button type="button" onClick={props.onRunTest} disabled={props.isTesting} data-testid="test-tags-btn">
        <RefreshCw className={`mr-1.5 h-4 w-4 ${props.isTesting ? 'animate-spin' : ''}`} />
        {props.isTesting ? 'Testing...' : 'Test /api/tags'}
      </Button>
    </div>
  );
}

interface TagsEndpointPanelProps {
  baseUrl: string;
  onBaseUrlChange: (url: string) => void;
  onRunTest: () => void;
  isTesting: boolean;
  result: OllamaTagsTestResult | null;
  selectedModel: string;
  onSelectModel: (modelName: string) => void;
}

export function TagsEndpointPanel(props: TagsEndpointPanelProps) {
  const { result, selectedModel, onSelectModel } = props;

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Server className="h-5 w-5 text-indigo-600" />
              Ollama <code>/api/tags</code> Endpoint Tester
            </CardTitle>
            <CardDescription>
              Probes your local Ollama daemon, validates JSON payload, and lists installed models.
            </CardDescription>
          </div>
          <TagsStatusBadge result={result} />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <EndpointControls
          baseUrl={props.baseUrl}
          onBaseUrlChange={props.onBaseUrlChange}
          onRunTest={props.onRunTest}
          isTesting={props.isTesting}
        />

        {result && !result.ok && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <p className="font-medium">Could not reach {result.url}</p>
            <p className="mt-1 font-mono text-xs">{result.error}</p>
          </div>
        )}

        {result?.ok && (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {result.models.map((item) => (
                <ModelCard key={item.name} item={item} isSelected={item.name === selectedModel} onSelect={onSelectModel} />
              ))}
            </div>
            <RawJsonViewer rawJson={result.rawJson} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
