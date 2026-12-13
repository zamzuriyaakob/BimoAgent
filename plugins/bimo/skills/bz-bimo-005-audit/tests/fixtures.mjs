/**
 * Fixture projek untuk ujian regression bz-bimo-005-audit.
 *
 * Fixture dijana atas demand ke folder sementara - supaya folder skill kekal
 * bersih (tiada report yang bocor, tiada fail statik yang besar).
 *
 * Setiap fixture ialah satu projek penuh yang cukup untuk audit dikesan
 * sebagai builder yang betul.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const W = (p, c) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c, 'utf8'); };

/* ---------- Skema ---------- */

// Skema PostgreSQL yang SAH - fungsi helper, gen_random_uuid(), timestamptz, now(), RLS policy.
const PG_SCHEMA_VALID = [
  "create or replace function public.current_user_id() returns uuid language sql stable as $$ select nullif(current_setting('app.user_id', true), '')::uuid; $$;",
  "create or replace function public.current_role() returns text language sql stable as $$ select nullif(current_setting('app.user_role', true), ''); $$;",
  '',
  'create table public.profiles (',
  '  id uuid primary key default gen_random_uuid(),',
  '  email text unique not null,',
  '  password_hash text not null,',
  "  role text not null default 'user',",
  '  total numeric(10,2) not null default 0,',
  '  created_at timestamptz not null default now(),',
  '  is_deleted boolean not null default false',
  ');',
  '',
  'alter table public.profiles enable row level security;',
  'create policy profiles_select_own on public.profiles for select using (id = public.current_user_id());',
  'create policy profiles_update_own on public.profiles for update using (id = public.current_user_id());',
  '',
  "insert into public.profiles (email, password_hash) values ('demo@bz.test', 'hash') on conflict do nothing;",
  '',
].join('\n');

// Skema PostgreSQL yang ROSAK - 'selec' statt 'select' dalam CREATE POLICY.
const PG_SCHEMA_BROKEN = [
  'create table public.orders (',
  '  id uuid primary key default gen_random_uuid(),',
  '  qty integer not null',
  ');',
  'alter table public.orders enable row level security;',
  'create policy orders_bad on public.orders for selec using (true);',
  '',
].join('\n');

// Skema SQLite (D1) yang sah.
const SQLITE_SCHEMA_VALID = [
  'CREATE TABLE products (',
  '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
  '  name TEXT NOT NULL,',
  '  price REAL NOT NULL DEFAULT 0,',
  '  is_deleted INTEGER NOT NULL DEFAULT 0',
  ');',
  "INSERT OR IGNORE INTO products (name, price) VALUES ('Kopi', 4.50);",
  '',
].join('\n');

// Skema SQLite yang rosak - 'TABL' salah eja.
const SQLITE_SCHEMA_BROKEN = [
  'CREATE TABL products (',
  '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
  '  name TEXT NOT NULL',
  ');',
  '',
].join('\n');

/* ---------- Fail worker ---------- */

const WORKER_INDEX = [
  'export default {',
  '  async fetch(request, env) {',
  '    const url = new URL(request.url);',
  "    if (url.pathname === '/api/health') return Response.json({ ok: true });",
  "    return new Response('Not Found', { status: 404 });",
  '  },',
  '};',
  '',
].join('\n');

const SEED_TAIL = [
  "  '  }',",
  "  '  return null;',",
  "  '}',",
  "  '',",
];

const SEED_HEAD = [
  "import { getSql } from '../db.js';",
  "import { hashPassword } from '../auth.js';",
  '',
  'export async function handleSeed(request, env) {',
  "  if (request.url.endsWith('/api/seed')) {",
  '    const sql = getSql(env);',
];

const SEED_INSERT = "    await sql`INSERT INTO profiles (email, password_hash) VALUES \${'demo@bz.test'}, \${hashPassword('demo1234')}`;";

const SEED_UNGUARDED = [...SEED_HEAD, SEED_INSERT, "    return new Response('{}');", ...SEED_TAIL].join('\n');

const SEED_GUARDED = [
  ...SEED_HEAD.slice(0, 6),
  '    const existing = await sql`SELECT COUNT(*)::int AS c FROM profiles`;',
  "    if (existing[0].c > 0) return new Response('{}', { status: 403 });",
  SEED_INSERT,
  "    return new Response('{}');",
  ...SEED_TAIL,
].join('\n');

