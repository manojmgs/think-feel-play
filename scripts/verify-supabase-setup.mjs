import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();

const REQUIRED_MIGRATIONS = [
  {
    file: 'supabase/migrations/2026051701_ftue_rpc.sql',
    checks: [
      'create or replace function ftue_complete_atomic(',
      'security definer',
    ],
  },
  {
    file: 'supabase/migrations/2026051802_mastery_catchup_cron.sql',
    checks: [
      'create extension if not exists pg_cron;',
      'create extension if not exists pg_net;',
      'create table if not exists processed_sessions',
    ],
  },
  {
    file: 'supabase/migrations/2026051902_ftue_email_exists_rpc.sql',
    checks: [
      'create or replace function public.email_exists_for_ftue(p_email text)',
      'grant execute on function public.email_exists_for_ftue(text) to anon;',
      'grant execute on function public.email_exists_for_ftue(text) to authenticated;',
    ],
  },
  {
    file: 'supabase/migrations/20260524_parent_consent.sql',
    checks: [
      'create table if not exists pending_consents',
      'alter table pending_consents enable row level security;',
      "create policy 'anon can insert pending consent'",
    ],
  },
  {
    file: 'supabase/migrations/2026052401_parent_pins.sql',
    checks: [
      'create table if not exists parent_pins',
      'create table if not exists pin_verify_attempts',
      'create table if not exists pin_recovery_sessions',
    ],
  },
];

const ALLOWED_CREATE_CLIENT_FILES = new Set([
  'apps/web/src/lib/supabase.ts',
  'api/_lib/supabaseAdmin.ts',
  'supabase/functions/_shared/supabaseAdmin.ts',
  'apps/web/src/__tests__/supabase/rls.test.ts',
]);

const SCAN_ROOTS = [
  'apps/web/src',
  'api',
  'supabase/functions',
];

function toRepoPath(targetPath) {
  return path.relative(repoRoot, targetPath).replace(/\\/g, '/');
}

function readRepoFile(relativePath) {
  const absolutePath = path.join(repoRoot, relativePath);
  if (!existsSync(absolutePath)) {
    throw new Error(`Missing required file: ${relativePath}`);
  }

  return readFileSync(absolutePath, 'utf8');
}

function assertRequiredMigrations() {
  const failures = [];

  for (const migration of REQUIRED_MIGRATIONS) {
    const content = readRepoFile(migration.file).toLowerCase();
    for (const check of migration.checks) {
      if (!content.includes(check.toLowerCase())) {
        failures.push(`${migration.file} is missing: ${check}`);
      }
    }
  }

  return failures;
}

function assertUniqueMigrationVersions() {
  const migrationsDir = path.join(repoRoot, 'supabase', 'migrations');
  const versions = new Map();

  for (const entry of readdirSync(migrationsDir)) {
    if (!entry.endsWith('.sql')) {
      continue;
    }

    const match = entry.match(/^(\d+)_/);
    if (!match) {
      continue;
    }

    const version = match[1];
    const fileList = versions.get(version) ?? [];
    fileList.push(entry);
    versions.set(version, fileList);
  }

  return Array.from(versions.entries())
    .filter(([, fileList]) => fileList.length > 1)
    .map(([version, fileList]) => `Duplicate migration version ${version}: ${fileList.join(', ')}`);
}

function shouldSkipFile(relativePath) {
  if (relativePath.endsWith('.d.ts')) return true;
  if (/\.(test|spec)\.[cm]?[jt]sx?$/i.test(relativePath)) return true;
  if (relativePath.includes('/__tests__/')) return true;
  return false;
}

function collectSourceFiles(relativeDir) {
  const absoluteDir = path.join(repoRoot, relativeDir);
  if (!existsSync(absoluteDir)) {
    return [];
  }

  const files = [];
  const entries = readdirSync(absoluteDir);

  for (const entry of entries) {
    const absoluteEntry = path.join(absoluteDir, entry);
    const stats = statSync(absoluteEntry);
    if (stats.isDirectory()) {
      files.push(...collectSourceFiles(toRepoPath(absoluteEntry)));
      continue;
    }

    if (/\.[cm]?[jt]sx?$/i.test(entry)) {
      files.push(absoluteEntry);
    }
  }

  return files;
}

function assertCanonicalClientUsage() {
  const violations = [];

  for (const root of SCAN_ROOTS) {
    for (const filePath of collectSourceFiles(root)) {
      const relativePath = toRepoPath(filePath);
      if (shouldSkipFile(relativePath)) {
        continue;
      }

      const content = readFileSync(filePath, 'utf8');
      if (!content.includes('createClient(')) {
        continue;
      }

      if (!ALLOWED_CREATE_CLIENT_FILES.has(relativePath)) {
        violations.push(relativePath);
      }
    }
  }

  return violations;
}

function printSection(title, values) {
  console.log(`\n${title}`);
  for (const value of values) {
    console.log(`  - ${value}`);
  }
}

function main() {
  const migrationFailures = assertRequiredMigrations();
  const duplicateVersions = assertUniqueMigrationVersions();
  const createClientViolations = assertCanonicalClientUsage();

  if (migrationFailures.length > 0 || duplicateVersions.length > 0 || createClientViolations.length > 0) {
    console.error('Supabase verification failed.');

    if (migrationFailures.length > 0) {
      printSection('Missing migration content:', migrationFailures);
    }

    if (createClientViolations.length > 0) {
      printSection('Direct createClient usage found outside canonical helpers:', createClientViolations);
    }

    if (duplicateVersions.length > 0) {
      printSection('Duplicate migration versions:', duplicateVersions);
    }

    process.exitCode = 1;
    return;
  }

  console.log('Supabase verification passed.');
  printSection('Critical migrations verified:', REQUIRED_MIGRATIONS.map(({ file }) => file));
  printSection('Canonical createClient entry points:', Array.from(ALLOWED_CREATE_CLIENT_FILES));
  console.log('\nNext remote steps:');
  console.log('  1. npx supabase link --project-ref <project-ref>');
  console.log('  2. npm run db:status');
  console.log('  3. npm run db:push');
}

main();

