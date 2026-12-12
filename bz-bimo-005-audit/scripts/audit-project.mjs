#!/usr/bin/env node
/**
 * bz-bimo-005-audit — audit kelengkapan & kualiti projek dalam outputPRD/[nama-projek]/
 *
 * Usage:  node audit-project.mjs <folder-projek> [--no-build]
 * Output: audit-report.md + audit-report.json  (dalam folder projek)
 *
 * Tiada dependency luar. Node 18+.
 */
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, extname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

let sqliteMod = null;
try { sqliteMod = await import('node:sqlite'); } catch { sqliteMod = null; }

const args = process.argv.slice(2);
const folderArg = args.find((a) => !a.startsWith('--'));
const noBuild = args.includes('--no-build');

if (!folderArg) {
  console.error('Usage: node audit-project.mjs <folder-projek> [--no-build]');
  process.exit(2);
}
const ROOT = resolve(process.cwd(), folderArg);
if (!existsSync(ROOT)) {
  console.error('Folder tidak wujud: ' + ROOT);
  process.exit(2);
}

const startedAt = new Date();
const runId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
let buildCheck = 'TIDAK_DIJALANKAN';
const SKIP_DIRS = new Set(['node_modules', '.wrangler', 'dist', '.git', '.mf', '.cache', 'build', '.next', 'coverage', '.vercel', '.astro']);
const TEXT_EXT = new Set(['.md', '.html', '.htm', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.sql', '.json', '.jsonc', '.txt', '.css', '.gs', '.toml', '.yaml', '.yml', '.env', '.vars', '.example', '.rules', '.csv']);
const SECRET_NAMES = new Set(['.dev.vars', '.env', '.env.local', '.env.production', '.env.development', '.env.staging']);

const CJK_RE = /[\u3000-\u303F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF\u0400-\u04FF]/;
const MOJIBAKE_RE = /\u00C3[\u0080-\u00FF]|\u00C2[\u0080-\u00FF]|\u00E2\u20AC|\u00EF\u00BF\u00BD|\u00F0\u019F/;

const PLACEHOLDERS = [
  [/\bPLACEHOLDER\b/, 'PLACEHOLDER'],
  [/\bLorem ipsum\b/i, 'lorem ipsum'],
  [/\bTODO\b/, 'TODO'],
  [/\bFIXME\b/, 'FIXME'],
  [/\[(Nama Syarikat|Company Name|Nama Projek|Your Name|Address|Phone|Email|City)\]/i, 'placeholder bracket'],
  [/\b(tukar_kepada|changeme|ganti_ini|your[-_ ]?(api[-_ ]?key|secret|password|token))\b/i, 'nilai placeholder'],
];

const isSecretFile = (name) =>
  SECRET_NAMES.has(name) || (name.startsWith('.env') && !name.endsWith('.example'));

const CODE_EXT = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx']);
const SECRET_FALLBACK_RE = /(?:env|process\.env)\.[A-Za-z_]*(?:SECRET|KEY|TOKEN|PASSWORD)[A-Za-z_]*\s*\|\|\s*['"`][^'"`\n]{3,}['"`]/g;
const HARDCODED_CRED_RE = /\b(?:password|passwd|secret|token|api_?key)\s*[:=]\s*['"`][^'"`\n]{4,}['"`]/gi;
const WEAK_LITERAL_RE = /['"`](?:dev[-_ ]?secret|change[-_ ]?me|changeme|your[-_ ]?secret|secret123|password123|qwerty|xxx+)['"`]/gi;
const DEMO_ROUTE_RE = /['"`]\/api\/(?:seed|demo|reset|setup|install)['"`]/g;

function walk(dir, acc = []) {
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(p, acc);
    } else {
      try {
        const st = statSync(p);
        if (st.size <= 3_000_000) acc.push({ path: p, size: st.size, name: e.name });
      } catch { /* skip */ }
    }
  }
  return acc;
}

/* Buang blok kod fences + inline code supaya contoh dalam dokumentasi tak di-flag sendiri. */
function stripCode(text) {
  return text
    .replace(/^```[\s\S]*?^```/gm, ' ')
    .replace(/`[^`\n]{1,200}`/g, ' ');
}

function stripInlineCode(text) {
  return text.replace(/`[^`\n]{1,200}`/g, ' ');
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

const files = walk(ROOT);
const fileReports = [];
const projectChecks = [];
const has = (p) => existsSync(join(ROOT, p));
const hasAny = (spec) => spec.split('|').some((p) => has(p));
const names = files.map((f) => relative(ROOT, f.path).replace(/\\/g, '/'));

let builder = 'unknown';
if (names.includes('Code.gs') || names.includes('struktur.gs')) builder = 'bz-bimo-004-gas';
else if (names.some((n) => n.endsWith('firestore.rules'))) builder = 'bz-bimo-004-fb';
else if (names.some((n) => n.endsWith('schema.sql'))) {
  const devVars = names.find((n) => n.endsWith('.dev.vars.example'));
  let isPg = false;
  if (devVars) {
    try { isPg = /DATABASE_URL|postgres/i.test(readFileSync(join(ROOT, devVars), 'utf8')); } catch { /* */ }
  }
  if (!isPg) {
    const schemaPath = names.find((n) => n.endsWith('schema.sql'));
    if (schemaPath) {
      try { isPg = /ENABLE\s+ROW\s+LEVEL\s+SECURITY|timestamptz|set_config/i.test(readFileSync(join(ROOT, schemaPath), 'utf8')); } catch { /* */ }
    }
  }
  builder = isPg ? 'bz-bimo-004-post' : 'bz-bimo-004-cf';
}

function addCheck(rep, id, name, status, findings) {
  rep.checks.push({ id, name, status, findings });
}

/* ---------- Semakan per fail ---------- */
for (const f of files) {
  const rel = relative(ROOT, f.path).replace(/\\/g, '/');
  const ext = extname(f.name).toLowerCase();
  if (f.name === 'audit-report.md' || f.name === 'audit-report.json') continue;
  if (!TEXT_EXT.has(ext) && !isSecretFile(f.name)) {
    // extension tidak dikenali - cuba baca sebagai teks; skip fail binari
    let probe = '';
    try { probe = readFileSync(f.path, 'utf8'); } catch { continue; }
    if (probe.includes('\u0000')) continue;
  }

  let text = '';
  try { text = readFileSync(f.path, 'utf8'); } catch { continue; }
  if (!text.trim()) continue;

  const rep = { path: rel, size: f.size, ext, kind: kindOf(rel), checks: [] };
  const isMd = ext === '.md';
  const scan = isMd ? stripCode(text) : text;

  // 1. code fence genap (md sahaja)
  if (isMd) {
    const fences = (text.match(/^```/gm) || []).length;
    addCheck(rep, 'fence', 'Code fence genap', fences % 2 === 0 ? 'LULUS' : 'GAGAL',
      fences % 2 === 0 ? [] : [{ file: rel, line: 0, token: 'fence', message: 'Code fence tidak genap (' + fences + ' pembuka)' }]);
  }

  // 2. aksara CJK
  const cjkHit = scan.match(CJK_RE);
  addCheck(rep, 'unicode', 'Tiada aksara CJK / placeholder', 'LULUS', []);

  // 3. placeholder token
  const isSelfAudit = f.name === 'audit-project.mjs';
  for (const [re, label] of (isSelfAudit ? [] : PLACEHOLDERS)) {
    const m = scan.match(re);
    if (m) {
      rep.checks.find((c) => c.id === 'unicode').status = 'GAGAL';
      rep.checks.find((c) => c.id === 'unicode').findings.push({
        file: rel, line: lineOf(scan, m.index), token: label,
        message: 'Token placeholder bocor (' + label + ') - ganti dengan data sebenar',
      });
    }
  }
  if (cjkHit) {
    rep.checks.find((c) => c.id === 'unicode').status = 'GAGAL';
    rep.checks.find((c) => c.id === 'unicode').findings.push({
      file: rel, line: lineOf(scan, cjkHit.index), token: cjkHit[0],
      message: 'Aksara CJK/Cyrillic bocor - tanda salah encoding atau campur bahasa',
    });
  }

  // 3a. kurungan moustache - hanya fail dokumen (dalam JSX, {{ }} = objek, bukan placeholder)
  if (ext === '.md' || ext === '.html' || ext === '.htm' || ext === '.json' || ext === '.txt') {
    const ms = scan.match(/\{\{[^}\n]{1,60}\}\}/);
    if (ms) {
      const u2 = rep.checks.find((c) => c.id === 'unicode');
      u2.status = 'GAGAL';
      u2.findings.push({ file: rel, line: lineOf(scan, ms.index), token: ms[0], message: 'Kurungan moustache belum diganti - ganti dengan nilai sebenar' });
    }
  }

  // 3b. example.com - hanya dalam fail yang dipapar pengguna (demo seed email .sql/.js dibenarkan)
  if (ext === '.md' || ext === '.html' || ext === '.htm') {
    const ex = scan.match(/\bexample\.com\b/);
    if (ex) {
      const u = rep.checks.find((c) => c.id === 'unicode');
      u.status = 'GAGAL';
      u.findings.push({ file: rel, line: lineOf(scan, ex.index), token: 'example.com', message: 'example.com dalam kandungan yang dipapar - ganti dengan domain sebenar' });
    }
  }

  // 4. mojibake
  const mojText = isMd ? stripInlineCode(text) : text;
  const moj = mojText.match(MOJIBAKE_RE);
  addCheck(rep, 'mojibake', 'Tiada aksara rosak (mojibake)', moj ? 'GAGAL' : 'LULUS',
    moj ? [{ file: rel, line: lineOf(mojText, moj.index), token: moj[0], message: 'Aksara rosak UTF-8 dibaca Latin-1' }] : []);

  // 5. rahsia (nilai tidak dipapar - hanya nama kunci)
  if (isSecretFile(f.name)) {
    const findings = [];
    text.split(/\r?\n/).forEach((line, i) => {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!m) return;
      const [, key, rawVal] = m;
      const val = rawVal.trim().replace(/^["']|["']$/g, '');
      if (!val) return;
      if (/^(changeme|tukar|ganti|your|x{3,}|example|placeholder)/i.test(val)) return;
      findings.push({ file: rel, line: i + 1, token: key, message: 'Nilai rahsia bukan placeholder hadir dalam fail rahsia workspace (nilai tidak dipapar)' });
    });
    addCheck(rep, 'secret', 'Tiada rahsia bocor dalam workspace', findings.length ? 'AMARAN' : 'LULUS', findings);
  }

  // 7. Keselamatan kod: secret fallback, credential hardcoded, route demo tanpa auth
  if (CODE_EXT.has(ext)) {
    const secFindings = [];
    let m;
    SECRET_FALLBACK_RE.lastIndex = 0;
    while ((m = SECRET_FALLBACK_RE.exec(text))) {
      secFindings.push({ file: rel, line: lineOf(text, m.index), token: m[0].trim(), message: 'Secret ada fallback literal - kalau env tak di-set, session boleh dipalsukan' });
    }
    WEAK_LITERAL_RE.lastIndex = 0;
    while ((m = WEAK_LITERAL_RE.exec(text))) {
      secFindings.push({ file: rel, line: lineOf(text, m.index), token: m[0].trim(), message: 'Literal lemah dalam kod (dev secret / changeme)' });
    }
    addCheck(rep, 'hardcoded-secret', 'Tiada secret fallback dalam kod', secFindings.length ? 'GAGAL' : 'LULUS', secFindings);

    const credFindings = [];
    HARDCODED_CRED_RE.lastIndex = 0;
    while ((m = HARDCODED_CRED_RE.exec(text))) {
      credFindings.push({ file: rel, line: lineOf(text, m.index), token: m[0].trim(), message: 'Credential hardcoded dalam kod - nilai tidak disimpan dalam fail konfigurasi' });
    }
    addCheck(rep, 'hardcoded-credential', 'Tiada credential hardcoded', credFindings.length ? 'AMARAN' : 'LULUS', credFindings);

    const routeFindings = [];
    DEMO_ROUTE_RE.lastIndex = 0;
    while ((m = DEMO_ROUTE_RE.exec(text))) {
      const win = text.slice(m.index, m.index + 2500);
      const createsUser = /INSERT\s+INTO\s+(?:users|profiles)/i.test(win) || /hashPassword\s*\(/.test(win);
      const guarded = /requireOwner|requireAuth|requireUser|verifyToken|getSession|sessionUser|COUNT\s*\(\s*\*\s*\)|isFirstRun|userCount|existing/i.test(win);
      if (createsUser && !guarded) {
        routeFindings.push({ file: rel, line: lineOf(text, m.index), token: m[0], message: 'Route demo/seed cipta akaun tanpa pengesahan sesi atau bootstrap guard (COUNT(*) === 0) - sesiapa boleh panggil' });
      }
    }
    addCheck(rep, 'unauth-demo-route', 'Route demo/seed perlu auth / bootstrap guard', routeFindings.length ? 'GAGAL' : 'LULUS', routeFindings);
  }

  // 6. SQL asas
  if (ext === '.sql') {
    const findings = [];
    const noStr = text.replace(/'[^']*'/g, "''");
    const opens = (noStr.match(/\(/g) || []).length;
    const closes = (noStr.match(/\)/g) || []).length;
    if (opens !== closes) findings.push({ file: rel, line: 0, token: '()', message: 'Kurungan parentheses tidak genap (' + opens + ' buka vs ' + closes + ' tutup)' });
    const quotes = (text.match(/'/g) || []).length;
    if (quotes % 2 !== 0) findings.push({ file: rel, line: 0, token: "'''", message: 'Tanda petik tunggal tidak genap' });
    const dupOp = text.match(/\b(OR|AND)\s+\1\b/i);
    if (dupOp) findings.push({ file: rel, line: lineOf(text, dupOp.index), token: dupOp[0], message: 'Operator berulang - biasanya punca "syntax error at or near"' });
    const trailing = text.match(/,\s*\)/);
    if (trailing) findings.push({ file: rel, line: lineOf(text, trailing.index), token: ',)', message: 'Koma sebelum ) - ralat sintaks SQL' });
    if (!/CREATE\s+TABLE/i.test(text)) findings.push({ file: rel, line: 0, token: 'CREATE TABLE', message: 'Tiada CREATE TABLE dalam schema.sql' });
    if (builder === 'bz-bimo-004-post' && !/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(text)) {
      findings.push({ file: rel, line: 0, token: 'RLS', message: 'Tiada ENABLE ROW LEVEL SECURITY dalam schema.sql PostgreSQL' });
    }
    if (sqliteMod && builder === 'bz-bimo-004-cf') {
      try {
        const db = new sqliteMod.DatabaseSync(':memory:');
        db.exec(text);
        db.close();
      } catch (e) {
        findings.push({ file: rel, line: 0, token: 'SQL', message: 'SQL tidak sah pada enjin SQLite sebenar: ' + String(e.message).split('\n')[0] });
      }
    }
    addCheck(rep, 'sql', 'Kesahihan SQL asas', findings.length ? 'GAGAL' : 'LULUS', findings);
  }

  fileReports.push(rep);
}

function kindOf(rel) {
  if (rel.endsWith('.md')) return 'dokumen';
  if (rel.endsWith('.html') || rel.endsWith('.htm')) return 'html';
  if (rel.endsWith('.sql')) return 'sql';
  if (rel.endsWith('.json') || rel.endsWith('.jsonc')) return 'json';
  if (/\.(js|jsx|mjs|cjs|ts|tsx)$/.test(rel)) return 'kod';
  if (rel.endsWith('.gs')) return 'kod';
  return 'lain';
}

/* ---------- Semakan projek ---------- */
const REQUIRED = {
  'bz-bimo-004-gas': ['PRD.md', 'Code.gs', 'struktur.gs', 'index.html', 'guide.md'],
  'bz-bimo-004-fb': ['PRD.md', 'firestore.rules', 'app', 'app/.env.example|.env.example', 'guide.md'],
  'bz-bimo-004-cf': ['PRD.md', 'schema.sql', 'app', 'app/.dev.vars.example', 'guide.md'],
  'bz-bimo-004-post': ['PRD.md', 'schema.sql', 'app', 'app/worker/.dev.vars.example|app/.dev.vars.example', 'app/worker/wrangler.jsonc|app/wrangler.jsonc', 'app/worker/wrangler.local.jsonc|app/wrangler.local.jsonc', 'guide.md'],
};
const req = REQUIRED[builder] || ['PRD.md', 'schema.sql', 'guide.md', 'app'];
const missFindings = req.filter((r) => !hasAny(r)).map((r) => ({
  file: r.split('|')[0], line: 0, token: 'missing', message: 'Output wajib tiada: ' + r.split('|')[0],
}));
projectChecks.push({
  id: 'outputs', name: '5 output wajib ada (' + builder + ')',
  status: builder === 'unknown' ? 'DILEWATI' : (missFindings.length ? 'GAGAL' : 'LULUS'),
  findings: builder === 'unknown'
    ? [{ file: '.', line: 0, token: 'builder', message: 'Builder tak dapat dikesan - tak boleh sahkan output wajib. Tambah penanda atau audit manual.' }]
    : missFindings,
});

const soft = ['AppFeatures.md', 'Branding.md', 'SystemFlow.html']
  .filter((f) => !has(f))
  .map((f) => ({ file: f, line: 0, token: 'missing', message: 'Output Step 1 tiada: ' + f + ' - builder kena tanya branding sendiri' }));
projectChecks.push({
  id: 'step1-outputs', name: 'Output Step 1 (AppFeatures/Branding/SystemFlow)',
  status: soft.length ? 'AMARAN' : 'LULUS', findings: soft,
});

// guide.md ikut piawaian (references/guide-standard.md dalam builder 004): checklist + command siap copy-paste. AMARAN sahaja - projek lama tak digagalkan.
if (has('guide.md')) {
  const gtxt = readFileSync(join(ROOT, 'guide.md'), 'utf8');
  const gf = [];
  if (!/-\s*\[[ xX]\]\s*\*\*Step\s+\d+/.test(gtxt)) {
    gf.push({ file: 'guide.md', line: 0, token: 'checklist', message: 'Tiada checklist progress (- [ ] **Step N** ...). Jana semula ikut guide-standard.md.' });
  }
  if (builder !== 'bz-bimo-004-gas' && !/```powershell/i.test(gtxt)) {
    gf.push({ file: 'guide.md', line: 0, token: 'powershell', message: 'Tiada blok ```powershell - command terminal mesti siap copy-paste.' });
  }
  const leftover = gtxt.match(/\[(ROOT|slug|nama-db|nama-projek)\]/);
  if (leftover) {
    gf.push({ file: 'guide.md', line: lineOf(gtxt, leftover.index), token: leftover[0], message: 'Placeholder builder belum diganti dengan nilai sebenar.' });
  }
  projectChecks.push({
    id: 'guide-format', name: 'guide.md ikut piawaian (checklist + command siap copy-paste)',
    status: gf.length ? 'AMARAN' : 'LULUS', findings: gf,
  });
}

/* build check */
const pkgPath = join(ROOT, 'app', 'package.json');
if (has('app') && has('app/package.json')) {
  let pkg = null;
  try { pkg = JSON.parse(readFileSync(pkgPath, 'utf8')); } catch { /* */ }
  const buildScript = pkg && pkg.scripts && pkg.scripts.build;
  if (!buildScript) {
    buildCheck = 'TIADA_SCRIPT_BUILD';
    projectChecks.push({ id: 'build', name: 'npm run build exit 0', status: 'AMARAN', findings: [{ file: 'app/package.json', line: 0, token: 'build', message: 'Tiada script "build" dalam package.json' }] });
  } else if (!existsSync(join(ROOT, 'app', 'node_modules'))) {
    buildCheck = 'NODE_MODULES_TIADA';
    projectChecks.push({ id: 'build', name: 'npm run build exit 0', status: 'DILEWATI', findings: [{ file: 'app/node_modules', line: 0, token: 'node_modules', message: 'node_modules belum ada - jalankan npm install dulu' }] });
  } else if (noBuild) {
    buildCheck = 'DILALUASKAN_FLAG';
    projectChecks.push({ id: 'build', name: 'npm run build exit 0', status: 'DILEWATI', findings: [{ file: 'app', line: 0, token: '--no-build', message: 'Build dilangkau (flag --no-build)' }] });
  } else {
    buildCheck = 'DIJALANKAN';
    const r = spawnSync('npm run build', { cwd: join(ROOT, 'app'), shell: true, timeout: 300000, encoding: 'utf8' });
    const ok = r.status === 0;
    const out = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-25).join('\n');
    projectChecks.push({
      id: 'build', name: 'npm run build exit 0', status: ok ? 'LULUS' : 'GAGAL',
      findings: ok ? [] : [{ file: 'app', line: 0, token: 'exit ' + r.status, message: 'npm run build gagal' + (r.error ? ' (' + r.error.message + ')' : '') + ' - output terakhir:\n' + out }],
    });
  }
} else {
  buildCheck = 'TIADA_PACKAGE_JSON';
  projectChecks.push({ id: 'build', name: 'npm run build exit 0', status: 'DILEWATI', findings: [{ file: 'app/package.json', line: 0, token: 'tiada', message: 'Tiada app/package.json - bukan projek npm' }] });
}

/* Validasi statement SQL dalam kod Worker/Node dengan enjin SQLite sebenar (hanya untuk projek D1 SQLite bz-bimo-004-cf) */
if (sqliteMod && builder === 'bz-bimo-004-cf') {
  const stmtFindings = [];
  let db = null;
  try {
    db = new sqliteMod.DatabaseSync(':memory:');
    const schemaFile = names.find((n) => n.endsWith('schema.sql'));
    if (schemaFile) db.exec(readFileSync(join(ROOT, schemaFile), 'utf8'));
    const re = /prepare\(\s*(`[^`]*`|'[^']*'|"[^"]*")/g;
    for (const n of names) {
      if (!/\.(js|jsx|mjs|cjs|ts|tsx)$/.test(n)) continue;
      const code = readFileSync(join(ROOT, n), 'utf8');
      let mm;
      while ((mm = re.exec(code))) {
        const lit = mm[1].slice(1, -1);
        if (lit.includes('${')) continue;
        try { db.prepare(lit); }
        catch (e) { stmtFindings.push({ file: n, line: lineOf(code, mm.index), token: 'prepare()', message: 'Statement SQL tidak sah: ' + String(e.message).split('\n')[0] }); }
      }
    }
    projectChecks.push({
      id: 'sql-statements', name: 'Statement SQL dalam kod (enjin SQLite sebenar)',
      status: stmtFindings.length ? 'GAGAL' : 'LULUS', findings: stmtFindings,
    });
  } catch (e) {
    projectChecks.push({
      id: 'sql-statements', name: 'Statement SQL dalam kod (enjin SQLite sebenar)',
      status: 'DILEWATI', findings: [{ file: '.', line: 0, token: 'sqlite', message: 'Tak dapat buka enjin SQLite: ' + String(e.message).split('\n')[0] }],
    });
  } finally {
    if (db) { try { db.close(); } catch { /* ignore */ } }
  }
}

/* Validasi schema.sql PostgreSQL dengan enjin PostgreSQL sebenar (PGlite - WASM, offline, tiada server) */
if (builder === 'bz-bimo-004-post') {
  const pgFindings = [];
  let pgStatus = 'DILEWATI';
  const pgSchemaFile = names.find((n) => n.endsWith('schema.sql'));
  if (!pgSchemaFile) {
    pgStatus = 'GAGAL';
    pgFindings.push({ file: 'schema.sql', line: 0, token: 'missing', message: 'Tiada schema.sql untuk disahkan' });
  } else {
    const rawSql = readFileSync(join(ROOT, pgSchemaFile), 'utf8');
    /* PGlite tak boleh install extension - buang arahan create extension, catat untuk semakan manual */
    const strippedExt = [];
    const sqlClean = rawSql.replace(/^\s*create\s+extension\s+[^;]*;/gim, (m) => { strippedExt.push(m.trim()); return ''; });

    let pgliteMod = null;
    try { pgliteMod = await import('@electric-sql/pglite'); } catch { pgliteMod = null; }

    if (pgliteMod && pgliteMod.PGlite) {
      let db = null;
      try {
        db = new pgliteMod.PGlite();
        await db.exec(sqlClean);
        pgStatus = 'LULUS';
      } catch (e) {
        const msg = String(e.message);
        /* Kesilapan sebab extension tak tersedia ialah AMARAN, bukan GAGAL - extension memang kadang perlu dibuka manual dalam provider */
        const extType = msg.match(/type\s+"([^"]+)"\s+does not exist/i);
        const extTypes = ['citext','hstore','ltree','vector','cube','earthdistance','dblink','intarray','geometry','geography','seg','lo','isn','xml','pg_stat_statements'];
        if (/extension\s+"[^"]+"\s+is not available/i.test(msg)) {
          pgStatus = 'AMARAN';
          pgFindings.push({ file: pgSchemaFile, line: 0, token: 'extension', message: 'Skema guna extension yang PGlite tak boleh install - sahkan extension tersedia dalam provider production. Ralat: ' + msg.split('\n')[0] });
        } else if (extType && extTypes.includes(extType[1].toLowerCase())) {
          pgStatus = 'AMARAN';
          pgFindings.push({ file: pgSchemaFile, line: 0, token: extType[1], message: 'Jenis "' + extType[1] + '" datang daripada extension - sahkan extension tersedia dalam provider production' });
        } else {
          pgStatus = 'GAGAL';
          pgFindings.push({ file: pgSchemaFile, line: 0, token: 'PG', message: 'Skema tidak sah pada enjin PostgreSQL sebenar: ' + msg.split('\n')[0] });
        }
      } finally {
        try { if (db) await db.close(); } catch { /* ignore */ }
      }
    } else {
      pgFindings.push({ file: '.', line: 0, token: 'pglite', message: 'PGlite tidak dipasang - pengesahan sintaks PostgreSQL TIDAK dijalankan. Pasang: npm install --prefix skills/bz-bimo-005-audit' });
    }
    for (const ext of strippedExt) {
      pgFindings.push({ file: pgSchemaFile, line: 0, token: 'extension', message: 'Statement dilangkau semasa pengesahan (PGlite tak boleh install extension) - sahkan secara manual: ' + ext });
      if (pgStatus === 'LULUS') pgStatus = 'AMARAN';
    }
  }
  projectChecks.push({
    id: 'pg-schema-syntax', name: 'Sintaks schema.sql PostgreSQL (enjin Postgres sebenar)',
    status: pgStatus, findings: pgFindings,
  });
} else {
  projectChecks.push({
    id: 'pg-schema-syntax', name: 'Sintaks schema.sql PostgreSQL (enjin Postgres sebenar)',
    status: 'DILEWATI', findings: [{ file: '.', line: 0, token: 'builder', message: 'Bukan projek bz-bimo-004-post - semakan sintaks PostgreSQL tak terpakai' }],
  });
}

/* .gitignore */
const giFindings = [];
const giCandidates = ['.gitignore', 'app/.gitignore'];
for (const c of giCandidates) {
  if (!has(c)) { giFindings.push({ file: c, line: 0, token: 'missing', message: '.gitignore tiada' }); continue; }
  let content = '';
  try { content = readFileSync(join(ROOT, c), 'utf8'); } catch { /* */ }
  for (const need of ['node_modules', '.wrangler', '.dev.vars', '.env']) {
    if (!content.includes(need)) giFindings.push({ file: c, line: 0, token: need, message: '.gitignore tak cover ' + need });
  }
}
projectChecks.push({ id: 'gitignore', name: '.gitignore cover artifact & rahsia', status: giFindings.length ? 'AMARAN' : 'LULUS', findings: giFindings });

/* fail .example */
const exFindings = [];
for (const f of files) {
  if (!isSecretFile(f.name)) continue;
  const rel = relative(ROOT, f.path).replace(/\\/g, '/');
  if (rel.endsWith('.example')) continue;
  const exRel = rel + '.example';
  if (!names.includes(exRel)) exFindings.push({ file: rel, line: 0, token: 'example', message: 'Tiada ' + exRel + ' - pelajar tak tahu apa nak isi' });
}
projectChecks.push({ id: 'secrets-example', name: 'Fail .example wujud', status: exFindings.length ? 'AMARAN' : 'LULUS', findings: exFindings });

/* Konfigurasi DB: wrangler.jsonc (deploy) vs wrangler.local.jsonc (dev) */
const dbCfgFindings = [];
if (builder === 'bz-bimo-004-post') {
  const deployCfg = names.find((n) => /(^|\/)wrangler\.jsonc$/.test(n));
  const localCfg = names.find((n) => /(^|\/)wrangler\.local\.jsonc$/.test(n));
  if (!localCfg) {
    dbCfgFindings.push({ file: 'app/worker/wrangler.local.jsonc', line: 0, token: 'missing', message: 'Config dev wrangler.local.jsonc tiada - dev tempatan tak boleh sambung terus ke Postgres' });
  } else {
    let lc = '';
    try { lc = readFileSync(join(ROOT, localCfg), 'utf8'); } catch { /* */ }
    if (/"hyperdrive"\s*:/i.test(lc)) {
      dbCfgFindings.push({ file: localCfg, line: 0, token: 'hyperdrive', message: 'wrangler.local.jsonc (config DEV) ada binding hyperdrive - dev tempatan tak boleh reach Hyperdrive' });
    }
    if (/postgres(?:ql)?:\/\/[^\s"']*:[^\s"'@]+@[^\s"']+/i.test(lc)) {
      dbCfgFindings.push({ file: localCfg, line: 0, token: 'postgres://', message: 'Connection string dengan password dalam wrangler.local.jsonc - rahsia hanya dalam .dev.vars' });
    }
  }
  if (deployCfg) {
    let dc = '';
    try { dc = readFileSync(join(ROOT, deployCfg), 'utf8'); } catch { /* */ }
    if (/postgres(?:ql)?:\/\/[^\s"']*:[^\s"'@]+@[^\s"']+/i.test(dc)) {
      dbCfgFindings.push({ file: deployCfg, line: 0, token: 'postgres://', message: 'Connection string dengan password dalam wrangler.jsonc - rahsia hanya dalam wrangler secret' });
    }
  }
}
projectChecks.push({
  id: 'db-config', name: 'Konfigurasi DB deploy/dev (wrangler.jsonc + wrangler.local.jsonc)',
  status: builder === 'bz-bimo-004-post' ? (dbCfgFindings.length ? 'GAGAL' : 'LULUS') : 'DILEWATI',
  findings: builder === 'bz-bimo-004-post' ? dbCfgFindings : [{ file: '.', line: 0, token: 'builder', message: 'Bukan projek bz-bimo-004-post - semakan konfigurasi DB tak terpakai' }],
});

/* ---------- Summary ---------- */
const summary = { LULUS: 0, GAGAL: 0, AMARAN: 0, DILEWATI: 0 };
const allChecks = [];
for (const r of fileReports) for (const c of r.checks) { summary[c.status]++; allChecks.push(c); }
for (const c of projectChecks) { summary[c.status]++; allChecks.push(c); }

const report = {
  folder: ROOT, startedAt: startedAt.toISOString(), durationMs: Date.now() - startedAt.getTime(),
  runId, buildCheck, builder, files: fileReports, projectChecks, summary,
};

writeFileSync(join(ROOT, 'audit-report.json'), JSON.stringify(report, null, 2), 'utf8');

/* ---------- audit-report.md ---------- */
const byId = new Map();
for (const c of allChecks) {
  if (!byId.has(c.id)) byId.set(c.id, { name: c.name, scope: '', LULUS: 0, GAGAL: 0, AMARAN: 0, DILEWATI: 0 });
  byId.get(c.id)[c.status]++;
}
let md = '# Audit Projek - ' + (ROOT.split(/[\\/]/).pop()) + '\n\n';
md += '- Folder: ' + ROOT + '\n';
md += '- Masa: ' + report.startedAt + '\n';
md += '- Builder dikesan: ' + builder + '\n';
md += '- Run ID: ' + runId + '\n';
md += '- Build check: ' + buildCheck + '\n';
md += '- Fail disemak: ' + fileReports.length + '\n';
md += '- Check dijalankan: ' + allChecks.length + '\n';
md += '- Ringkasan: LULUS ' + summary.LULUS + ' | GAGAL ' + summary.GAGAL + ' | AMARAN ' + summary.AMARAN + ' | DILEWATI ' + summary.DILEWATI + '\n\n';
md += '## Ringkasan semakan\n\n';
md += '| Semakan | Skop | LULUS | GAGAL | AMARAN | DILEWATI |\n| --- | --- | --- | --- | --- | --- |\n';
for (const [id, v] of byId) {
  md += '| ' + v.name + ' | ' + id + ' | ' + v.LULUS + ' | ' + v.GAGAL + ' | ' + v.AMARAN + ' | ' + v.DILEWATI + ' |\n';
}
const failed = allChecks.filter((c) => c.status === 'GAGAL' && c.findings.length);
md += '\n## Yang gagal\n\n';
if (!failed.length) md += '_Tiada check GAGAL._\n\n';
for (const c of failed) {
  md += '### ' + c.id + ' - ' + c.name + '\n\n';
  for (const f of c.findings) md += '- ' + f.file + (f.line ? ':' + f.line : '') + ' - ' + f.message + '\n';
  md += '\n';
}
md += '## Perincian setiap fail\n\n';
for (const r of fileReports) {
  md += '### ' + r.path + '\n\n';
  for (const c of r.checks) {
    md += '- **' + c.id + ' - ' + c.name + '** - ' + c.status + '\n';
    for (const f of c.findings) md += '  - baris ' + f.line + ' | ' + f.token + ' | ' + f.message + '\n';
  }
  md += '\n';
}
md += '## Semakan manual (perlu dijalankan sendiri)\n\n';
md += '- [ ] 0 console error dalam browser\n- [ ] Akaun demo berfungsi\n- [ ] Aliran utama (create/read/update) berfungsi\n- [ ] Paparan 360px tiada overflow\n';
writeFileSync(join(ROOT, 'audit-report.md'), md, 'utf8');

console.log('Audit selesai: ' + ROOT);
console.log('Builder dikesan: ' + builder + ' | Fail: ' + fileReports.length + ' | Check: ' + allChecks.length);
console.log('LULUS ' + summary.LULUS + ' | GAGAL ' + summary.GAGAL + ' | AMARAN ' + summary.AMARAN + ' | DILEWATI ' + summary.DILEWATI);
for (const c of failed) {
  console.log('\nGAGAL [' + c.id + '] ' + c.name);
  for (const f of c.findings) console.log('  - ' + f.file + (f.line ? ':' + f.line : '') + ' - ' + f.message);
}
