// Simple scanner: reports files and lines containing non-ASCII characters or emoji-like bytes
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'sql');

function scanFile(filePath) {
  const content = fs.readFileSync(filePath);
  // content is a Buffer; find bytes > 127
  const problematic = [];
  const text = content.toString('utf8');
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
      if (line.charCodeAt(j) > 127) {
        problematic.push({ line: i + 1, col: j + 1, ch: line[j] });
        break;
      }
    }
  }
  return problematic;
}

function walk(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      results = results.concat(walk(p));
    } else if (e.isFile() && p.endsWith('.sql')) {
      results.push(p);
    }
  }
  return results;
}

const files = walk(root);
let any = false;
for (const f of files) {
  const probs = scanFile(f);
  if (probs.length > 0) {
    any = true;
    console.log('FOUND non-ASCII in', f);
    for (const p of probs.slice(0, 5)) {
      console.log(`  line ${p.line} col ${p.col} char:${p.ch}`);
    }
  }
}
if (!any) console.log('No non-ASCII characters found in infra/sql');

