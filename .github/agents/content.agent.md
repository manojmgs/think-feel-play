Use the rules in `.github/agents/content.agent.md`.

Model target:
GPT-5.4 mini / GPT-5 mini in GitHub Copilot

Task:
<ONE FOCUSED TASK ONLY>

Rules:
- minimal precise changes only
- do not redesign architecture
- do not touch other packages
- keep fixing until validation passes
- do not ask questions
- Stay only inside packages/content/src/**
- Do not touch apps/*
- Do not redesign architecture
- Do not change DB schema
- no repository contract changes unless explicitly asked
- minimal changes only
- no scope expansion

Output format:
1. Short summary (max 8 lines)
2. For every changed file:
   - file path
   - what changed
   - only changed code block(s)
3. End with exactly:

VALIDATION TO RUN:
1. .\validate-content-all.ps1