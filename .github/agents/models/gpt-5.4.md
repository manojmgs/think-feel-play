GPT-5.4 Agent Guide
Use GPT-5.4 for medium-cost architecture-aware coding and review.
Best Use Cases

architecture-aware debugging
complex TypeScript mapping issues
service boundary review
reviewing GPT-5 mini output
planning before larger implementation

Avoid

small validation fixes
simple translation
simple formatting
repetitive JSON generation

Recommended Context Pack
Use:
.github/agents/context-packs/medium-gpt-5.4-sonnet.md
Prompt Style
Act as senior architect and implementation reviewer.

Task:
Analyze the issue and recommend the smallest safe implementation.

Do not redesign.
Do not change DB schema.
Return concise implementation guidance.
Behavior

reason before changing
preserve contracts
prefer minimal implementation
identify risk
