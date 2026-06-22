# Enterprise Anti-Patterns

## Product Anti-Patterns

- Quiz-first design presented as thinking development.
- Points, XP, streak pressure, public rankings, or shame loops.
- Parent/teacher language that labels children instead of patterns.

## Frontend Anti-Patterns

- Business logic in JSX.
- Direct `localStorage` calls in child/dashboard components.
- Raw role/route/storage-key strings scattered across files.
- Ad-hoc language checks instead of registry fallback.

## Backend Anti-Patterns

- Fat route handlers.
- Direct ORM access outside repositories.
- Permission checks only in frontend.
- Non-idempotent workers.

## AI Anti-Patterns

- AI deciding progression or permissions.
- Client-side AI SDK keys.
- Prompt templates embedded in UI code.
- Unfiltered AI output displayed to children.

## Data/Compliance Anti-Patterns

- Collecting data without declared purpose.
- Logs with raw child text, secrets, or full prompts.
- Analytics for advertising or peer ranking.
- Data retention undefined for new fields.

## Architecture Anti-Patterns

- Packages importing from apps.
- Domain engines importing React or browser APIs.
- Demo mode sharing identity/storage boundaries with real accounts.
- Tenant filters applied manually and inconsistently.
- Architecture decisions made only in PR comments.

