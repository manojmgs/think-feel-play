/**
 * Short CLI test program for the local Ollama API at http://localhost:11434/api/tags
 * and optional Java & React Architect chat verification via /api/chat.
 *
 * Usage:
 *   node scripts/test-ollama-tags.mjs
 *   node scripts/test-ollama-tags.mjs --url http://localhost:11434
 *   node scripts/test-ollama-tags.mjs --ask "How is Clean Architecture structured here?"
 */

const DEFAULT_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';

function parseArgs(argv) {
  let baseUrl = DEFAULT_BASE_URL;
  let ask = '';
  let model = '';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--url' && argv[i + 1]) {
      baseUrl = argv[i + 1];
      i += 1;
    } else if (arg === '--ask' && argv[i + 1]) {
      ask = argv[i + 1];
      i += 1;
    } else if (arg === '--model' && argv[i + 1]) {
      model = argv[i + 1];
      i += 1;
    }
  }

  return { baseUrl: baseUrl.replace(/\/+$/, ''), ask, model };
}

function formatGiB(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return 'n/a';
  return `${(bytes / (1024 ** 3)).toFixed(2)} GiB`;
}

async function testTagsEndpoint(baseUrl) {
  const tagsUrl = `${baseUrl}/api/tags`;
  const startedAt = performance.now();
  const response = await fetch(tagsUrl, { headers: { Accept: 'application/json' } });
  const latencyMs = Math.round(performance.now() - startedAt);

  if (!response.ok) {
    throw new Error(`GET ${tagsUrl} returned HTTP ${response.status} ${response.statusText}`);
  }

  const payload = await response.json();
  const models = Array.isArray(payload?.models) ? payload.models : null;
  if (!models) {
    throw new Error(`GET ${tagsUrl} response missing "models" array`);
  }

  console.log(`PASS  GET ${tagsUrl} -> HTTP ${response.status} (${latencyMs} ms)`);
  console.log(`Found ${models.length} model(s):\n`);

  for (const item of models) {
    const details = item.details ?? {};
    const caps = Array.isArray(item.capabilities) ? item.capabilities.join(', ') : 'n/a';
    console.log(
      `- ${item.name} | family=${details.family ?? 'n/a'} | params=${details.parameter_size ?? 'n/a'} | quant=${details.quantization_level ?? 'n/a'} | size=${formatGiB(item.size)} | capabilities=[${caps}]`,
    );
  }

  return models;
}

async function askArchitectQuestion(baseUrl, modelName, question) {
  const chatUrl = `${baseUrl}/api/chat`;
  const startedAt = performance.now();
  const response = await fetch(chatUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelName,
      stream: false,
      messages: [
        {
          role: 'system',
          content:
            'You are a Principal Java and React Architect reviewing the PequeMente (think-feel-play) monorepo: Vite + React 18 + TypeScript frontend in apps/web, Vercel Node 20 serverless functions in api/, Supabase PostgreSQL/Auth/RLS, pnpm workspaces in packages/* (shared, pedagogy, content, analytics, compliance, config, reflection), using Hexagonal/Clean Architecture (ports & adapters) without raw localStorage or TypeScript any.',
        },
        { role: 'user', content: question },
      ],
    }),
  });
  const latencyMs = Math.round(performance.now() - startedAt);

  if (!response.ok) {
    throw new Error(`POST ${chatUrl} returned HTTP ${response.status} ${response.statusText}`);
  }

  const payload = await response.json();
  const answer = payload?.message?.content ?? '';
  console.log(`\nPASS  POST ${chatUrl} (model=${modelName}, ${latencyMs} ms)\n`);
  console.log(answer.trim());
}

async function main() {
  const { baseUrl, ask, model } = parseArgs(process.argv.slice(2));
  const models = await testTagsEndpoint(baseUrl);

  if (ask) {
    const selectedModel = model || models[0]?.name;
    if (!selectedModel) {
      throw new Error('No models returned from /api/tags to run --ask');
    }
    await askArchitectQuestion(baseUrl, selectedModel, ask);
  }
}

main().catch((error) => {
  console.error(`FAIL  ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
