import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_EXTENSIONS = new Set(['.md', '.ts', '.tsx', '.mjs', '.json']);
const IGNORED_DIRS = new Set(['node_modules', 'dist', '.git', 'coverage', 'test-results', 'playwright-report', 'archive']);
const SCAN_ROOTS = ['README.md', 'PROJECT_FOLDER_STRUCTURE.md', 'package.json', 'vercel.json', 'doc', 'api', 'packages', 'apps/web/src'];
const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'how', 'what', 'why', 'where', 'when', 'are', 'does', 'can', 'about', 'into', 'here', 'java', 'react', 'architect']);

function extractKeywords(query) {
  const tokens = String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
  return [...new Set(tokens)].slice(0, 8);
}

function collectFiles(repoRoot) {
  const results = [];

  function walk(absPath) {
    if (results.length >= 600) return;
    let stat;
    try {
      stat = fs.statSync(absPath);
    } catch {
      return;
    }

    if (stat.isDirectory()) {
      const base = path.basename(absPath);
      if (IGNORED_DIRS.has(base)) return;
      for (const entry of fs.readdirSync(absPath)) {
        walk(path.join(absPath, entry));
      }
      return;
    }

    if (!ALLOWED_EXTENSIONS.has(path.extname(absPath)) || stat.size > 180_000) return;
    results.push(absPath);
  }

  for (const rel of SCAN_ROOTS) {
    walk(path.join(repoRoot, rel));
  }
  return results;
}

function buildExcerpt(content, keywords, maxLength = 900) {
  const lower = content.toLowerCase();
  let anchor = 0;

  for (const kw of keywords) {
    const idx = lower.indexOf(kw);
    if (idx >= 0) {
      anchor = Math.max(0, idx - 180);
      break;
    }
  }

  const slice = content.slice(anchor, anchor + maxLength).trim();
  return anchor > 0 ? `...\n${slice}` : slice;
}

function listDirNames(absDir) {
  try {
    return fs.readdirSync(absDir).filter((name) => !name.startsWith('.')).sort();
  } catch {
    return [];
  }
}

export function buildRepoSummary(repoRoot) {
  const packages = listDirNames(path.join(repoRoot, 'packages'));
  const apiEndpoints = listDirNames(path.join(repoRoot, 'api')).slice(0, 40);
  const webPages = listDirNames(path.join(repoRoot, 'apps/web/src/pages')).slice(0, 30);

  return [
    `Workspace packages: ${packages.join(', ')}`,
    `Vercel API handlers (api/): ${apiEndpoints.join(', ')}`,
    `Web pages (apps/web/src/pages/): ${webPages.join(', ')}`,
  ].join('\n');
}

export function searchProjectContext(repoRoot, query, maxFiles = 4) {
  const keywords = extractKeywords(query);
  const files = collectFiles(repoRoot);
  const scored = [];

  for (const absPath of files) {
    const relPath = path.relative(repoRoot, absPath).replace(/\\/g, '/');
    let content = '';
    try {
      content = fs.readFileSync(absPath, 'utf8');
    } catch {
      continue;
    }

    const lowerPath = relPath.toLowerCase();
    const lowerContent = content.toLowerCase();
    let score = 0;

    for (const kw of keywords) {
      if (lowerPath.includes(kw)) score += 6;
      if (lowerContent.includes(kw)) score += 2;
    }

    if (score > 0 || (keywords.length === 0 && (relPath === 'README.md' || relPath === 'doc/ARCHITECT.md'))) {
      scored.push({
        path: relPath,
        score: score || 1,
        excerpt: buildExcerpt(content, keywords),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return {
    keywords,
    repoSummary: buildRepoSummary(repoRoot),
    matchedFiles: scored.slice(0, maxFiles).map(({ path: filePath, score, excerpt }) => ({
      path: filePath,
      score,
      excerpt,
    })),
  };
}
