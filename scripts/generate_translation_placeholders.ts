/*
 * Script: generate_translation_placeholders.ts
 * Purpose: Scan English consequence question data files and produce per-language
 * placeholder translation files (es/hi/ar/de) under src/locales/<lang>/consequenceQuestions.generated.ts
 *
 * Usage (from repo root):
 *   node ./scripts/generate_translation_placeholders.js
 *
 * The generated files will export a partial map where each key is question id and
 * the values contain the translated text placeholders. Translators should replace
 * placeholders with final translations. This avoids manual editing of many files.
 */

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(__dirname, '..', 'src', 'data');
const LOCALES_DIR = path.join(__dirname, '..', 'src', 'locales');
const TARGET_LANGS = ['es', 'hi', 'ar', 'de'];

function readFiles(dir: string) {
  return fs.readdirSync(dir).map(f => path.join(dir, f));
}

function extractQuestionsFromFile(filePath: string) {
  const text = fs.readFileSync(filePath, 'utf8');
  // Very small parser: find occurrences of id: 'some-id' and then nearby strings for keys
  const items = [] as any[];
  const idRegex = /id:\s*'(.*?)'/g;
  let match;
  while ((match = idRegex.exec(text))) {
    const id = match[1];
    // Extract small snippet after match to find scenario.setup, challenge, choices
    const start = match.index;
    const snippet = text.slice(start, Math.min(start + 1400, text.length));

    // scenario.setup
    const setupMatch = snippet.match(/setup:\s*"([\s\S]*?)"[,\n]/);
    const challengeMatch = snippet.match(/challenge:\s*"([\s\S]*?)"[,\n]/);

    // choices extraction: collect actions in order
    const choiceActionRegex = /action:\s*"([\s\S]*?)"[,\n]/g;
    const actions: string[] = [];
    let cMatch;
    while ((cMatch = choiceActionRegex.exec(snippet))) {
      actions.push(cMatch[1]);
    }

    items.push({ id, setup: setupMatch ? setupMatch[1] : '', challenge: challengeMatch ? challengeMatch[1] : '', actions });
  }
  return items;
}

function gatherAllQuestions() {
  const files = readFiles(DATA_DIR).filter(f => f.endsWith('.ts'));
  const all: Record<string, any> = {};
  files.forEach(f => {
    const items = extractQuestionsFromFile(f);
    items.forEach(it => {
      if (!all[it.id]) {
        all[it.id] = it;
      }
    });
  });
  return all;
}

function makePlaceholder(text: string, lang: string) {
  if (!text) return '';
  return `[TODO ${lang.toUpperCase()}] ${text}`;
}

function generateLocaleFile(lang: string, questions: Record<string, any>) {
  const localeDir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(localeDir)) fs.mkdirSync(localeDir, { recursive: true });

  const outPath = path.join(localeDir, 'consequenceQuestions.generated.ts');

  const lines: string[] = [];
  lines.push("import { ConsequenceQuestion } from '@/types/consequence';");
  lines.push('');
  lines.push(`export const consequenceQuestions${lang.toUpperCase()}Gen: Partial<Record<string, Partial<ConsequenceQuestion>>> = {`);

  Object.entries(questions).forEach(([id, q]) => {
    lines.push(`  '${id}': {`);
    lines.push('    scenario: {');
    lines.push(`      setup: "${makePlaceholder(q.setup, lang)}",`);
    lines.push('    },');
    if (q.challenge) lines.push(`    challenge: "${makePlaceholder(q.challenge, lang)}",`);
    if (q.actions && q.actions.length) {
      lines.push('    choices: [');
      q.actions.forEach((a: string, idx: number) => {
        lines.push('      {');
        lines.push(`        id: '${String.fromCharCode(97 + idx)}',`);
        lines.push(`        action: "${makePlaceholder(a, lang)}",`);
        lines.push('      },');
      });
      lines.push('    ],');
    }
    lines.push('  },');
  });

  lines.push('};');
  lines.push('');
  lines.push(`export default consequenceQuestions${lang.toUpperCase()}Gen;`);

  fs.writeFileSync(outPath, lines.join('\n'));
  return outPath;
}

function main() {
  console.log('Scanning data folder for consequence questions...');
  const questions = gatherAllQuestions();
  console.log('Found', Object.keys(questions).length, 'unique question IDs');

  TARGET_LANGS.forEach(lang => {
    const out = generateLocaleFile(lang, questions);
    console.log('Generated placeholder for', lang, '→', out);
  });

  console.log('Done. Please review generated files in src/locales/<lang>/consequenceQuestions.generated.ts');
}

if (require.main === module) main();
