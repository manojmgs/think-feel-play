# Identity & Canonical IDs

## Goals
- Keep `userId` and `profileId` separate (no mixing).
- Always store sessions using **canonical** `gameId`.
- Make analytics logs readable in local/dev.

## Sources of truth
- `IdentityResolver.resolve()` => returns `{ profileId, userId?, emailOrPhone?, displayName? }`
- `CanonicalIds.gameId(raw)` => canonical game ids

## Recommended usage
### In a game route
1. Resolve identity from auth context
2. Use `ctx.profileId` for session storage
3. Use `IdentityResolver.getAnalyticsLabel(ctx)` for analytics `displayName`

### In session saving
Always call:
- `UnifiedSessionService.saveSession({ gameId: CanonicalIds.gameId(rawGameId), profileId: ctx.profileId, ... })`
