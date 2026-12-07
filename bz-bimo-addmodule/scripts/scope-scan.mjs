#!/usr/bin/env node
/**
 * bz-bimo-addmodule - scan projek sedia ada, hasilkan "baseline beku" untuk tambah modul.
 *
 * Usage:  node scope-scan.mjs <folder-projek> [--json <path-luar>]
 * Output: ringkasan terminal + JSON baseline (opsional).
 *
 * Skrip ini hanya MEMBACA. Ia tidak ubah apa-apa dalam projek.
 * Tiada dependency luar. Node 18+.
 */
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const args = process.argv.slice(2);
const folderArg = args.find((a) => !a.startsWith('--'));
const jsonIdx = args.indexOf('--json');
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

if (!folderArg) {
  console.error('Usage: node scope-scan.mjs <folder-projek> [--json <path>]');
  process.exit(2);
}

const ROOT = resolve(process.cwd(), folderArg);
if (!existsSync(ROOT)) {
  console.error('Folder tidak wujud: ' + ROOT);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.wrangler', 'dist', '.git', 'build', '.next', 'coverage', '.vercel', '.astro', '.mf']);
const CODE_EXT = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.jsonc', '.toml', '.sql', '.md', '.html', '.txt']);
const readSafe = (p) => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };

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
        if (st.size > 3000000) continue;
        acc.push({ path: p, name: e.name, size: st.size, rel: relative(ROOT, p).split('\\').join('/') });
      } catch { /* skip */ }
    }
  }
  return acc;
}

const allFiles = walk(ROOT);
const names = allFiles.map((f) => f.rel);
const has = (n) => names.includes(n);
const findBy = (re) => names.filter((n) => re.test(n));
const textFiles = allFiles.filter((f) => CODE_EXT.has(f.name.slice(f.name.lastIndexOf('.'))));

// ---------- Dokumen ----------
const docs = {
  stackChoice: has('Stack-Choice.md'),
  prd: has('PRD.md'),
  appFeatures: has('AppFeatures.md'),
  systemFlow: has('SystemFlow.html'),
  schema: has('schema.sql'),
  guide: has('guide.md'),
  auditReport: has('audit-report.md'),
  branding: has('Branding.md'),
};

// ---------- Stack-Choice.md ----------
const stackRaw = docs.stackChoice ? readSafe(join(ROOT, 'Stack-Choice.md')) : '';
const pickLine = (label) => {
  const re = new RegExp('^\\s*[-*]\\s*\\*{0,2}' + label + '\\*{0,2}\\s*:\\s*(.+)$', 'im');
  const m = stackRaw.match(re);
  return m ? m[1].trim() : null;
};
const stackChoice = docs.stackChoice ? {
  hosting: pickLine('Hos'),
  database: pickLine('Pangkalan data'),
  dbBinding: pickLine('Mode binding DB'),
  dbSwitcherNeeded: pickLine('Perlu DB switcher'),
  auth: pickLine('Auth'),
  storage: pickLine('Storan fail'),
  payment: pickLine('Payment') || pickLine('Bayaran'),
  builder: pickLine('Builder'),
} : null;

// ---------- Hosting ----------
const wranglerFiles = findBy(/(^|\/)wrangler(\.local)?\.(toml|jsonc?)$/);
const hasFirebase = has('app/firebase.json') || has('firebase.json');
const hasVercel = has('app/vercel.json') || has('vercel.json');
const hasNetlify = has('app/netlify.toml') || has('netlify.toml');
const hasGs = names.some((n) => n.endsWith('appsscript.json'));

let hosting = { value: 'tidak disahkan', evidence: [] };
if (wranglerFiles.length) hosting = { value: 'Cloudflare Workers', evidence: wranglerFiles };
else if (hasFirebase) hosting = { value: 'Firebase Hosting', evidence: ['firebase.json'] };
else if (hasVercel) hosting = { value: 'Vercel', evidence: ['vercel.json'] };
else if (hasNetlify) hosting = { value: 'Netlify', evidence: ['netlify.toml'] };
else if (hasGs) hosting = { value: 'Google Apps Script', evidence: ['appsscript.json'] };

