XS Context Pack — GPT-5 Mini
Use this context pack for the cheapest focused work.
Model
GPT-5 mini
Include

.github/agents/content.agent.md when content-platform rules are needed
.github/agents/content-mini-single-task.prompt.md
exact validation error
exact target file
one related interface/export file only if required

Exclude

full repository
apps/*
supabase/*
generated database types unless absolutely required
long logs
broad architecture docs
unrelated files

Best For

one TypeScript error
one import/export issue
one content-platform file repair
one small documentation change

Dynamic Task Template
Use:
- .github/agents/content-mini-single-task.prompt.md
- .github/agents/models/gpt-5-mini.md

Task:
Fix only the issue below.

Validation output:
[paste exact error]

Allowed files:
- [path]

Rules:
- one focused fix only
- no redesign
- no DB schema changes
- keep output short
