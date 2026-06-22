# AI Agent Usage Guide

This repository uses AI agents as controlled implementation assistants, not as unrestricted redesign tools.

The goal is to use Copilot and external models wisely:

- keep prompts short
- keep context stable
- reduce unnecessary token usage
- protect architecture boundaries
- validate every change
- escalate to stronger models only when needed

## Existing Source Of Truth

The current content-platform agent files remain the source of truth:

- `.github/agents/content.agent.md`
- `.github/agents/content-mini-single-task.prompt.md`
- `.github/agents/content-mini.prompt.md`

Do not duplicate these rules into every new prompt. Reuse them.

## Daily AI Workflow

Use this loop:

```text
Prompt
→ AI makes a small change
→ Run validation
→ Fix only failing issue
→ Validate again
For content-platform work, the normal validation command is:
.\validate-content-all.ps1

Default Prompt Choice
Use:  .github/agents/content-mini-single-task.prompt.md
for daily focused work.
Use it when:

one validation error fails
one file needs a precise fix
one export/import issue exists
one content-platform task is needed
GPT-5 mini or GPT-5.4 mini is enough

Use: .github/agents/content-mini.prompt.md
only when broader package stabilization is needed.
What To Avoid
Avoid:

pasting the whole repository
asking AI to "improve everything"
giving vague tasks
using premium models for small fixes
asking for long explanations
allowing AI to redesign architecture
changing database schema unless explicitly planned
using AI output without validation

Good Prompt Pattern
Use .github/agents/content-mini-single-task.prompt.md

Task:
Fix this validation error only.

Validation output:
[paste exact error]

Allowed files:
- packages/content/src/...

Bad Prompt Pattern
Here is my full project. Improve the architecture and fix all issues.

Output Discipline
Prefer short AI responses:

Changed files:
- ...

Summary:
- ...

Validation:
- .\validate-content-all.ps1

Risks:
- None
Avoid asking for long reasoning unless doing architecture review.
Rule
Start cheap. Escalate only when needed.