// ---------- Database ----------
const schemaRaw = docs.schema ? readSafe(join(ROOT, 'schema.sql')) : '';
const wranglerRaw = wranglerFiles.map((f) => readSafe(join(ROOT, f))).join('\n');
const deployWranglerFiles = wranglerFiles.filter((f) => !/\.local\./i.test(f));
const deployWranglerRaw = deployWranglerFiles.map((f) => readSafe(join(ROOT, f))).join('\n');
const workerRaw = textFiles.filter((f) => /worker/.test(f.rel)).map((f) => readSafe(f.path)).join('\n');
const pkgRaw = readSafe(join(ROOT, 'app', 'package.json'));
let pkg = {};
try { pkg = JSON.parse(pkgRaw); } catch { pkg = {}; }
const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {});
const depsText = JSON.stringify(deps);

let codeBindingMode = null;
if (deployWranglerFiles.length) {
  codeBindingMode = /"hyperdrive"\s*:|\[\[hyperdrive\]\]/i.test(deployWranglerRaw) ? 'hyperdrive' : 'direct';
}

let database = { value: 'tidak disahkan', evidence: [], bindingMode: 'n/a' };
if (/d1_databases/i.test(wranglerRaw) || /D1Database|env\.DB/.test(workerRaw)) {
  database = { value: 'D1 (SQLite)', evidence: wranglerFiles.length ? wranglerFiles : ['worker code'], bindingMode: 'n/a' };
} else if (/ENABLE ROW LEVEL SECURITY|CREATE POLICY|auth\.uid\(\)|app\.user_id/i.test(schemaRaw)) {
  const effectiveBinding = (stackChoice && stackChoice.dbBinding) || codeBindingMode || 'tidak disahkan';
  database = { value: 'PostgreSQL', evidence: ['schema.sql'], bindingMode: effectiveBinding };
} else if (/\bCREATE TABLE\b/i.test(schemaRaw)) {
  database = { value: 'SQLite (D1-like)', evidence: ['schema.sql'], bindingMode: 'n/a' };
} else if (/firestore/i.test(depsText) || has('app/firestore.rules')) {
  database = { value: 'Firestore', evidence: ['firestore.rules'], bindingMode: 'n/a' };
} else if (/appsscript|spreadsheet/i.test(names.join(' '))) {
  database = { value: 'Google Sheets', evidence: ['appsscript.json'], bindingMode: 'n/a' };
}

// ---------- Auth / Storage / Payment ----------
const allText = textFiles.map((f) => readSafe(f.path)).join('\n');

let auth = { value: 'tidak disahkan', evidence: [] };
if (/requireAuth|requireOwner|verifyToken|JWT_SECRET|password_hash|createSession/i.test(allText)) {
  auth = { value: 'Session/token sendiri (JWT atau session cookie)', evidence: ['kod aplikasi'] };
} else if (/signInWithEmailAndPassword|firebase\/auth/i.test(allText)) {
  auth = { value: 'Firebase Auth', evidence: ['kod aplikasi'] };
} else if (/accounts\.google|google.*oauth/i.test(allText)) {
  auth = { value: 'Google Account / OAuth', evidence: ['kod aplikasi'] };
}

let storage = { value: 'tiada bucket (URL luar / tiada fail)', evidence: [] };
if (/r2_buckets|R2Bucket|R2_BUCKET/i.test(wranglerRaw + allText)) {
  storage = { value: 'Cloudflare R2', evidence: ['wrangler config'] };
} else if (/getDownloadURL|firebase\/storage/i.test(allText)) {
  storage = { value: 'Firebase Storage', evidence: ['kod aplikasi'] };
} else if (/drive\.google/i.test(allText)) {
  storage = { value: 'Google Drive', evidence: ['kod aplikasi'] };
}

let payment = {
  value: (stackChoice && stackChoice.payment) ? stackChoice.payment : 'tiada',
  evidence: (stackChoice && stackChoice.payment) ? ['Stack-Choice.md'] : [],
};
if (/chip-in\.asia|CHIP_SECRET_KEY|CHIP_BRAND_ID|\/webhooks\/chip|chip\.com|chipasia|crossborder|merchant_id/i.test(allText)) {
  payment = { value: 'CHIP (FPX / kad / e-wallet)', evidence: ['kod aplikasi'] };
}

