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

    const m = line.match(/^\s*['"]?([\w-]+)['"]?\s*:/);
    if (m) {
      const key = m[1];
      const pathParts = stack.concat([key]);
      keys.push(pathParts.join('.'));
    }

    const m2 = line.match(/^\s*['"]?([\w-]+)['"]?\s*:\s*{\s*$/);
    if (m2) {
      stack.push(m2[1]);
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

