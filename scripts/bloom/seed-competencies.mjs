#!/usr/bin/env node
/**
 * seed-competencies.mjs
 *
 * One-time script: populates `competencies[]` on every sub-skill in
 * `doc/skill-taxonomy.master.json` that is missing it.
 *
 * Each sub-skill gets a 3-competency default block:
 *   - Recognition       (REMEMBER, UNDERSTAND)
 *   - Application       (APPLY, ANALYZE)        [capped per minAge]
 *   - Evaluation        (EVALUATE, CREATE)      [capped per minAge]
 *
 * Bloom levels are capped against the sub-skill's `minAge` so we never seed a
 * competency whose lowest Bloom level is forbidden for the youngest player.
 *
 * Idempotent: skips sub-skills that already declare `competencies`.
 *
 * Usage:
 *   node scripts/bloom/seed-competencies.mjs            # dry-run report
 *   node scripts/bloom/seed-competencies.mjs --write    # actually write
 *
 * Spec: doc/BLOOM_TAXONOMY_LAYER.md
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const taxonomyPath = path.join(repoRoot, 'doc', 'skill-taxonomy.master.json');
const WRITE = process.argv.includes('--write');

// ─── Bloom-by-age gate (mirror of packages/shared/src/types/bloom.ts) ────────
const ALL_LEVELS = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'];

function allowedBloomForAge(age) {
  if (age >= 14) return ALL_LEVELS;
  if (age >= 11) return ALL_LEVELS.slice(0, 5);
  if (age >= 8)  return ALL_LEVELS.slice(0, 4);
  if (age >= 5)  return ALL_LEVELS.slice(0, 3);
  return ALL_LEVELS.slice(0, 2); // 3-5
}

// ─── Default competency template ─────────────────────────────────────────────
//
// We name competencies generically so that every sub-skill gets a sensible
// 3-bucket decomposition. Hand-curated names (like EQ_EMPATHY's
// EMOTION_RECOGNITION / PERSPECTIVE_TAKING / SOCIAL_DECISION_MAKING) override
// the defaults via the EXPLICIT_OVERRIDES table below.
const DEFAULT_BUCKETS = [
  { suffix: 'RECOGNITION',  name: 'Recognition & Understanding', levels: ['REMEMBER', 'UNDERSTAND'] },
  { suffix: 'APPLICATION',  name: 'Application & Analysis',      levels: ['APPLY',    'ANALYZE']    },
  { suffix: 'EVALUATION',   name: 'Evaluation & Creation',       levels: ['EVALUATE', 'CREATE']     },
];

// Sub-skills with hand-curated competencies (already authored or pedagogically
// distinct enough to deserve unique names). Keys are sub-skill IDs.
const EXPLICIT_OVERRIDES = {
  EQ_EMPATHY: 'SKIP', // already authored manually — never overwrite
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildCompetenciesFor(subSkillId, subSkill) {
  const minAge = typeof subSkill.minAge === 'number' ? subSkill.minAge : 3;
  const allowed = new Set(allowedBloomForAge(minAge));

  const competencies = [];
  for (const bucket of DEFAULT_BUCKETS) {
    const filteredLevels = bucket.levels.filter((lvl) => allowed.has(lvl));
    if (filteredLevels.length === 0) continue; // bucket entirely above age cap → skip
    competencies.push({
      id: `${subSkillId}.${bucket.suffix}`,
      name: bucket.name,
      bloomLevels: filteredLevels,
    });
  }
  return competencies;
}

function reorderSubSkillKeys(subSkill) {
  // Keep `competencies` immediately after `coreCompetencies` for readability.
  const out = {};
  const order = [
    'id','name','pillar','tier','cognitiveStage','developmentalTier','minAge','maxAge',
    'description','prerequisiteSkills','unlocksSkills','workingMemoryLoad',
    'coreCompetencies','competencies',
    'allowedQuestionTypes','difficulties','gameMode',
    'teacherNote','psychologistNote','brainTrainerNote',
  ];
  for (const k of order) if (k in subSkill) out[k] = subSkill[k];
  for (const k of Object.keys(subSkill)) if (!(k in out)) out[k] = subSkill[k];
  return out;
}

// ─── Run ──────────────────────────────────────────────────────────────────────

const raw = fs.readFileSync(taxonomyPath, 'utf-8');
const taxonomy = JSON.parse(raw);

const report = { seeded: [], skipped: [], explicit: [] };

for (const [subSkillId, subSkill] of Object.entries(taxonomy.subSkills)) {
  if (Array.isArray(subSkill.competencies) && subSkill.competencies.length > 0) {
    report.skipped.push(subSkillId);
    continue;
  }
  if (EXPLICIT_OVERRIDES[subSkillId] === 'SKIP') {
    report.explicit.push(subSkillId);
    continue;
  }
  subSkill.competencies = buildCompetenciesFor(subSkillId, subSkill);
  taxonomy.subSkills[subSkillId] = reorderSubSkillKeys(subSkill);
  report.seeded.push(subSkillId);
}

const summary = [
  `[seed-competencies] Mode: ${WRITE ? 'WRITE' : 'DRY-RUN'}`,
  `[seed-competencies] Seeded:  ${report.seeded.length}`,
  `[seed-competencies] Already had competencies: ${report.skipped.length}`,
  `[seed-competencies] Explicit-skip overrides:  ${report.explicit.length}`,
].join('\n');
console.log(summary);
if (report.seeded.length) console.log('  Seeded IDs:', report.seeded.join(', '));

if (!WRITE) {
  console.log('\n(dry-run — re-run with --write to apply)');
  process.exit(0);
}

fs.writeFileSync(taxonomyPath, JSON.stringify(taxonomy, null, 2) + '\n', 'utf-8');
console.log(`\n[seed-competencies] Wrote ${path.relative(repoRoot, taxonomyPath)}`);
console.log('[seed-competencies] Run "npm run generate:skill-taxonomy" to refresh runtime.ts');

