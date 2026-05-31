Use the rules in `.github/agents/content.agent.md`.

Task:
Fix, complete, and stabilize the `packages/content/src` package after recent content-platform changes.

Mandatory behavior:
- Make minimal precise fixes only
- Do not redesign architecture
- Do not change DB schema/contracts
- Do not touch apps/*, supabase/*, or other packages
- Keep fixing until validation passes

Mandatory validation before stopping:
.\validate-content-all.ps1

Output format:
- For every changed file:
  - show file path
  - show FULL file content
- End with:

VALIDATION TO RUN:
1. .\validate-content-all.ps1
