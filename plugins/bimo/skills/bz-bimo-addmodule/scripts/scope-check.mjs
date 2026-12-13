#!/usr/bin/env node
/**
 * bz-bimo-addmodule - penentu skop deterministik untuk modul baharu.
 *
 * Usage:  node scope-check.mjs <baseline.json> <spec.json>
 *
 * spec.json (format):
 * {
 *   "moduleName": "Laporan Jualan",
 *   "requestedHosting": "Vercel",        // optional - apa yang pengguna minta
 *   "requestedDatabase": "PostgreSQL",   // optional
 *   "requestedAuth": "Google OAuth",     // optional
 *   "requestedStorage": "Firebase Storage", // optional
 *   "requestedPayment": "Stripe",        // optional
 *   "requestedDbBinding": "direct",      // optional
 *   "newTables": ["sales_reports"],      // optional
 *   "newRoles": ["auditor"],             // optional
 *   "newLibraries": ["pdfkit"],          // optional
 *   "externalIntegrations": ["twilio"],  // optional
 *   "exportFormats": ["csv", "pdf"]      // optional
 * }
 *
 * Output: JSON ke stdout + ringkasan terminal.
 * Exit code: 0 = DALAM_SKOP, 1 = ada LUAR_SKOP, 2 = ada PERLU_TINDAKAN.
 *
 * Tiada dependency luar. Node 18+.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node scope-check.mjs <baseline.json> <spec.json>');
  process.exit(2);
}

const baselinePath = resolve(process.cwd(), args[0]);
const specPath = resolve(process.cwd(), args[1]);

if (!existsSync(baselinePath)) {
  console.error('Baseline tidak wujud: ' + baselinePath + ' - jalankan scope-scan.mjs dahulu.');
  process.exit(2);
}
if (!existsSync(specPath)) {
  console.error('Spec tidak wujud: ' + specPath);
  process.exit(2);
}

const readJson = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { console.error('JSON tidak sah: ' + p + ' - ' + e.message); process.exit(2); } };

const baseline = readJson(baselinePath);
const spec = readJson(specPath);

const findings = [];
const add = (status, topic, reason, alternative) => findings.push({ status, topic, reason, alternative: alternative || null });

// ---------- Normalisasi nilai baseline ----------
const baseHost = (baseline.hosting && baseline.hosting.value) || 'tidak disahkan';
const baseDb = (baseline.database && baseline.database.value) || 'tidak disahkan';
const baseAuth = (baseline.auth && baseline.auth.value) || 'tidak disahkan';
const baseStorage = (baseline.storage && baseline.storage.value) || 'tiada bucket';
const basePayment = (baseline.payment && baseline.payment.value) || 'tiada';
const baseBinding = (baseline.database && baseline.database.bindingMode) || 'n/a';

// ---------- HOSTING ----------
const hostFamily = (s) => {
  const v = String(s || '').toLowerCase().trim();
  if (v.includes('pages')) return 'cf-pages';
  if (v.includes('worker') || v === 'cloudflare') return 'cf-workers';
  if (v.includes('firebase')) return 'firebase';
  if (v.includes('apps script') || v === 'gas') return 'gas';
  if (v.includes('vercel')) return 'vercel';
  if (v.includes('netlify')) return 'netlify';
  return v;
};
if (spec.requestedHosting) {
  const sameFamily = hostFamily(spec.requestedHosting) === hostFamily(baseHost);
  if (!sameFamily) {
    add('LUAR_SKOP', 'Hosting',
      'Permintaan "' + spec.requestedHosting + '" tidak sepadan dengan hos sedia ada "' + baseHost + '". Fail deploy (wrangler config), worker API, sesi cookie dan binding DB semuanya diasaskan pada hos asal - menukar hos bermakna menulis semula lapisan deploy dan auth.',
      'Alternatif dalam skop: tambah index DB pada kolum kerap disaring, tambah pagination, atau cache response Worker dengan TTL pendek.');
  } else {
    add('DALAM_SKOP', 'Hosting', 'Kekal atas hos sedia ada ("' + baseHost + '").');
  }
}

// ---------- DATABASE ENGINE ----------
if (spec.requestedDatabase) {
  const req = String(spec.requestedDatabase).toLowerCase();
  const base = baseDb.toLowerCase();
  const family = (s) => {
    if (s.includes('d1') || s.includes('sqlite')) return 'sql';
    if (s.includes('postgres')) return 'postgres';
    if (s.includes('firestore')) return 'doc';
    if (s.includes('sheets')) return 'sheets';
    return 'unknown';
  };
  if (family(req) !== family(base)) {
    add('LUAR_SKOP', 'Enjin pangkalan data',
      'Permintaan "' + spec.requestedDatabase + '" bukan enjin yang sama dengan "' + baseDb + '". Aksara SQL, model transaksi, RLS dan cara query berbeza total - ini bina semula projek, bukan tambah modul.',
      'Alternatif dalam skop: guna enjin sedia ada. Kalau perlu relasi complex, guna JOIN / view / index dalam enjin asal.');
  } else {
    add('DALAM_SKOP', 'Enjin pangkalan data', 'Kekal dalam keluarga enjin pangkalan data asal ("' + baseDb + '").');
  }
}

// ---------- DB BINDING ----------
if (spec.requestedDbBinding && baseBinding !== 'n/a' && baseBinding !== 'tidak disahkan') {
  if (String(spec.requestedDbBinding).toLowerCase() !== String(baseBinding).toLowerCase()) {
    add('LUAR_SKOP', 'Mod binding DB',
      'Baseline guna mod binding "' + baseBinding + '" dan permintaan mahu "' + spec.requestedDbBinding + '". Binding adalah keputusan deploy yang mengikat Worker ke satu DB - tukar bukan tambah modul.',
      'Alternatif dalam skop: guna skill bz-postgres-switcher untuk suis DB secara berperingkat, bukan tukar binding dalam modul yang sama.');
  } else {
    add('DALAM_SKOP', 'Mod binding DB', 'Kekal menggunakan mod binding "' + baseBinding + '".');
  }
}

// ---------- AUTH ----------
if (spec.requestedAuth) {
  const req = String(spec.requestedAuth).toLowerCase();
  const base = baseAuth.toLowerCase();
  const isOauth = req.includes('oauth') || req.includes('google');
  const baseOauth = base.includes('oauth') || base.includes('google');
  if (isOauth !== baseOauth) {
    add('LUAR_SKOP', 'Kaedah auth',
      'Permintaan "' + spec.requestedAuth + '" bertentangan dengan kaedah login sedia ada ("' + baseAuth + '"). Menukar kaedah auth memerlukan client secret, callback route dan strategi session baharu - rekod pengguna lama juga perlu migrasi.',
      'Alternatif dalam skop: guna session sedia ada, tambah peranan atau capability baharu dalam session tersebut.');
  } else {
    add('DALAM_SKOP', 'Kaedah auth', 'Kekal menggunakan kaedah login sedia ada ("' + baseAuth + '").');
  }
}

// ---------- STORAGE ----------
if (spec.requestedStorage) {
  const req = String(spec.requestedStorage).toLowerCase();
  const base = baseStorage.toLowerCase();
  const bucketOf = (s) => (s.includes('r2') ? 'r2' : s.includes('firebase') ? 'firebase' : s.includes('drive') ? 'drive' : s.includes('tiada') || s.includes('tidak') ? 'none' : 'other');
  if (bucketOf(req) !== bucketOf(base)) {
    add('LUAR_SKOP', 'Storan fail',
      'Permintaan "' + spec.requestedStorage + '" berbeza daripada storan sedia ada ("' + baseStorage + '"). Bucket yang berbeza bermakna URL lama mati dan perlu migrasi fail.',
      'Alternatif dalam skop: guna storan sedia ada; kalau perlu bucket tambahan dalam provider yang sama, tanya pengguna dahulu (PERLU TINDAKAN).');
  } else {
    add('DALAM_SKOP', 'Storan fail', 'Kekal menggunakan storan sedia ada ("' + baseStorage + '").');
  }
}

// ---------- PAYMENT ----------
if (spec.requestedPayment) {
  const req = String(spec.requestedPayment).toLowerCase();
  const base = basePayment.toLowerCase();
  const chip = (s) => s.includes('chip');
  if (chip(req) !== chip(base)) {
    add('PERLU_TINDAKAN', 'Payment',
      'Permintaan "' + spec.requestedPayment + '" berbeza daripada payment sedia ada ("' + basePayment + '"). Gateway payment ada signing webhook, currency dan settlement sendiri.',
      'Guna skill bz-bimo-chipasia untuk integrasi payment - jangan implement gateway dalam skill ini. Jika tiada payment langsung, COD / bank transfer (tanpa gateway) adalah DALAM SKOP.');
  }
}

// ---------- NEW TABLES ----------
if (Array.isArray(spec.newTables) && spec.newTables.length) {
  const base = baseDb.toLowerCase();
  if (base.includes('sheets')) {
    add('LUAR_SKOP', 'Jadual baharu',
      'Stack Google Sheets tiada jadual relational - modul yang perlukan jadual tidak boleh ditambah pada stack ini.',
      'Alternatif dalam skop: tambah tab/sheet baharu dengan baris tajuk di A1, atau gunakan data existing sheet dengan kolum tambahan.');
  } else if (base.includes('firestore')) {
    add('PERLU_TINDAKAN', 'Collection baharu',
      'Stack Firestore: jadual baharu bermaksud collection baharu - perlu kemas kini firestore.rules, dan tiada schema.sql untuk dikemas kini.',
      'Tambah collection + rules yang betul, dan catat dalam AddModule-Plan.md bahawa tiada fail schema.sql digunakan.');
  } else {
    add('PERLU_TINDAKAN', 'Jadual baharu',
      'Jadual baharu (' + spec.newTables.join(', ') + '): wajib ada foreign key, kolum soft delete ikut nama standard projek, seed data demo, dan index pada kolum kerap disaring. Kalau Postgres, wajib ada ENABLE ROW LEVEL SECURITY + policy ikut session GUC.',
      'Semak schema.sql projek untuk nama kolum soft delete sebenar (is_deleted atau deleted_at) dan ikut nama tu.');
  }
}

// ---------- NEW ROLES ----------
if (Array.isArray(spec.newRoles) && spec.newRoles.length) {
  const existing = Array.isArray(baseline.roles) ? baseline.roles : [];
  const baru = spec.newRoles.filter((r) => !existing.includes(String(r).toLowerCase()));
  if (baru.length) {
    add('PERLU_TINDAKAN', 'Peranan baharu',
      'Peranan baharu (' + baru.join(', ') + ') perlu ditambah ke matriks RBAC dalam PRD.md, ke policy RLS jadual berkaitan (Postgres), dan ke senarai peranan dalam kod auth.',
      'Pertimbangkan guna peranan sedia ada (' + (existing.length ? existing.join(', ') : 'tiada dikesan') + ') kalau pemisahan akses tak jelas. Peranan baharu hanya bila ada perbezaan akses yang nyata.');
  }
}

// ---------- NEW LIBRARIES ----------
if (Array.isArray(spec.newLibraries) && spec.newLibraries.length) {
  add('PERLU_TINDAKAN', 'Pustaka luar baharu',
    'Dependency baharu (' + spec.newLibraries.join(', ') + ') menambah kos dan saiz bundle - tanya pengguna dahulu.',
    'Semak dulu: standard library atau kod manual sudah cukup? Untuk CSV, tulis manual. Untuk PDF, guna library standard yang ringan.');
}

// ---------- EXTERNAL INTEGRATIONS ----------
if (Array.isArray(spec.externalIntegrations) && spec.externalIntegrations.length) {
  add('PERLU_TINDAKAN', 'Integrasi luar',
    'Integrasi luar (' + spec.externalIntegrations.join(', ') + ') memerlukan akaun provider, secret baharu dan kos berulang. Data juga mungkin tinggal di luar sistem.',
    'Tanya pengguna: adakah feature ini boleh dibuat dalam skop (contoh: hantar emel dari admin secara manual) sebelum tambah provider luar.');
}

// ---------- EXPORT FORMATS ----------
if (Array.isArray(spec.exportFormats) && spec.exportFormats.length) {
  const fmt = spec.exportFormats.map((f) => String(f).toLowerCase());
  if (fmt.includes('pdf')) {
    add('PERLU_TINDAKAN', 'Eksport PDF',
      'Eksport PDF memerlukan pustaka renderer (pdfkit / jspdf) - dependency baharu.',
      'Alternatif paling murah: eksport CSV dulu, atau render PDF dalam browser guna window.print() pada halaman yang direka khas. Tanya pengguna sebelum tambah dependency.');
  }
}

// ---------- Ringkasan ----------
const count = (s) => findings.filter((f) => f.status === s).length;
if (count('LUAR_SKOP') === 0 && count('PERLU_TINDAKAN') === 0 && count('DALAM_SKOP') === 0) {
  add('DALAM_SKOP', 'Skop modul', 'Semua keperluan modul baharu mematuhi baseline beku (' + baseHost + ' + ' + baseDb + ').');
}
const dalam = count('DALAM_SKOP');
const perlu = count('PERLU_TINDAKAN');
const luar = count('LUAR_SKOP');

const verdict = luar > 0 ? 'LUAR_SKOP' : (perlu > 0 ? 'PERLU_TINDAKAN' : 'DALAM_SKOP');

const result = {
  moduleName: spec.moduleName || '(tanpa nama)',
  verdict,
  baseline: {
    hosting: baseHost,
    database: baseDb,
    dbBinding: baseBinding,
    auth: baseAuth,
    storage: baseStorage,
    payment: basePayment,
    tables: (baseline.tables || []).length,
    routes: (baseline.routes || []).length,
    roles: baseline.roles || [],
  },
  counts: { DALAM_SKOP: dalam, PERLU_TINDAKAN: perlu, LUAR_SKOP: luar },
  findings,
  notes: baseline.notes || [],
  disclaimer: 'Skrip ini ialah lantai, bukan siling. Semak juga references/scope-guard.md secara manual.',
};

console.log(JSON.stringify(result, null, 2));
console.log('');
console.log('=== VONIS SKOP: ' + result.moduleName);
console.log('  DALAM_SKOP     : ' + dalam);
console.log('  PERLU_TINDAKAN : ' + perlu);
console.log('  LUAR_SKOP      : ' + luar);
console.log('  VERDICT        : ' + verdict);
if (findings.length) {
  console.log('');
  findings.forEach((f) => {
    console.log('  [' + f.status + '] ' + f.topic);
    console.log('    sebab      : ' + f.reason);
    if (f.alternative) console.log('    alternatif  : ' + f.alternative);
  });
}

process.exit(luar > 0 ? 1 : (perlu > 0 ? 2 : 0));