/* ---------- Config wrangler ---------- */

const WRANGLER_DEPLOY_HYPERDRIVE = [
  '{',
  '  "name": "bz-demo-app",',
  '  "main": "src/index.js",',
  '  "compatibility_date": "2025-01-01",',
  '  "compatibility_flags": ["nodejs_compat"],',
  '  "assets": { "directory": "../dist", "binding": "ASSETS", "not_found_handling": "single-page-application" },',
  '  "hyperdrive": [ { "binding": "HYPERDRIVE", "id": "00000000000000000000000000000000" } ],',
  '  "observability": { "enabled": true }',
  '}',
  ''
].join('\n');

const WRANGLER_DEPLOY_DIRECT = [
  '{',
  '  "name": "bz-demo-app",',
  '  "main": "src/index.js",',
  '  "compatibility_date": "2025-01-01",',
  '  "compatibility_flags": ["nodejs_compat"],',
  '  "assets": { "directory": "../dist", "binding": "ASSETS", "not_found_handling": "single-page-application" },',
  '  "observability": { "enabled": true }',
  '}',
  ''
].join('\n');

const WRANGLER_LOCAL = [
  '{',
  '  "name": "bz-demo-app-local",',
  '  "main": "src/index.js",',
  '  "compatibility_date": "2025-01-01",',
  '  "compatibility_flags": ["nodejs_compat"],',
  '  "assets": { "directory": "../dist", "binding": "ASSETS", "not_found_handling": "single-page-application" },',
  '  "observability": { "enabled": false }',
  '}',
  ''
].join('\n');

const WRANGLER_LOCAL_WITH_HYPERDRIVE = WRANGLER_LOCAL.replace(
  '"observability": { "enabled": false }',
  '"hyperdrive": [ { "binding": "HYPERDRIVE", "id": "00000000000000000000000000000000" } ],\n  "observability": { "enabled": false }'
);

const WRANGLER_DEPLOY_WITH_SECRET = WRANGLER_DEPLOY_HYPERDRIVE.replace(
  '"observability"',
  '"vars": { "DATABASE_URL": "postgresql://aph_app:NOT_A_REAL_PASSWORD@db.invalid/neondb" },\n  "observability"'
);

/* ---------- Fail bersama ---------- */

const PKG = JSON.stringify({
  name: 'bz-demo-app', version: '1.0.0', private: true, type: 'module',
  scripts: { build: 'echo "build ok"', dev: 'vite' },
}, null, 2);

const GITIGNORE = 'node_modules\n.wrangler\n.dev.vars\n.env\n';

const GOOD_GUIDE = [
  '# Panduan Setup: demo', '',
  '## Checklist Progress',
  '<!-- bz-guide-checklist:start -->',
  '- [ ] **Step 1** ⌨️ Pasang alat <!-- key: tools-account -->',
  '- [ ] **Step 2** ⌨️ Pasang dependency <!-- key: install -->',
  '<!-- bz-guide-checklist:end -->', '',
  '## Step 1 ⌨️ TERMINAL', '```powershell', 'node --version', '```', '',
].join('\n');

function commonFiles(dir, opts = {}) {
  W(join(dir, 'PRD.md'), '# PRD Projek Ujian\n\nProjek kecil untuk ujian regression audit.\n');
  W(join(dir, 'guide.md'), opts.oldGuide ? '# Guide\n\nPanduan pemasangan ringkas untuk ujian.\n' : GOOD_GUIDE);
  W(join(dir, 'AppFeatures.md'), '# AppFeatures\n\nCiri minimum untuk ujian.\n');
  W(join(dir, 'Branding.md'), '# Branding\n\nNama syarikat: Demo Sdn Bhd\n');
  W(join(dir, 'SystemFlow.html'), '<!doctype html><html><head><title>Demo</title></head><body><h1>Demo</h1></body></html>\n');
  W(join(dir, '.gitignore'), GITIGNORE);
  W(join(dir, 'app', 'package.json'), PKG);
  W(join(dir, 'app', '.gitignore'), GITIGNORE);
}

