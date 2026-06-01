Medium Context Pack — GPT-5.4 Or Claude Sonnet
Use this context pack for architecture-aware implementation, debugging, and review.
Models
GPT-5.4
Claude Sonnet 4.6
Include

relevant agent rules
architecture summary
affected files
relevant interfaces/contracts
validation output
short explanation of intended behavior
previous mini-model failure summary if applicable

Exclude

full repository
unrelated features
long old logs
unrelated generated files
broad product documents unless needed

Best For

complex TypeScript debugging
multi-file code review
frontend/backend integration review
service boundary decisions
checking GPT-5 mini output

Dynamic Task Template
Use:
- .github/agents/models/gpt-5.4.md
or
- .github/agents/models/claude-sonnet-4.6.md

Task:
Analyze and fix/recommend the smallest safe solution.

Context:
- affected files:
  - [path]
- validation output:
  - [paste]
- expected behavior:
  - [short description]

Rules:
- preserve architecture
- no DB schema changes unless explicitly requested
- avoid broad refactor
- return concise summary and validation command
