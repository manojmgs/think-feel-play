const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GLOB = ['apps', 'packages'];

function walk(dir) {
  const res = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'build'].includes(e.name)) continue;
      res.push(...walk(full));
    } else if (e.isFile() && /\.(ts|tsx|js|jsx)$/.test(e.name)) {
      res.push(full);
    }
  }
  return res;
}

function processFile(file) {
  let src = fs.readFileSync(file, 'utf8');
  if (!src.includes("en:") || !src.includes("de:")) return false;
  let original = src;

  // Heuristic: find object blocks containing en: ... and de: ... and no fr:
  // We'll scan lines and track curly depth.
  const lines = src.split('\n');
  let changed = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('en:')) {
      // look backwards to find opening '{' of this object
      let start = i;
      while (start > 0 && !/\{\s*$/.test(lines[start])) start--;
      // look forward to find matching closing '}' at same indentation
      let depth = 0;
      let end = i;
      for (let j = start; j < lines.length; j++) {
        const line = lines[j];
        for (const ch of line) {
          if (ch === '{') depth++;
          else if (ch === '}') depth--;
        }
        if (depth === 0) { end = j; break; }
      }
      // Check slice for de: and absence of fr:
      const slice = lines.slice(start, end + 1).join('\n');
      if (slice.includes('\nde:') || slice.includes('de:')) {
        if (!slice.includes('fr:')) {
          // extract en value (simple single-quoted string) near line i
          const m = lines[i].match(/en:\s*`([^`]*)`|en:\s*'([^']*)'|en:\s*"([^"]*)"/);
          let enVal = null;
          if (m) enVal = m[1] || m[2] || m[3];
          else {
            // try to find en: in the slice
            const mm = slice.match(/en:\s*`([^`]*)`|en:\s*'([^']*)'|en:\s*"([^"]*)"/);
            if (mm) enVal = mm[1] || mm[2] || mm[3];
          }
          if (!enVal) continue;
          // prepare insertion: create fr line matching quotes used in de line if possible
          // find the de line index within slice; if not found, fall back to en line
          const relLines = lines.slice(start, end + 1);
          let targetRelIdx = -1;
          for (let k = 0; k < relLines.length; k++) {
            if (/\bde:\s*/.test(relLines[k])) { targetRelIdx = start + k; break; }
          }
          if (targetRelIdx === -1) {
            // try to find the en line within relLines
            for (let k = 0; k < relLines.length; k++) {
              if (/\ben:\s*/.test(relLines[k])) { targetRelIdx = start + k; break; }
            }
          }
          if (targetRelIdx === -1) continue;
          const targetLine = lines[targetRelIdx];
          // determine quote char from target line
          const quoteMatch = targetLine.match(/en:\s*`([^`]*)`|en:\s*'([^']*)'|en:\s*"([^"]*)"|de:\s*(`|'|")/);
          let quote = "'";
          if (quoteMatch) {
            quote = quoteMatch[1] || quoteMatch[2] || quoteMatch[3] || quoteMatch[4] || "'";
          }
          // escape
          let frVal = enVal;
          if (quote === "'") frVal = frVal.replace(/'/g, "\\'");
          if (quote === '"') frVal = frVal.replace(/"/g, '\\"');
          const indentMatch = targetLine.match(/^(\s*)/);
          const indent = indentMatch ? indentMatch[1] : '';
          const frLine = `${indent}fr: ${quote}${frVal}${quote},`;
          lines.splice(targetRelIdx + 1, 0, frLine);
          changed = true;
          i = end + 1; // advance
        }
      }
    }
  }
  if (changed) {
    fs.writeFileSync(file, lines.join('\n'), 'utf8');
    console.log('Patched', file);
    return true;
  }
  return false;
}

function main() {
  const files = [];
  for (const g of GLOB) {
    const dir = path.join(ROOT, g);
    if (fs.existsSync(dir)) files.push(...walk(dir));
  }
  let patched = 0;
  for (const f of files) {
    try {
      if (processFile(f)) patched++;
    } catch (err) {
      console.error('Error processing', f, err.message);
    }
  }
  console.log(`Done. Patched ${patched} files.`);
}

if (require.main === module) main();