function postFiles(dir, opts = {}) {
  commonFiles(dir, opts);
  W(join(dir, 'schema.sql'), opts.schema === 'broken' ? PG_SCHEMA_BROKEN : PG_SCHEMA_VALID);
  W(join(dir, 'app', 'worker', '.dev.vars.example'),
    'DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require\nSESSION_COOKIE_NAME=demo_session\nALLOWED_ORIGIN=http://localhost:5173\n');
  W(join(dir, 'app', 'worker', 'wrangler.jsonc'),
    opts.deploySecret ? WRANGLER_DEPLOY_WITH_SECRET : (opts.deployDirect ? WRANGLER_DEPLOY_DIRECT : WRANGLER_DEPLOY_HYPERDRIVE));
  if (!opts.noLocal) {
    W(join(dir, 'app', 'worker', 'wrangler.local.jsonc'),
      opts.localHyperdrive ? WRANGLER_LOCAL_WITH_HYPERDRIVE : WRANGLER_LOCAL);
  }
  W(join(dir, 'app', 'worker', 'src', 'index.js'), WORKER_INDEX);
  if (opts.seed === 'unguarded') W(join(dir, 'app', 'worker', 'src', 'routes', 'seed.js'), SEED_UNGUARDED);
  if (opts.seed === 'guarded') W(join(dir, 'app', 'worker', 'src', 'routes', 'seed.js'), SEED_GUARDED);
}

function cfFiles(dir, opts = {}) {
  commonFiles(dir, opts);
  W(join(dir, 'schema.sql'), opts.schema === 'broken' ? SQLITE_SCHEMA_BROKEN : SQLITE_SCHEMA_VALID);
  W(join(dir, 'app', '.dev.vars.example'), 'D1_DATABASE_NAME=bz-demo\nJWT_SECRET=change-me-before-deploy\n');
  W(join(dir, 'app', 'worker', 'index.js'), "export default { async fetch() { return new Response('ok'); } };\n");
}

/* ---------- Senarai fixture ---------- */

export const FIXTURES = [
  { name: 'good-cf', build: (d) => cfFiles(d), builder: 'bz-bimo-004-cf',
    expect: { 'outputs': 'LULUS', 'sql': 'LULUS', 'pg-schema-syntax': 'DILEWATI', 'db-config': 'DILEWATI', 'guide-format': 'LULUS' } },
  { name: 'bad-sqlite-schema', build: (d) => cfFiles(d, { schema: 'broken' }), builder: 'bz-bimo-004-cf',
    expect: { 'outputs': 'LULUS', 'sql': 'GAGAL', 'pg-schema-syntax': 'DILEWATI' } },
  { name: 'good-post', build: (d) => postFiles(d), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'db-config': 'LULUS', 'pg-schema-syntax': 'LULUS', 'sql': 'LULUS', 'unauth-demo-route': 'LULUS', 'guide-format': 'LULUS' } },
  { name: 'good-post-direct', build: (d) => postFiles(d, { deployDirect: true }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'db-config': 'LULUS', 'pg-schema-syntax': 'LULUS' } },
  { name: 'bad-pg-schema', build: (d) => postFiles(d, { schema: 'broken' }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'db-config': 'LULUS', 'pg-schema-syntax': 'GAGAL' } },
  { name: 'bad-seed-unauth', build: (d) => postFiles(d, { seed: 'unguarded' }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'unauth-demo-route': 'GAGAL' } },
  { name: 'good-seed-guarded', build: (d) => postFiles(d, { seed: 'guarded' }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'unauth-demo-route': 'LULUS' } },
  { name: 'bad-secret-in-wrangler', build: (d) => postFiles(d, { deploySecret: true }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'db-config': 'GAGAL' } },
  { name: 'bad-local-has-hyperdrive', build: (d) => postFiles(d, { localHyperdrive: true }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'LULUS', 'db-config': 'GAGAL' } },
  { name: 'bad-missing-local-config', build: (d) => postFiles(d, { noLocal: true }), builder: 'bz-bimo-004-post',
    expect: { 'outputs': 'GAGAL', 'db-config': 'GAGAL' } },
  { name: 'old-format-guide', build: (d) => cfFiles(d, { oldGuide: true }), builder: 'bz-bimo-004-cf',
    expect: { 'outputs': 'LULUS', 'guide-format': 'AMARAN' } },
];
