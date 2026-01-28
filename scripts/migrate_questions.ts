/**
 * Migration script skeleton: convert legacy question files in src/data into canonical schema.
 * - Computes contentHash
 * - Assigns an id and version
 * - Outputs to stdout or writes to a file
 *
 * Usage: node ./scripts/migrate_questions.ts
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dataDir = path.resolve(__dirname, '../src/data');
const outFile = path.resolve(__dirname, '../src/data/questions.migrated.json');

function computeHash(obj: any) {
  return crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0, 24);
}

function scanDataDir() {
  if (!fs.existsSync(dataDir)) {
    console.error('src/data directory not found');
    process.exit(1);
  }

  const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.ts') || f.endsWith('.json'));
  const out: any[] = [];

  for (const file of files) {
    try {
      const p = path.join(dataDir, file);
      const content = fs.readFileSync(p, 'utf-8');
      // For .ts files, attempt to extract exported arrays (best-effort)
      // For now, just store file content as scenario
      const record = {
        id: path.basename(file, path.extname(file)) + '_' + computeHash(content),
        version: 1,
        contentHash: computeHash(content),
        ageBand: '5-7',
        mainSkill: 'EQ',
        subSkills: [],
        presentationType: 'scenario-choice',
        scenario: { raw: content.substring(0, 200) },
        choices: [],
        translations: {},
        translationStatus: 'original-only',
        createdBy: 'migration',
        createdAt: Date.now(),
      };
      out.push(record);
    } catch (e) {
      console.error('Error reading file', file, e);
    }
  }

  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf-8');
  console.log('Wrote', out.length, 'migrated questions to', outFile);
}

scanDataDir();
