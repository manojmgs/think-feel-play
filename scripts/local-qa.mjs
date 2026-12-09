import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const isWindows = process.platform === 'win32';

function npxCommand(args) {
  if (!isWindows) return { command: 'npx', args };
  return {
    command: process.env.ComSpec ?? 'cmd.exe',
    args: ['/d', '/s', '/c', ['npx', ...args].join(' ')],
  };
}

function assertWindowsFileSymlinkSupport() {
  if (!isWindows) return;
  const directory = mkdtempSync(join(tmpdir(), 'pequemente-vercel-'));
  const target = join(directory, 'target.txt');
  const link = join(directory, 'link.txt');
  try {
    writeFileSync(target, 'local QA symlink preflight');
    symlinkSync(target, link, 'file');
  } catch {
    throw new Error(
      'Vercel local dev requires Windows file-symlink permission. ' +
      'Enable Settings > System > For developers > Developer Mode, restart the terminal, or run PowerShell as Administrator.',
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function readSupabaseEnv() {
  const command = npxCommand(['supabase', 'status', '-o', 'env']);
  const output = execFileSync(command.command, command.args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const values = new Map();

  for (const match of output.matchAll(/^([A-Z0-9_]+)="(.*)"$/gm)) {
    values.set(match[1], match[2]);
  }

  for (const key of ['API_URL', 'ANON_KEY', 'PUBLISHABLE_KEY', 'SERVICE_ROLE_KEY']) {
    if (!values.has(key)) throw new Error(`Supabase status did not provide ${key}.`);
  }

  return values;
}

function findLanHost() {
  const configured = process.env.VITE_QA_LAN_HOST?.trim();
  if (configured) return configured;
  const candidates = Object.entries(networkInterfaces()).flatMap(([name, addresses]) =>
    (addresses ?? []).filter((address) =>
      address.family === 'IPv4' &&
      !address.internal &&
      !address.address.startsWith('169.254.') &&
      !/vEthernet|WSL/i.test(name)
    ).map((address) => ({ name, address: address.address })),
  );
  const preferred = candidates.find(({ name }) => /Wi-Fi|Ethernet/i.test(name));
  const selected = preferred ?? candidates[0];
  if (!selected) throw new Error('No private LAN IPv4 address found; set VITE_QA_LAN_HOST.');
  return selected.address;
}

function createLocalEnv(supabase, isLan) {
  const apiUrl = supabase.get('API_URL');
  const browserApiUrl = isLan ? apiUrl.replace('127.0.0.1', findLanHost()) : apiUrl;
  return {
    ...process.env,
    VITE_DEV_HOST: isLan ? '0.0.0.0' : 'localhost',
    VITE_HMR_CLIENT_PORT: '3000',
    VITE_SUPABASE_URL: browserApiUrl,
    VITE_SUPABASE_ANON_KEY: supabase.get('ANON_KEY'),
    VITE_SUPABASE_PUBLISHABLE_KEY: supabase.get('PUBLISHABLE_KEY'),
    SUPABASE_URL: apiUrl,
    SUPABASE_SERVICE_ROLE_KEY: supabase.get('SERVICE_ROLE_KEY'),
    PARENT_PIN_PEPPER: 'LOCAL_QA_ONLY_PEQUMENTE_PIN_PEPPER',
  };
}

function main() {
  assertWindowsFileSymlinkSupport();
  const isLan = process.argv.includes('--lan');
  const listen = isLan ? '0.0.0.0:3000' : '127.0.0.1:3000';
  const command = npxCommand(['vercel', 'dev', '--local', '--listen', listen]);
  const child = spawn(command.command, command.args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: createLocalEnv(readSupabaseEnv(), isLan),
  });
  child.on('exit', (code, signal) => {
    if (signal) process.kill(process.pid, signal);
    process.exitCode = code ?? 1;
  });
}

main();
