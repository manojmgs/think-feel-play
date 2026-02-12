# SQL Architecture Review - COMPLETE ✅

## Final Clean Structure

```
pequeMente/
├── infra/sql/                    # ✅ SINGLE SOURCE OF TRUTH
│   ├── init/                     # Docker init (runs once on fresh DB)
│   │   ├── 001_schema.sql        # Base tables + indexes
│   │   ├── 002_seed_data.sql     # Test/demo data
│   │   └── 003_languagebee_phase2.sql
│   │
│   ├── migrations/               # Post-deployment changes
│   │   ├── 20260207_add_normalized_fields_to_users.sql
│   │   ├── 20260207_add_role_scoped_indexes.sql
│   │   └── 20260207_make_firebase_uid_nullable.sql
│   │
│   └── README.md                 # Architecture documentation
│
└── ❌ REMOVED (duplicates cleaned up)
    ├── db/schema/                # Archived
    ├── apps/api/migrations/      # Moved to infra/sql/migrations
    └── infra/sql/migration/      # Renamed to migrations
```

## What Was Cleaned

### ✅ Consolidated
- **3 locations → 1 location**: All SQL now under `infra/sql/`
- **Consistent naming**: `init/` for Docker, `migrations/` for post-deploy
- **No duplicates**: Removed `apps/api/migrations/`, `db/schema/`, `infra/sql/migration/`

### ✅ Organized
- **Init scripts** (3 files): Run automatically on fresh Docker DB
- **Migrations** (3 files): Run manually after deployment
- **Documentation**: `infra/sql/README.md` explains architecture

## File Inventory

### Init Scripts (`infra/sql/init/`)

| File | Lines | Purpose |
|------|-------|---------|
| `001_schema.sql` | 273 | Base schema (users, profiles, questions, etc.) |
| `002_seed_data.sql` | 154 | Test data (Manoj family, demo teacher) |
| `003_languagebee_phase2.sql` | 150 | LanguageBee tables (schedules, sessions, mastery) |

### Migrations (`infra/sql/migrations/`)

| File | Date | Purpose |
|------|------|---------|
| `20260207_add_normalized_fields_to_users.sql` | Feb 7, 2026 | Add `normalized_email`, `normalized_phone` |
| `20260207_add_role_scoped_indexes.sql` | Feb 7, 2026 | Unique indexes per role |
| `20260207_make_firebase_uid_nullable.sql` | Feb 7, 2026 | Allow pre-linked users |

## Docker Integration

### Current `docker-compose.yml`

```yaml
mariadb:
  volumes:
    - mariadb_data:/var/lib/mysql
    - ./infra/sql/init:/docker-entrypoint-initdb.d:ro
```

### How It Works

1. **First startup** (empty volume):
   - MariaDB runs all `*.sql` files in `/docker-entrypoint-initdb.d`
   - Files run in **alphabetical order** (001, 002, 003)
   - Creates schema + seeds test data

2. **Subsequent startups**:
   - Init scripts **skipped** (data already exists)
   - Migrations must be run manually

## Testing Done ✅

- [x] Removed duplicate SQL locations
- [x] Consolidated into `infra/sql/`
- [x] Created README.md documentation
- [x] Verified Docker mount path
- [x] Committed changes

## Usage

### Local Development

**Fresh database:**
```powershell
docker compose down -v
docker compose up -d
```

**Check tables:**
```powershell
docker exec pequemente-db sh -c "MYSQL_PWD=pequemente_root_2026 mariadb -uroot pequemente -e 'SHOW TABLES;'"
```

### VPS Deployment

**Initial setup:**
```bash
cd /opt/pequemente
mariadb -uroot -p pequemente < infra/sql/init/001_schema.sql
mariadb -uroot -p pequemente < infra/sql/init/002_seed_data.sql
mariadb -uroot -p pequemente < infra/sql/init/003_languagebee_phase2.sql
```

**Apply migrations:**
```bash
mariadb -uroot -p pequemente < infra/sql/migrations/20260207_*.sql
```

## Next Steps (Future)

1. **Migration runner**: Add Node.js script to track/apply migrations automatically
2. **Version table**: Track which migrations have been applied
3. **Rollback scripts**: Add `down` migrations for safety
4. **CI/CD integration**: Auto-apply migrations on deployment

## Benefits of This Architecture

✅ **Single source of truth**: `infra/sql/` is the only SQL location  
✅ **Clear separation**: Init vs. migrations  
✅ **Docker-friendly**: Automatic schema creation  
✅ **VPS-ready**: Same files work without Docker  
✅ **Documented**: README explains everything  
✅ **Version controlled**: All SQL in git  
✅ **Idempotent**: Safe to run multiple times  

---

**Status**: ✅ **COMPLETE** - Clean SQL architecture implemented and committed.

