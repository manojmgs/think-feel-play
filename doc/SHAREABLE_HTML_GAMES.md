# Shareable HTML Games

## What was added

Two standalone HTML games are now available inside the current web app through deep-linkable React routes:

- `/play/carrera-espanola`
- `/play/tactac-minds`

There is also a small index page at:

- `/play`

## Asset locations

Raw HTML files are served from `apps/web/public/embedded-games/`:

- `apps/web/public/embedded-games/carrera-espanola/index.html`
- `apps/web/public/embedded-games/tactac-minds/index.html`

## Why this architecture

This keeps the imported HTML isolated from the main React runtime:

- no CSS leakage into the app shell
- no need to rewrite the games into React immediately
- deep links remain clean and shareable
- refresh/direct-load continues to work because the app already has SPA redirects configured

## Important boundary

These routes are intentionally **not** wired into:

- adaptive progression
- canonical skill tracking
- parental controls
- pedagogy-locked age-band mapping

That avoids violating the current pedagogy and taxonomy constraints until explicit age/skill mapping is provided.

