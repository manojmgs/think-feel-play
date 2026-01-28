import fs from 'fs';
import path from 'path';

// Use CWD as project root
const PROJECT_ROOT = process.cwd();
const DATA_DIR = path.join(PROJECT_ROOT, 'src', 'data');
const LOCALES_DIR = path.join(PROJECT_ROOT, 'src', 'locales');
const TARGET_LANGS = ['es', 'hi', 'ar', 'de'];

function readFiles(dir) {
  return fs.readdirSync(dir).map(f => path.join(dir, f));
}

function extractQuestionsFromFile(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const items = [];
  const idRegex = /id:\s*'([^']+)'/g;
  let match;
  while ((match = idRegex.exec(text))) {
    const id = match[1];
    const start = match.index;
    const snippet = text.slice(start, Math.min(start + 1400, text.length));
    const setupMatch = snippet.match(/setup:\s*"([\s\S]*?)"[,\n]/);
    const challengeMatch = snippet.match(/challenge:\s*"([\s\S]*?)"[,\n]/);
    const choiceActionRegex = /action:\s*"([\s\S]*?)"[,\n]/g;
    const actions = [];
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
  const all = {};
  files.forEach(f => {
    const items = extractQuestionsFromFile(f);
    items.forEach(it => {
      if (!all[it.id]) all[it.id] = it;
    });
  });
  return all;
}

function makePlaceholder(text, lang) {
  if (!text) return '';
  return `[TODO ${lang.toUpperCase()}] ${text.replace(/"/g, "\\\"")}`;
}

function generateLocaleFile(lang, questions) {
  const localeDir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(localeDir)) fs.mkdirSync(localeDir, { recursive: true });
  const outPath = path.join(localeDir, 'consequenceQuestions.generated.ts');
  const lines = [];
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
      q.actions.forEach((a, idx) => {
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
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  return outPath;
}

async function main() {
  console.log('Scanning data folder for consequence questions...');
  const questions = gatherAllQuestions();
  console.log('Found', Object.keys(questions).length, 'unique question IDs');
  TARGET_LANGS.forEach(lang => {
    const out = generateLocaleFile(lang, questions);
    console.log('Generated placeholder for', lang, '→', out);
  });
  console.log('Done. Please review generated files in src/locales/<lang>/consequenceQuestions.generated.ts');
}

main().catch(e => { console.error(e); process.exit(1); });
