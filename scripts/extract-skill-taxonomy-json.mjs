import fs from 'node:fs';
import path from 'node:path';

/**
 * Extracts a build-safe JSON taxonomy from the governance TS file.
 *
 * IMPORTANT:
 * - `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts` is human-readable governance and may contain
 *   unescaped apostrophes in single-quoted strings, so we must NOT attempt to eval it.
 * - We only parse IDs from it.
 * - For full definitions we use build-safe runtime sources:
 *   - EQ/LOGIC: `src/config/skillsConfig.ts`
 *   - Premium pillars: stubbed until the real runtime module exists
 *
 * Input:  doc/SKILL_TAXONOMY_MASTER_CONFIG.ts
 * Output: doc/skill-taxonomy.master.json
 */

const repoRoot = process.cwd();
const govPath = path.join(repoRoot, 'doc', 'SKILL_TAXONOMY_MASTER_CONFIG.ts');
const skillsConfigPath = path.join(repoRoot, 'src', 'config', 'skillsConfig.ts');
const outPath = path.join(repoRoot, 'doc', 'skill-taxonomy.master.json');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function uniq(arr) {
  return Array.from(new Set(arr));
}

function readText(p) {
  return fs.readFileSync(p, 'utf-8');
}

function extractArrayLiteralBlock(source, anchor) {
  const idx = source.indexOf(anchor);
  if (idx < 0) return null;
  const start = source.indexOf('[', idx);
  if (start < 0) return null;

  let i = start;
  let depth = 0;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (; i < source.length; i++) {
    const ch = source[i];

    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }

    if (!inTemplate && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inDouble && ch === '`') {
      inTemplate = !inTemplate;
      continue;
    }

    if (inDouble || inTemplate) continue;

    if (ch === '[') depth++;
    if (ch === ']') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }

  return null;
}

function extractQuotedIdsFromArrayLiteral(arrayLiteral) {
  if (!arrayLiteral) return [];
  const matches = arrayLiteral.match(/'([A-Z_]+)'/g) || [];
  return matches.map(m => m.slice(1, -1));
}

function extractPillarSubSkillIds(governanceSource) {
  const pillars = ['EQ', 'LOGIC', 'FIN', 'LIFE', 'TECH', 'CIVIC'];
  const out = {};

  for (const p of pillars) {
    const block = extractArrayLiteralBlock(governanceSource, `${p}: {`);
    // Block contains many things; locate its subSkillIds array.
    const within = governanceSource.indexOf(`${p}: {`);
    if (within < 0) continue;

    const subSkillAnchor = governanceSource.indexOf('subSkillIds:', within);
    if (subSkillAnchor < 0) continue;

    const arr = extractArrayLiteralBlock(governanceSource.slice(subSkillAnchor), 'subSkillIds:');
    out[p] = extractQuotedIdsFromArrayLiteral(arr);
  }

  return out;
}

function buildEqLogicFromSkillsConfig(skillsConfigSource, pillarToIds) {
  // Only accept IDs that governance declares under EQ/LOGIC pillars.
  const allowed = new Set([...(pillarToIds.EQ || []), ...(pillarToIds.LOGIC || [])]);

  const matches = uniq([
    ...(skillsConfigSource.match(/\bEQ_[A-Z_]+\b/g) || []),
    ...(skillsConfigSource.match(/\bLOGIC_[A-Z_]+\b/g) || []),
  ]);

  const ids = matches.filter((id) => allowed.has(id));

  const subSkills = {};
  for (const id of ids) {
    subSkills[id] = {
      id,
      name: id,
      pillar: id.startsWith('EQ_') ? 'EQ' : 'LOGIC',
      tier: 'free',
      minAge: 3,
      maxAge: 17,
      description: '',
      coreCompetencies: [],
      allowedQuestionTypes: [],
      difficulties: {},
      gameMode: id.startsWith('EQ_') ? 'Think & Feel' : 'Logic Detectives',
    };
  }

  return subSkills;
}

