#!/usr/bin/env node
/**
 * backfill-bloom.mjs
 *
 * Heuristic backfill: scans every `apps/web/src/components/game/<module>/data/`
 * TypeScript file and reports questions that are missing `competencyId` or
 * `bloomLevel`, with a *suggested* tag based on prompt verb cues.
 *
 * This script is intentionally REPORT-ONLY — it never edits source files.
 * Authors run it, eyeball the suggestions, and commit hand-tagged values.
 * Auto-rewriting AST-edited TS would silently mis-tag pedagogically sensitive
 * content; we accept the manual cost to protect children's experience.
 *
 * Usage:
 *   node scripts/bloom/backfill-bloom.mjs                   # report all
 *   node scripts/bloom/backfill-bloom.mjs think-feel        # one module
 *
 * Output:
 *   - console summary per module
 *   - bloom-backfill-report.csv at repo root with one row per question
 *
 * Spec: doc/BLOOM_TAXONOMY_LAYER.md §10
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const gameRoot = path.join(repoRoot, 'apps', 'web', 'src', 'components', 'game');
const targetModule = process.argv[2]; // optional filter
const reportPath = path.join(repoRoot, 'bloom-backfill-report.csv');

// ─── Heuristic: prompt verb → Bloom level ────────────────────────────────────
const VERB_TO_BLOOM = [
  // CREATE first (most specific)
  { rx: /\b(design|invent|create your own|make your own|write your own|compose|construct)\b/i, level: 'CREATE' },
  // EVALUATE
  { rx: /\b(best|most ethical|justify|critique|defend|judge|decide which|which is most)\b/i,    level: 'EVALUATE' },
  // ANALYZE
  { rx: /\b(compare|contrast|differ|analyse|analyze|why might|what's the difference|how does .* differ)\b/i, level: 'ANALYZE' },
  // APPLY
  { rx: /\b(what would you do|choose|use|apply|try|pick|how would you)\b/i,                     level: 'APPLY' },
  // UNDERSTAND
  { rx: /\b(why|explain|describe|what causes|how come|tell me about)\b/i,                        level: 'UNDERSTAND' },
  // REMEMBER (default fallback covers identify/name/which)
  { rx: /\b(identify|name|which|point to|show me|find the|spot the|recall)\b/i,                 level: 'REMEMBER' },
];

const ALL_LEVELS = ['REMEMBER','UNDERSTAND','APPLY','ANALYZE','EVALUATE','CREATE'];
function allowedForAge(band) {
  if (band === '14-17') return ALL_LEVELS;
  if (band === '11-13') return ALL_LEVELS.slice(0,5);
  if (band === '8-10')  return ALL_LEVELS.slice(0,4);
  if (band === '5-7')   return ALL_LEVELS.slice(0,3);
  return ALL_LEVELS.slice(0,2); // 3-5 default
}

function clampToAge(level, band) {
  const allowed = allowedForAge(band);
  if (allowed.includes(level)) return level;
  return allowed[allowed.length - 1]; // downgrade to highest allowed
}

function inferBloom(promptText, ageBand) {
  for (const { rx, level } of VERB_TO_BLOOM) {
    if (rx.test(promptText)) return clampToAge(level, ageBand);
  }
  return clampToAge('REMEMBER', ageBand);
}

// ─── Walk question files (regex-based, no TS AST) ────────────────────────────

function walkDir(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '__tests__') continue;
      walkDir(full, out);
    } else if (entry.isFile() && /\.ts$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function listModuleDirs() {
  if (!fs.existsSync(gameRoot)) return [];
  return fs.readdirSync(gameRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && d.name !== '__tests__')
    .map((d) => d.name)
    .filter((m) => !targetModule || m === targetModule);
}

// Crude but effective: find every object literal that has `id:` AND `ageBand:`,
// extract id, ageBand, prompt/scenario english text, current competencyId/bloomLevel.
//
// We deliberately avoid a full TS parser — for thousands of question objects
// this regex pass is ~50× faster and the report is meant for human review anyway.
const QUESTION_RX = /\{[^{}]*?\bid\s*:\s*['"`]([^'"`]+)['"`][^{}]*?ageBand\s*:\s*['"`]([^'"`]+)['"`][\s\S]{0,2000}?\}/g;

function scanFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf-8');
  const rows = [];
  let m;
  // Reset regex state between files
  QUESTION_RX.lastIndex = 0;
  while ((m = QUESTION_RX.exec(src)) !== null) {
    const block = m[0];
    const id = m[1];
    const ageBand = m[2];
    const hasComp  = /\bcompetencyId\s*:/.test(block);
    const hasBloom = /\bbloomLevel\s*:/.test(block);

    // Pull english prompt text — match scenario.en, prompt.en, text.en, action.en
    const enRx = /\b(?:prompt|scenario|text|action|challenge)\s*:\s*(?:\{[^{}]*?en\s*:\s*['"`]([^'"`]{4,400})['"`])/;
    const promptMatch = enRx.exec(block);
    const promptEn = promptMatch ? promptMatch[1] : '';

    // Pull subSkill / subSkillId / mainSkill
    const subRx = /\b(?:subSkill|subSkillId|mainSkill)\s*:\s*['"`]([A-Z][A-Z0-9_]+)['"`]/;
    const subMatch = subRx.exec(block);
    const subSkill = subMatch ? subMatch[1] : '';

    rows.push({
      file: path.relative(repoRoot, filePath),
      id, ageBand, subSkill,
      hasCompetency: hasComp,
      hasBloom,
      suggestedBloom: hasBloom ? '' : inferBloom(promptEn, ageBand),
      suggestedCompetency: hasComp ? '' : (subSkill ? `${subSkill}.RECOGNITION` : ''),
      promptSample: promptEn.slice(0, 80).replace(/[\r\n,]+/g, ' '),
    });
  }
  return rows;
}

// ─── Run ──────────────────────────────────────────────────────────────────────

const modules = listModuleDirs();
let total = 0, missing = 0;
const allRows = [];
const perModuleStats = {};

for (const mod of modules) {
  const dir = path.join(gameRoot, mod, 'data');
  if (!fs.existsSync(dir)) continue;
  const files = walkDir(dir);
  let modTotal = 0, modMissing = 0;
  for (const f of files) {
    const rows = scanFile(f);
    rows.forEach((r) => {
      total++; modTotal++;
      if (!r.hasCompetency || !r.hasBloom) { missing++; modMissing++; }
      allRows.push(r);
    });
  }
  perModuleStats[mod] = { total: modTotal, missing: modMissing };
}

// CSV report
const header = 'module,file,id,ageBand,subSkill,hasCompetency,hasBloom,suggestedBloom,suggestedCompetency,promptSample\n';
const csv = allRows.map((r) => {
  const mod = r.file.split(/[\\/]/)[4] ?? '';
  return [mod, r.file, r.id, r.ageBand, r.subSkill, r.hasCompetency, r.hasBloom, r.suggestedBloom, r.suggestedCompetency, JSON.stringify(r.promptSample)].join(',');
}).join('\n');
fs.writeFileSync(reportPath, header + csv + '\n', 'utf-8');

// Console summary
console.log('\n[bloom-backfill] Per-module coverage:');
for (const [mod, s] of Object.entries(perModuleStats)) {
  const pct = s.total ? (((s.total - s.missing) / s.total) * 100).toFixed(1) : '0.0';
  console.log(`  ${mod.padEnd(22)}  ${(s.total - s.missing).toString().padStart(4)}/${s.total.toString().padStart(4)}  (${pct}%)  ${s.missing} need backfill`);
}
console.log(`\n[bloom-backfill] Total: ${total - missing}/${total} tagged · ${missing} need backfill`);
console.log(`[bloom-backfill] Report: ${path.relative(repoRoot, reportPath)}`);
console.log('\nNext steps:');
console.log('  1. Open the CSV in Excel/VSCode');
console.log('  2. Sort by module + file');
console.log('  3. For each row, hand-add the suggested or corrected competencyId + bloomLevel to the source TS file');
console.log('  4. Re-run this script to confirm coverage');

