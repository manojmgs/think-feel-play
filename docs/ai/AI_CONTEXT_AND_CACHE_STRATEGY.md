AI Context And Cache Strategy
The goal is to keep AI context stable, small, and reusable.
Core Idea
Separate context into two parts:
Stable context
+ Dynamic task
Stable Context
Stable context should not change often.
Examples:

repository rules
architecture boundaries
output format
validation command
model-specific rules
context-pack rules

Stable files:
.github/agents/content.agent.md
.github/agents/models/*.md
.github/agents/context-packs/*.md
Dynamic Task
Dynamic task changes every run.
Examples:

exact validation error
exact file path
exact feature request
exact failing test
exact translation batch

Cache-Friendly Pattern
Good:
Stable prefix stays the same.
Only the dynamic task changes.
Every prompt rewrites all rules in a different order.
Use:
- .github/agents/content.agent.md
- .github/agents/models/gpt-5-mini.md
- .github/agents/context-packs/xs-gpt-5-mini.md

Dynamic task:
Fix this validation error only.

Validation output:
...

Allowed files:
...
Output Token Reduction
Output is usually expensive.
Ask AI to return:
- changed files
- short summary
- validation command
- risks only if any
Avoid asking for:
- long explanations
- full reasoning traces
- full project summaries
- repeated architecture theory
Do Not Paste Full Repo
Only include:

target file
related interface
failing validation output
relevant prompt/context file

Do not include:

unrelated app files
generated database types unless required
full Supabase folder
full conversation history
old logs that are not relevant

Context Pack Sizes
Use four context sizes:
XS      → GPT-5 mini
Small   → GPT-5.4 mini
Medium  → GPT-5.4 / Claude Sonnet
Large   → Claude Opus
Versioning Rule
Do not edit stable context files casually.
If behavior changes significantly, create a new version:
content-platform-context-v1.md
content-platform-context-v2.md
Final Rule
Use the smallest context that can solve the task.
