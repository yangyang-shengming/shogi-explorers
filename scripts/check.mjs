// 語法檢查加全部測試。Windows、macOS、GitHub Actions 都用這一支。
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
if (Number(process.versions.node.split('.')[0]) < 22) { console.error('請使用 Node.js 22 或更新版本。'); process.exit(1); }
const run = args => { const r = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' }); if (r.error) throw r.error; if (r.status !== 0) process.exit(r.status ?? 1); };
for (const dir of ['.', 'shared', 'content', 'play', 'teacher']) for (const f of readdirSync(new URL(`../${dir}/`, import.meta.url))) if (f.endsWith('.js')) run(['--check', `${dir}/${f}`]);
run(['--test']);
