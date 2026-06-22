AI Model Routing Guide
Use models as a cost-controlled escalation ladder.
Model Ladder
1. GPT-5 mini
2. GPT-5.4 mini
3. GPT-5.4 or Claude Sonnet 4.6
4. Claude Opus 4.8
GPT-5 Mini
Use for the cheapest focused work.
Best for:

one-file fixes
simple TypeScript errors
small import/export repair
short JSON generation
small translation batches
validation-failure repair
short documentation updates

Avoid for:

large architecture reasoning
multi-module refactors
complex product decisions
child psychology / premium education review

Recommended prompt:
Use .github/agents/content-mini-single-task.prompt.md

Task:
Fix only the failing issue below.

Rules:
- Minimal change only
- Do not redesign
- Do not change DB schema
- Keep output short
GPT-5.4 Mini
Use when GPT-5 mini needs more strength or context.
Best for:

deterministic multi-file content work
broader content package stabilization
content schema alignment
translation pipeline drafts
question-set batch drafts

Avoid for:

premium final review
high-stakes psychology/education judgment
broad architecture redesign

GPT-5.4
Use for medium-cost architecture-aware implementation.
Best for:

architecture review
complex TypeScript debugging
service boundary decisions
reviewing GPT-5 mini output
planning before implementation

Avoid for:

tiny routine fixes
simple formatting
simple translations

Claude Sonnet 4.6
Use as a balanced coding/debugging model.
Best for:

frontend implementation
React/Next.js cleanup
moderate debugging
code readability review
multi-file coding tasks

Avoid for:

cheap repetitive generation
premium child psychology review
tasks GPT-5 mini can solve

Claude Opus 4.8
Use rarely.
Best for:

premium education review
child psychology / EQ-sensitive review
teacher-quality content evaluation
final curated question-set review
high-stakes architecture trade-off analysis

Avoid for:

routine coding
simple bug fixes
translations
validation repair
formatting

Escalation Rule
Use this rule:
Start with GPT-5 mini.
If validation fails twice, use GPT-5.4 mini.
If architecture or complex debugging is needed, use GPT-5.4 or Claude Sonnet.
Use Claude Opus only for premium/high-stakes review.
Fix one failing TypeScript import
→ GPT-5 mini

Fix multiple content-platform export issues
→ GPT-5.4 mini

Debug complex type mapping
→ GPT-5.4 or Claude Sonnet

Review EQ content for age suitability
→ Claude Opus

Generate draft translations
→ GPT-5 mini or GPT-5.4 mini

Final educational content review
→ Claude Opus
