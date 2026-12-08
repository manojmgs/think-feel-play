export const DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434';
export const PROXY_OLLAMA_BASE_URL = '/ollama';

export interface OllamaModelDetails {
  family?: string;
  families?: string[];
  parameter_size?: string;
  quantization_level?: string;
  context_length?: number;
  format?: string;
}

export interface OllamaTagModel {
  name: string;
  model: string;
  size: number;
  modified_at?: string;
  digest?: string;
  details?: OllamaModelDetails;
  capabilities?: string[];
}

export interface OllamaTagsTestResult {
  ok: boolean;
  url: string;
  status: number | null;
  latencyMs: number;
  models: OllamaTagModel[];
  rawJson: string;
  error: string | null;
}

export interface MatchedContextFile {
  path: string;
  score: number;
  excerpt: string;
}

export interface ArchitectContextResult {
  source: 'live-repo' | 'static-fallback';
  repoSummary: string;
  matchedFiles: MatchedContextFile[];
  combinedContext: string;
}

export interface ArchitectChatTurn {
  role: 'user' | 'assistant';
  content: string;
  thinking?: string;
  model?: string;
  latencyMs?: number;
  tokensPerSec?: number;
  matchedPaths?: string[];
}

export interface OllamaAskResult {
  content: string;
  thinking: string | null;
  latencyMs: number;
  evalCount: number | null;
  tokensPerSec: number | null;
}

export const STATIC_PROJECT_BRIEF = [
  'Project: PequeMente (think-feel-play) — Thinking OS for ages 3-17.',
  'Frontend: apps/web — Vite + React 18 + TypeScript + Tailwind + shadcn/ui + React Router v6 + TanStack Query.',
  'Backend: api/ — Vercel Node 20 serverless functions with Supabase JWT verification.',
  'Database/Auth: Supabase PostgreSQL + Auth + RLS (supabase/).',
  'Workspace packages (packages/): shared, pedagogy, content, analytics, compliance, config, reflection.',
  'Architecture rules: Hexagonal/Clean Architecture (pure domain/ with ports, infra/ adapters like BrowserLocalStorageAdapter for IStoragePort), no raw localStorage, no TypeScript any, ESLint complexity <= 10, qualityRank (0|1|2|3) instead of isCorrect.',
].join('\n');

export function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return DEFAULT_OLLAMA_BASE_URL;
  return trimmed.replace(/\/+$/, '');
}

export function formatModelSizeGiB(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'n/a';
  return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
}

function extractModels(payload: unknown): OllamaTagModel[] {
  if (typeof payload !== 'object' || payload === null) return [];
  const maybeModels = (payload as { models?: unknown }).models;
  return Array.isArray(maybeModels) ? (maybeModels as OllamaTagModel[]) : [];
}

export async function testOllamaTagsEndpoint(baseUrl: string): Promise<OllamaTagsTestResult> {
  const normalized = normalizeBaseUrl(baseUrl);
  const url = `${normalized}/api/tags`;
  const startedAt = performance.now();

  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    const latencyMs = Math.round(performance.now() - startedAt);
    const rawJson = await response.text();

    if (!response.ok) {
      return {
        ok: false,
        url,
        status: response.status,
        latencyMs,
        models: [],
        rawJson,
        error: `HTTP ${response.status} ${response.statusText}`,
      };
    }

    const parsed: unknown = JSON.parse(rawJson);
    return {
      ok: true,
      url,
      status: response.status,
      latencyMs,
      models: extractModels(parsed),
      rawJson: JSON.stringify(parsed, null, 2),
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      url,
      status: null,
      latencyMs: Math.round(performance.now() - startedAt),
      models: [],
      rawJson: '',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function formatContextFiles(files: MatchedContextFile[]): string {
  if (files.length === 0) return 'No matching file excerpts loaded.';
  return files
    .map((file) => `--- FILE: ${file.path} ---\n${file.excerpt}`)
    .join('\n\n');
}

export async function fetchArchitectContext(question: string): Promise<ArchitectContextResult> {
  try {
    const response = await fetch(`/__architect/context?q=${encodeURIComponent(question)}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as {
      repoSummary?: string;
      matchedFiles?: MatchedContextFile[];
    };
    const repoSummary = data.repoSummary ?? '';
    const matchedFiles = Array.isArray(data.matchedFiles) ? data.matchedFiles : [];

    return {
      source: 'live-repo',
      repoSummary,
      matchedFiles,
      combinedContext: `${STATIC_PROJECT_BRIEF}\n\n${repoSummary}\n\n${formatContextFiles(matchedFiles)}`,
    };
  } catch {
    return {
      source: 'static-fallback',
      repoSummary: STATIC_PROJECT_BRIEF,
      matchedFiles: [],
      combinedContext: STATIC_PROJECT_BRIEF,
    };
  }
}

export function buildArchitectSystemPrompt(projectContext: string): string {
  return [
    'You are a Principal Java and React Software Architect answering questions about the PequeMente (think-feel-play) codebase.',
    'Explain clearly with concrete file paths, TypeScript/React patterns, and when useful draw analogies to Java / Spring / Hexagonal Architecture equivalents (e.g., Ports & Adapters, DI, DTO validation, stateless controllers).',
    'Ground every claim in the PROJECT CONTEXT below. If a detail is not in the provided context, explicitly say so instead of guessing.',
    '',
    'PROJECT CONTEXT:',
    projectContext,
  ].join('\n');
}

function computeTokensPerSec(evalCount: unknown, evalDuration: unknown): number | null {
  if (typeof evalCount !== 'number' || typeof evalDuration !== 'number' || evalDuration <= 0) {
    return null;
  }
  return Number((evalCount / (evalDuration / 1e9)).toFixed(1));
}

export async function queryOllamaAsArchitect(params: {
  baseUrl: string;
  model: string;
  history: ArchitectChatTurn[];
  question: string;
  contextText: string;
  signal?: AbortSignal;
}): Promise<OllamaAskResult> {
  const url = `${normalizeBaseUrl(params.baseUrl)}/api/chat`;
  const startedAt = performance.now();

  const messages = [
    { role: 'system', content: buildArchitectSystemPrompt(params.contextText) },
    ...params.history.slice(-6).map((turn) => ({ role: turn.role, content: turn.content })),
    { role: 'user', content: params.question },
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: params.signal,
    body: JSON.stringify({ model: params.model, stream: false, messages }),
  });

  const latencyMs = Math.round(performance.now() - startedAt);
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`POST ${url} failed (${response.status}): ${errText || response.statusText}`);
  }

  const payload = (await response.json()) as {
    message?: { content?: string; thinking?: string };
    eval_count?: number;
    eval_duration?: number;
  };

  return {
    content: payload.message?.content?.trim() ?? '',
    thinking: payload.message?.thinking?.trim() || null,
    latencyMs,
    evalCount: typeof payload.eval_count === 'number' ? payload.eval_count : null,
    tokensPerSec: computeTokensPerSec(payload.eval_count, payload.eval_duration),
  };
}
