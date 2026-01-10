const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '..', 'src');

function readFile(p) { return fs.readFileSync(p, 'utf8'); }

// 1. Collect all t('...') keys from src
const glob = require('glob');
const files = glob.sync(srcDir + '/**/*.{ts,tsx,js,jsx}');
const tKeyRegex = /t\(['"`]([\w.{}\-\s%]+?)['"`]\)/g;
const keys = new Set();
for (const f of files) {
  const c = readFile(f);
  let m;
  while ((m = tKeyRegex.exec(c)) !== null) {
    keys.add(m[1]);
  }
}

// Filter keys related to yoga and other namespaces
const keyList = Array.from(keys).sort();

// 2. For each key, determine which ar file to search
function existsInFile(keyParts, fileContent) {
  const last = keyParts[keyParts.length - 1];
  // simple substring checks for property name (covers typical patterns)
  const patterns = [
    `${last}:`,
    `${last} :`,
    `'${last}':`,
    `"${last}":`,
  ];
  return patterns.some(p => fileContent.includes(p));
}

const arFiles = {
  common: readFile(path.join(srcDir, 'locales', 'ar', 'common.ts')),
  game: readFile(path.join(srcDir, 'locales', 'ar', 'game.ts')),
  admin: readFile(path.join(srcDir, 'locales', 'ar', 'admin.ts')),
  yoga: readFile(path.join(srcDir, 'locales', 'ar', 'yoga.ts')),
};

const missing = [];
for (const key of keyList) {
  // ignore keys that are dynamic (contain { or spaces)
  if (/\{|\s/.test(key)) continue;
  const parts = key.split('.');
  let ns = parts[0];
  if (ns === 'game' && parts[1] === 'yoga') {
    // check in yoga file for remaining parts after game.yoga
    const rest = parts.slice(2); // poses.pose-tree.name etc or ui.start
    const fileContent = arFiles['yoga'];
    if (!existsInFile(rest, fileContent)) missing.push(key);
  } else if (ns === 'game') {
    // top-level game keys
    if (!existsInFile(parts.slice(1), arFiles['game'])) missing.push(key);
  } else if (ns === 'common' || ns === 'admin') {
    const fileContent = arFiles[ns];
    if (!existsInFile(parts.slice(1), fileContent)) missing.push(key);
  } else {
    // un-namespaced keys - look in common
    if (!existsInFile([key], arFiles['common'])) missing.push(key);
  }
}

if (missing.length === 0) {
  console.log('All t(...) keys appear covered in Arabic locale files (basic check).');
} else {
  console.log('Missing Arabic translations for the following keys (basic check):');
  missing.forEach(k => console.log(' - ' + k));
  process.exitCode = 2;
}

