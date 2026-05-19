# Supabase Edge Functions

This directory contains the Bucket C Edge Functions for PequeMente.

## Functions

- `ftue-complete`
- `ftue-account-delete`
- `session-end`
- `schools-create`
- `orgs-create`
- `classes-join-request`
- `admin-user-actions`
- `admin-school-actions`

## Runtime

These handlers are intended for the Supabase Edge runtime (Deno).
Use `Deno.env.get(...)` for secrets and the shared helper in `supabase/functions/_shared/auth.ts`.