const gov = readText(govPath);
const skillsConfig = readText(skillsConfigPath);

const pillarToIds = extractPillarSubSkillIds(gov);

// Ensure governance has at least free pillars IDs extracted.
assert(pillarToIds.EQ?.length > 0, 'Failed to extract EQ subSkillIds from governance file');
assert(pillarToIds.LOGIC?.length > 0, 'Failed to extract LOGIC subSkillIds from governance file');

const subSkills = {
  ...buildEqLogicFromSkillsConfig(skillsConfig, pillarToIds),
};

// Add premium pillars as stubs so generator validations pass.
for (const p of ['FIN', 'LIFE', 'TECH', 'CIVIC']) {
  for (const id of (pillarToIds[p] || [])) {
    subSkills[id] = {
      id,
      name: id,
      pillar: p,
      tier: 'premium',
      minAge: 3,
      maxAge: 17,
      description: '',
      coreCompetencies: [],
      allowedQuestionTypes: [],
      difficulties: {},
      gameMode:
        p === 'FIN' ? 'Money Matters' :
        p === 'LIFE' ? 'Real World' :
        p === 'TECH' ? 'Tech Detectives' :
        'Community Builder',
    };
  }
}

const json = {
  $schema: './skill-taxonomy.schema.json',
  version: '1.0',
  updated: new Date().toISOString().slice(0, 10),
  pillars: {
    EQ: {
      id: 'EQ',
      name: 'Emotional Intelligence',
      gameMode: 'Think & Feel',
      description: 'Social-emotional learning: emotions, empathy, relationships, ethics',
      tier: 'free',
      minAge: 3,
      color: '#9333EA',
      icon: '💜',
      subSkillIds: pillarToIds.EQ,
    },
    LOGIC: {
      id: 'LOGIC',
      name: 'Logical Reasoning',
      gameMode: 'Logic Detectives',
      description: 'Critical thinking & problem-solving: patterns, deduction, systems thinking',
      tier: 'free',
      minAge: 3,
      color: '#3B82F6',
      icon: '🧩',
      subSkillIds: pillarToIds.LOGIC,
    },
    FIN: {
      id: 'FIN',
      name: 'Financial Literacy',
      gameMode: 'Money Matters',
      description: 'Earning, saving, spending, budgeting, trade-offs, investment basics',
      tier: 'premium',
      minAge: 3,
      color: '#10B981',
      icon: '💰',
      subSkillIds: pillarToIds.FIN || [],
    },
    LIFE: {
      id: 'LIFE',
      name: 'Life Mastery',
      gameMode: 'Real World',
      description: 'Daily planning, cooking, time management, safety, health, goal-setting',
      tier: 'premium',
      minAge: 3,
      color: '#F59E0B',
      icon: '🏠',
      subSkillIds: pillarToIds.LIFE || [],
    },
    TECH: {
      id: 'TECH',
      name: 'Digital & Tech Thinking',
      gameMode: 'Tech Detectives',
      description: 'Online safety, how tech works, data privacy, fake news, AI literacy',
      tier: 'premium',
      minAge: 5,
      color: '#8B5CF6',
      icon: '💻',
      subSkillIds: pillarToIds.TECH || [],
    },
    CIVIC: {
      id: 'CIVIC',
      name: 'Social & Civic Responsibility',
      gameMode: 'Community Builder',
      description: 'Fairness, teamwork, helping others, environment, cultural respect, leadership',
      tier: 'premium',
      minAge: 3,
      color: '#EC4899',
      icon: '🤝',
      subSkillIds: pillarToIds.CIVIC || [],
    },
  },
  subSkills,
};

fs.writeFileSync(outPath, JSON.stringify(json, null, 2) + '\n', 'utf-8');
console.log(`[extract-skill-taxonomy] Wrote ${path.relative(repoRoot, outPath)} (subSkills=${Object.keys(subSkills).length})`);
