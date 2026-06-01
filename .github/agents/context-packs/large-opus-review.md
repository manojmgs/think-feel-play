Large Context Pack — Claude Opus Review
Use this context pack only for premium review and high-value reasoning.
Model
Claude Opus 4.8
Include

product objective
education/psychology criteria
age-band rules
sample question set
content safety checklist
known risks
expected review output

Exclude

routine code files
validation noise
simple TypeScript errors
unrelated docs
full repo

Best For

child psychology review
EQ content review
teacher-quality review
final curated content approval
high-stakes architecture decision review

Dynamic Task Template
Use:
- .github/agents/models/claude-opus-4.8.md

Task:
Review the provided educational content for quality, age suitability, learning value, clarity, and risk.

Content:
[paste selected content only]

Return:
- approval status: approved / needs changes / rejected
- critical issues
- suggested improvements
- concise final recommendation

Rules:
- do not rewrite everything unless asked
- keep output concise
- focus on review quality