// ---------- Tables / Routes / Roles ----------
const tables = [...new Set((schemaRaw.matchAll(/CREATE TABLE(?: IF NOT EXISTS)?\s+["'\x60]?([A-Za-z0-9_]+)/gi) || []).map((m) => m[1]))];

const routeFiles = textFiles.filter((f) => /worker|api/.test(f.rel) && /\.(js|mjs|cjs|ts)$/.test(f.name));
const routeSrc = routeFiles.map((f) => readSafe(f.path)).join('\n');
const routes = [...new Set((routeSrc.matchAll(/["'\x60](\/api\/[A-Za-z0-9_:\-\/{}]*)["'\x60]/g) || []).map((m) => m[1]))].sort();

const roleSrc = schemaRaw + '\n' + allText;
const roles = [...new Set((roleSrc.matchAll(/role\s*(?:=|IN\s*\(|:)\s*["'\x60]?([a-z_]+)/gi) || []).map((m) => m[1]))]
  .filter((r) => !['users', 'table', 'column', 'index', 'constraint', 'null', 'not', 'me', 'id', 'uuid', 'true', 'false', 'text', 'integer', 'string'].includes(r.toLowerCase()));

// ---------- Layers ----------
const layerPatterns = {
  ui: /^(app\/)?src\/pages\//,
  components: /^(app\/)?src\/components\//,
  apiClient: /^(app\/)?src\/lib\/api\./,
  authContext: /^(app\/)?src\/(contexts?\/)?[Aa]uth/,
  worker: /worker\/index\.(js|mjs|cjs)$|worker\/src\/index\.(js|mjs|cjs)$/,
  routesDir: /worker\/src\/routes\//,
  authBackend: /worker\/src\/auth\./,
  dbLayer: /worker\/src\/db\./,
  configDeploy: /wrangler\.(toml|jsonc)$/,
  configDev: /wrangler\.local\.jsonc$/,
};
const layers = {};
for (const [key, re] of Object.entries(layerPatterns)) {
  const found = findBy(re);
  if (found.length) layers[key] = found.slice(0, 6);
}
const routeStyle = layers.routesDir ? 'fail berasingan di worker/src/routes/' : 'route dalam fail worker';

// ---------- Sistem Versi & Master Progress (mp_XXX) ----------
const existingFlows = findBy(/^SystemFlow(_.*)?\.html$/i);
const existingMpFiles = findBy(/^mp_\d{3}_.*\.md$/i);
const defaultNextSeq = existingMpFiles.length === 0 ? 2 : (existingMpFiles.length + 1);
let verInfo = {
  exists: has('version.json'),
  currentVersion: '1.0.0',
  isFirstTimeAddModule: !has('version.json') && existingMpFiles.length <= 1,
  nextMpSeq: defaultNextSeq,
  nextMpPrefix: 'mp_' + String(defaultNextSeq).padStart(3, '0'),
  nextUiVersion: '1.0.1',
  nextModuleVersion: '1.1.0',
  existingFlows,
  existingMpFiles,
};
if (has('version.json')) {
  try {
    const vj = JSON.parse(readSafe(join(ROOT, 'version.json')));
    const cv = String(vj.currentVersion || '1.0.0').replace(/^v/i, '');
    const pts = cv.split('.').map((n) => parseInt(n, 10) || 0);
    while (pts.length < 3) pts.push(0);
    const seq = Math.max(2, Number(vj.nextMpSeq) || (existingMpFiles.length + 1));
    verInfo = {
      exists: true,
      currentVersion: cv,
      isFirstTimeAddModule: seq === 2,
      nextMpSeq: seq,
      nextMpPrefix: 'mp_' + String(seq).padStart(3, '0'),
      nextUiVersion: `${pts[0]}.${pts[1]}.${pts[2] + 1}`,
      nextModuleVersion: `${pts[0]}.${pts[1] + 1}.0`,
      existingFlows,
      existingMpFiles,
    };
  } catch { /* guna default */ }
}

const notes = [];
if (!docs.stackChoice) notes.push('Stack-Choice.md tiada - baseline hos/DB/auth dari scan kod sahaja, tandakan "tidak disahkan".');
if (!docs.schema) notes.push('schema.sql tiada - senarai jadual kosong, struktur tidak dapat disahkan.');
if (verInfo.isFirstTimeAddModule) {
  notes.push('Kali pertama bz-bimo-addmodule dipanggil: sistem versi akan dimulakan pada v1.0.0 (Baseline) -> perubahan UI/UX jadi v1.0.1 (+0.0.1) atau modul baharu jadi v1.1.0 (+0.1.0) dalam ' + verInfo.nextMpPrefix + '_<slug>.md.');
}
if (docs.auditReport) {
  const ar = readSafe(join(ROOT, 'audit-report.md'));
  const gagal = (ar.match(/GAGAL/g) || []).length;
  if (gagal) notes.push('audit-report.md ada ' + gagal + ' isu GAGAL - sahkan sama ada masih belum dibaiki sebelum tambah modul.');
}
if (stackChoice && stackChoice.dbBinding && database.value === 'PostgreSQL' && codeBindingMode && codeBindingMode !== stackChoice.dbBinding.toLowerCase()) {
  notes.push('Mod binding dalam Stack-Choice.md (' + stackChoice.dbBinding + ') berbeza dengan dikesan dalam wrangler.jsonc (' + codeBindingMode + ') - ikut Stack-Choice.md dan nyatakan percanggahan.');
}

const baseline = {
  generatedBy: 'bz-bimo-addmodule/scripts/scope-scan.mjs',
  project: ROOT,
  scannedAt: new Date().toISOString(),
  version: verInfo,
  documents: docs,
  hosting,
  database,
  auth,
  storage,
  payment,
  stackChoice,
  counts: { tables: tables.length, routes: routes.length, roles: roles.length },
  tables,
  routes,
  roles,
  layers,
  routeStyle,
  notes,
};

if (jsonOut) {
  const outPath = resolve(process.cwd(), jsonOut);
  writeFileSync(outPath, JSON.stringify(baseline, null, 2), 'utf8');
  console.log('JSON baseline ditulis: ' + outPath);
}

console.log('');
console.log('=== BASELINE PROJEK: ' + ROOT);
console.log('  Versi      : v' + verInfo.currentVersion + (verInfo.isFirstTimeAddModule ? ' (Kali pertama -> auto-init Baseline v1.0.0)' : '') + ' | Seterusnya: ' + verInfo.nextMpPrefix + ' (UI/UX -> v' + verInfo.nextUiVersion + ' | Modul -> v' + verInfo.nextModuleVersion + ')');
console.log('  Hos        : ' + hosting.value);
console.log('  DB         : ' + database.value + (database.bindingMode && database.bindingMode !== 'n/a' ? '  (binding: ' + database.bindingMode + ')' : ''));
console.log('  Auth       : ' + auth.value);
console.log('  Storan     : ' + storage.value);
console.log('  Payment    : ' + payment.value);
console.log('  Builder    : ' + ((stackChoice && stackChoice.builder) || 'tidak disahkan'));
console.log('  Dokumen    : ' + (Object.entries(docs).filter(([, v]) => v).map(([k]) => k).join(', ') || 'tiada'));
console.log('  Jadual     : ' + tables.length + (tables.length ? ' -> ' + tables.join(', ') : ''));
console.log('  Route API  : ' + routes.length);
console.log('  Peranan    : ' + roles.length + (roles.length ? ' -> ' + roles.join(', ') : ''));
console.log('  Lapisan    : ' + Object.keys(layers).join(', '));
console.log('  Route style: ' + routeStyle);
if (notes.length) {
  console.log('');
  console.log('  NOTA:');
  notes.forEach((n) => console.log('   - ' + n));
}
console.log('');
console.log('Langkah seterusnya: baca Stack-Choice.md + PRD.md + schema.sql, semak audit-report, baru tanya soalan modul.');
