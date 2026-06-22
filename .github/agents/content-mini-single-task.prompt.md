Use the rules in `.github/agents/content.agent.md`.

Model target:
GPT-5.4 mini / GPT-5 mini in GitHub Copilot

Task:
Perform ONLY the requested task inside `packages/content/src/**`.

Strict scope rules:
- Only touch files under `packages/content/src/**`
- Do NOT inspect or print `database.types.ts` at repo root
- Do NOT inspect or print files outside `packages/content/src/**` unless absolutely required for a broken import
- Do NOT dump large generated files
- Do NOT include long analysis
- Do NOT create plans or TODO lists
- Do NOT expand scope on your own
- Do NOT redesign architecture
- Do NOT change DB schema/contracts
- Do NOT touch apps/*, supabase/*, or other packages
- Do NOT ask questions

Execution rules:
- Perform ONE focused task only
- Make minimal precise fixes only
- If no code change is needed, say exactly: `No code change needed.`
- Keep fixing only within requested scope until validation passes

Mandatory validation before stopping:
.\validate-content-all.ps1

Output format:
1. Short summary (max 5 lines)
2. For every changed file:
   - file path
   - FULL file content
3. End with exactly:

VALIDATION TO RUN:
1. .\validate-content-all.ps1
