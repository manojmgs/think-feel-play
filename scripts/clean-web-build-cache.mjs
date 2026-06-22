#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '..');

const TARGETS = [
  path.join(workspaceRoot, 'apps', 'web', 'dist'),
  path.join(workspaceRoot, 'apps', 'web', 'node_modules', '.vite'),
  path.join(workspaceRoot, 'node_modules', '.vite'),
];

for (const target of TARGETS) {
  if (!fs.existsSync(target)) {
    console.log(`ℹ Skipped missing cache path: ${target}`);
    continue;
  }

  fs.rmSync(target, { recursive: true, force: true });
  console.log(`🧹 Removed: ${target}`);
}

console.log('\n✅ Web build cache cleaned.');
console.log('Next step: restart the Vite dev server and hard-refresh the browser once.');

