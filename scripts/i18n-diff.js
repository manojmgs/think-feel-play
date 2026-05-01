const fs = require('fs');
const path = require('path');

function extractKeys(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const lines = src.split('\n');
  const stack = [];
  const keys = [];

  lines.forEach((line) => {
    const openBraces = (line.match(/{/g) || []).length;
    const closeBraces = (line.match(/}/g) || []).length;

    // match a key like:   key: or 'key': or "key":
    const m = line.match(/^\s*['"]?([\w-]+)['"]?\s*:/);
    if (m) {
      const key = m[1];
      const pathParts = stack.concat([key]);
      keys.push(pathParts.join('.'));
      // push this key as potential parent if line ends with { or next char has {
    }

    // crude: when line contains a key followed by {, push key to stack
    const m2 = line.match(/^\s*['"]?([\w-]+)['"]?\s*:\s*{\s*$/);
    if (m2) {
      stack.push(m2[1]);
    }

    // adjust stack based on braces
    if (openBraces > closeBraces) {
      // nothing (handled when key had {)
    }
    for (let i = 0; i < closeBraces; i++) {
      stack.pop();
    }
  });

  return keys;
}

function diffKeys(enFile, frFile) {
  const enKeys = extractKeys(enFile);
  const frKeys = extractKeys(frFile);
  const frSet = new Set(frKeys);
  const missing = enKeys.filter(k => !frSet.has(k));
  return { enCount: enKeys.length, frCount: frKeys.length, missing };
}

const localesDir = path.join(__dirname, '..', 'apps', 'web', 'src', 'locales');
const languages = ['en', 'fr'];

const files = ['common.ts','admin.ts','game.ts','yoga.ts'];

const report = {};
files.forEach((file) => {
  const enFile = path.join(localesDir, 'en', file);
  const frFile = path.join(localesDir, 'fr', file);
  if (!fs.existsSync(enFile)) return;
  if (!fs.existsSync(frFile)) {
    report[file] = { error: 'missing_fr_file' };
    return;
  }
  report[file] = diffKeys(enFile, frFile);
});

console.log(JSON.stringify(report, null, 2));

