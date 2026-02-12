# DB Migrations

SQL-first migrations live in this folder.

## Files

- `*.sql` — ordered migrations (lexicographic order)
- `apply-migrations.ps1` — PowerShell runner (Windows-friendly)
- `apply-migrations.sh` — bash runner (Linux VPS-friendly)

## Strategy

See: `db/MIGRATION_STRATEGY.md`

## Notes

- Today the runners apply files in order and assume idempotency.
- Next hardening step is adding a `schema_migrations` ledger table to skip already-applied migrations.

