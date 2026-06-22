Small Context Pack — GPT-5.4 Mini
Use this context pack for deterministic content-platform work that needs more context than GPT-5 mini.
Model
GPT-5.4 mini
Include

.github/agents/content.agent.md
.github/agents/content-mini-single-task.prompt.md or .github/agents/content-mini.prompt.md
exact validation output
target files
related content-platform index/export file
related type/interface file if needed

Exclude

unrelated app files
Supabase migrations
generated DB types unless required
long explanations
full repo tree

Best For

several related TypeScript errors
content-platform stabilization
export/import alignment
content schema/type alignment
translation/content generation drafts

Dynamic Task Template
Use:
- .github/agents/content.agent.md
- .github/agents/content-mini.prompt.md
- .github/agents/models/gpt-5.4-mini.md

Task:
Stabilize only the requested content-platform area.

Validation output:
[paste exact output]

Allowed scope:
- packages/content/src/**

Rules:
- minimal precise fixes
- no DB schema changes
- no apps/*
- no supabase/*
