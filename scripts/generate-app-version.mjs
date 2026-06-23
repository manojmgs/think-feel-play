import { execSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = process.env.APP_VERSION_OUTPUT_PATH
  ? resolve(process.env.APP_VERSION_OUTPUT_PATH)
  : resolve(scriptDirectory, '../apps/web/public/app-version.json');

function readBuildId() {
  const envBuildId = process.env.VERCEL_GIT_COMMIT_SHA
    || process.env.GIT_COMMIT_SHA
    || process.env.COMMIT_SHA;

  if (envBuildId) {
    return envBuildId;
  }

  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return 'dev-local';
  }
}

const payload = {
  buildId: readBuildId(),
  builtAt: new Date().toISOString(),
  minSupportedBuildId: process.env.MIN_SUPPORTED_BUILD_ID || null,
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

console.info(`[app-version] wrote ${outputPath}`);
