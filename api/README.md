# Serverless API Handlers

This directory contains the lightweight API handlers that sit in front of Supabase-backed data flows where the browser should not talk to privileged logic directly.

## Environment variables

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## Notes

- Authentication is centralized in `api/_lib/auth.ts`.
- Route rewrites are defined in `vercel.json`.
- The product direction is browser-first Vite + Supabase. These handlers should stay thin and only exist where platform-side verification or elevated access is required.

