#!/usr/bin/env node
/**
 * Ujian regresi deploy-guide.mjs + hook dalam version-track.mjs
 * Jalankan: node skills/bz-bimo-documenter/tests/run-deploy-guide-tests.mjs
 */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { detectStack, buildManual } from '../scripts/deploy-guide.mjs';

const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts');
const cases = [];
const t = (n, f) => cases.push({ n, f });
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || 'eq'}: dapat ${JSON.stringify(a)}, jangka ${JSON.stringify(b)}`); };
const has = (s, sub, m) => { if (!s.includes(sub)) throw new Error(`${m || 'has'}: tiada "${sub}"`); };
const not = (s, sub, m) => { if (s.includes(sub)) throw new Error(`${m || 'not'}: ada "${sub}"`); };

function proj(files) {
  const root = mkdtempSync(join(tmpdir(), 'bzdg-'));
  for (const [rel, body] of Object.entries(files)) {
    const p = join(root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body, 'utf8');
  }
  return root;
}

const CF = {
  'schema.sql': 'CREATE TABLE users(id INT);',
  'app/wrangler.toml': 'name = "kedai-app"\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "kedai-db"\ndatabase_id = "x"\n',
  'app/.dev.vars.example': 'JWT_SECRET=ganti\n',
  'Stack-Choice.md': '# Stack\nHos: Cloudflare Workers + D1\n',
};
const POST = (binding) => ({
  'schema.sql': 'x',
  'app/worker/wrangler.jsonc': binding === 'hyperdrive'
    ? '{ "name": "pg-app", "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "abc" }] }'
    : '{ "name": "pg-app" }',
  'app/worker/.dev.vars.example': 'DATABASE_URL=postgres://x\nJWT_SECRET=y\n',
  'Stack-Choice.md': `dbBinding: ${binding}\nPostgreSQL\n`,
});

t('cf: dikenal pasti + nama db/worker', () => {
  const r = proj(CF);
  const s = detectStack(r);
  eq([s.kind, s.dbName, s.workerName, s.secrets], ['cf', 'kedai-db', 'kedai-app', ['JWT_SECRET']]);
  rmSync(r, { recursive: true, force: true });
});
t('cf: manual ada d1 execute, secret auto, wrangler deploy & mark-deployed', () => {
  const r = proj(CF);
  const { text } = buildManual(r);
  has(text, 'npx wrangler d1 execute kedai-db --remote --file=../schema.sql');
  has(text, 'npx wrangler secret put JWT_SECRET');
  has(text, 'npx wrangler deploy');
  has(text, 'version-track.mjs');
  has(text, 'mark-deployed');
  rmSync(r, { recursive: true, force: true });
});
t('post direct: langkau Hyperdrive', () => {
  const r = proj(POST('direct'));
  const s = detectStack(r);
  eq([s.kind, s.dbBinding], ['post', 'direct']);
  const { text } = buildManual(r);
  has(text, 'langkau Hyperdrive sepenuhnya');
  not(text, 'hyperdrive create');
  has(text, 'npx wrangler secret put DATABASE_URL');
  rmSync(r, { recursive: true, force: true });
});
t('post hyperdrive: ada hyperdrive create', () => {
  const r = proj(POST('hyperdrive'));
  const { text } = buildManual(r);
  has(text, 'hyperdrive create');
  rmSync(r, { recursive: true, force: true });
});
t('fb: authorized domains + pages deploy', () => {
  const r = proj({ 'firestore.rules': 'x', 'app/.env.example': 'VITE_FIREBASE_API_KEY=', 'app/package.json': '{}' });
  const { text, stack } = buildManual(r);
  eq(stack.kind, 'fb');
  has(text, 'Authorized domains');
  has(text, 'wrangler pages deploy dist');
  rmSync(r, { recursive: true, force: true });
});
t('gas: clasp push', () => {
  const r = proj({ 'app/Code.gs': 'function a(){}', 'app/index.html': '<html>' });
  const { text, stack } = buildManual(r);
  eq(stack.kind, 'gas');
  has(text, 'clasp push');
  rmSync(r, { recursive: true, force: true });
});
t('tiada rahsia dalam keluaran', () => {
  const r = proj({ ...CF, 'app/.dev.vars': 'JWT_SECRET=RAHSIA-SUPER-123' });
  const { text } = buildManual(r);
  not(text, 'RAHSIA-SUPER-123');
  rmSync(r, { recursive: true, force: true });
});
t('stack tak dikenal: amaran, tidak crash', () => {
  const r = proj({ 'README.md': 'x' });
  const { text } = buildManual(r);
  has(text, 'Stack tidak dikenal pasti');
  rmSync(r, { recursive: true, force: true });
});
t('version-track finalize + mark-deployed jana DEPLOY-MANUAL.md, tak masuk snapshot', () => {
  const r = proj(CF);
  const vt = join(SCRIPTS, 'version-track.mjs');
  const run = (...a) => spawnSync(process.execPath, [vt, ...a], { encoding: 'utf8' });
  let res = run('mark-deployed', r, '--url', 'https://kedai-app.x.workers.dev');
  eq(res.status, 0, 'mark-deployed exit');
  eq(existsSync(join(r, 'DEPLOY-MANUAL.md')), true, 'manual wujud');
  has(readFileSync(join(r, 'DEPLOY-MANUAL.md'), 'utf8'), 'https://kedai-app.x.workers.dev');
  res = run('init', r, '--type', 'ui', '--slug', 'tukar-warna');
  eq(res.status, 0, 'init exit');
  writeFileSync(join(r, 'SystemFlow_v1.0.1_tukar-warna.html'), '<html>', 'utf8');
  res = run('finalize', r);
  eq(res.status, 0, 'finalize exit: ' + res.stderr);
  const out = JSON.parse(res.stdout);
  eq(out.deployManual.stack, 'cf');
  eq(out.added.map((a) => a.file), ['SystemFlow_v1.0.1_tukar-warna.html']);
  rmSync(r, { recursive: true, force: true });
});
t('CLI deploy-guide berdiri sendiri', () => {
  const r = proj(CF);
  const res = spawnSync(process.execPath, [join(SCRIPTS, 'deploy-guide.mjs'), r], { encoding: 'utf8' });
  eq(res.status, 0);
  eq(JSON.parse(res.stdout).stack, 'cf');
  rmSync(r, { recursive: true, force: true });
});

let fail = 0;
for (const c of cases) {
  try { c.f(); console.log('  ✅ ' + c.n); } catch (e) { fail++; console.log('  ❌ ' + c.n + ' -> ' + e.message); }
}
console.log(`\n${cases.length - fail}/${cases.length} lulus`);
process.exit(fail ? 1 : 0);
