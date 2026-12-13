import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const action = process.argv[2] ?? 'start';
const port = Number(process.argv[3] ?? 3077);
if (!['build', 'start', 'dev'].includes(action) || !Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('Use node scripts/local-preview.mjs [build|start|dev] [port].');
}

const root = fileURLToPath(new URL('../', import.meta.url));
const hostname = '127.0.0.1';
const origin = `http://${hostname}:${port}`;
const args = action === 'build' ? ['build', '--webpack'] : [
  action, ...(action === 'dev' ? ['--webpack'] : []), '--hostname', hostname, '--port', String(port),
];
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', ...args], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    UTOPIA_LOCAL_REVIEW: '1',
    LEAD_STORAGE: 'local',
    LOCAL_LEADS_DIR: `data/local/review-${port}`,
    ALLOWED_ORIGINS: origin,
    RECEIPT_SIGNING_SECRET: randomBytes(32).toString('hex'),
    NEXT_PUBLIC_SITE_URL: origin,
    NEXT_PUBLIC_CALENDAR_URL: '',
  },
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => { process.exitCode = code ?? 0; });
