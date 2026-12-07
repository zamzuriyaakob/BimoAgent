/**
 * Ujian regression untuk bz-bimo-005-audit.
 *
 * Jalankan: node tests/run-tests.mjs
 *
 * Setiap fixture dibina ke folder sementara, audit dijalankan atasnya, dan
 * status setiap semakan dibandingkan dengan jangkaan. Keluar code 0 = semua
 * lulus, 1 = ada yang gagal.
 */
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { FIXTURES } from './fixtures.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, '..', 'scripts', 'audit-project.mjs');
const SCAN_SCRIPT = join(HERE, '..', '..', 'bz-bimo-addmodule', 'scripts', 'scope-scan.mjs');
const CHECK_SCRIPT = join(HERE, '..', '..', 'bz-bimo-addmodule', 'scripts', 'scope-check.mjs');
const VER_SCRIPT = join(HERE, '..', '..', 'bz-bimo-documenter', 'scripts', 'version-track.mjs');
const CONTINUE_SCRIPT = join(HERE, '..', '..', 'bz-bimo-continue', 'scripts', 'scan-projects.mjs');

const RANK = { GAGAL: 3, AMARAN: 2, DILEWATI: 1, LULUS: 0 };
const worst = (list) => list.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'LULUS');

function aggStatus(rep, id) {
  const pc = rep.projectChecks.filter((c) => c.id === id);
  if (pc.length) return worst(pc.map((c) => c.status));
  const fc = rep.files.flatMap((f) => f.checks.filter((c) => c.id === id));
  if (fc.length) return worst(fc.map((c) => c.status));
  return 'TIADA';
}

const work = mkdtempSync(join(tmpdir(), 'bz-audit-test-'));
let passed = 0;
let failed = 0;
const problems = [];

for (const fx of FIXTURES) {
  const dir = join(work, fx.name);
  fx.build(dir);
  const r = spawnSync(process.execPath, [SCRIPT, dir, '--no-build'], { encoding: 'utf8', timeout: 180000 });
  const rp = join(dir, 'audit-report.json');
  if (!existsSync(rp)) {
    failed++;
    problems.push(fx.name + ': audit-report.json tak wujud (exit ' + r.status + ')');
    console.log('FAIL  ' + fx.name + '  (audit tak hasilkan report)');
    continue;
  }
  const rep = JSON.parse(readFileSync(rp, 'utf8'));
  const errs = [];
  if (rep.builder !== fx.builder) errs.push('builder = ' + rep.builder + ', jangka ' + fx.builder);
  for (const [id, expected] of Object.entries(fx.expect)) {
    const actual = aggStatus(rep, id);
    if (actual !== expected) errs.push(id + ' = ' + actual + ', jangka ' + expected);
  }
  if (errs.length) {
    failed++;
    problems.push(fx.name + ': ' + errs.join(' | '));
    console.log('FAIL  ' + fx.name);
    for (const e of errs) console.log('        - ' + e);
  } else {
    passed++;
    console.log('PASS  ' + fx.name + '  (builder ' + rep.builder + ', LULUS ' + rep.summary.LULUS + ' / GAGAL ' + rep.summary.GAGAL + ')');
  }
}

/* ---------- Ujian regression scope-scan.mjs & scope-check.mjs ---------- */
if (existsSync(SCAN_SCRIPT) && existsSync(CHECK_SCRIPT)) {
  const postDir = join(work, 'good-post');
  const baseJson = join(postDir, 'addmodule-baseline.json');
  writeFileSync(join(postDir, 'app', 'worker', 'src', 'chip.js'),
    "const url = 'https://gate.chip-in.asia/api/v1/purchases/';\n", 'utf8');
  spawnSync(process.execPath, [SCAN_SCRIPT, postDir, '--json', baseJson], { encoding: 'utf8', timeout: 60000 });
  const base = existsSync(baseJson) ? JSON.parse(readFileSync(baseJson, 'utf8')) : {};
  const scanErrs = [];
  if (!base.database || base.database.bindingMode !== 'hyperdrive') {
    scanErrs.push('bindingMode = ' + (base.database && base.database.bindingMode) + ', jangka hyperdrive');
  }
  if (!base.payment || !/CHIP/i.test(base.payment.value)) {
    scanErrs.push('payment = ' + (base.payment && base.payment.value) + ', jangka CHIP');
  }

  // Case 1: DALAM_SKOP (Postgres + Cloudflare Workers)
  const specOk = join(postDir, 'spec-ok.json');
  writeFileSync(specOk, JSON.stringify({
    moduleName: 'Laporan Jualan',
    requestedHosting: 'Cloudflare Workers',
    requestedDatabase: 'PostgreSQL',
    requestedDbBinding: 'hyperdrive',
  }), 'utf8');
  const rOk = spawnSync(process.execPath, [CHECK_SCRIPT, baseJson, specOk], { encoding: 'utf8', timeout: 30000 });
  if (rOk.status !== 0 || !/"DALAM_SKOP":\s*[1-9]/.test(rOk.stdout || '')) {
    scanErrs.push('spec-ok exit=' + rOk.status + ' atau counts.DALAM_SKOP=0');
  }

  // Case 2: LUAR_SKOP (Cloudflare Workers -> Cloudflare Pages)
  const specPages = join(postDir, 'spec-pages.json');
  writeFileSync(specPages, JSON.stringify({
    moduleName: 'Tukar Pages',
    requestedHosting: 'Cloudflare Pages',
  }), 'utf8');
  const rPages = spawnSync(process.execPath, [CHECK_SCRIPT, baseJson, specPages], { encoding: 'utf8', timeout: 30000 });
  if (rPages.status !== 1) {
    scanErrs.push('spec-pages (Workers -> Pages) exit=' + rPages.status + ', jangka 1 (LUAR_SKOP)');
  }

  if (scanErrs.length) {
    failed++;
    problems.push('addmodule-scope: ' + scanErrs.join(' | '));
    console.log('FAIL  addmodule-scope');
    for (const e of scanErrs) console.log('        - ' + e);
  } else {
    passed++;
    console.log('PASS  addmodule-scope  (scope-scan bindingMode=hyperdrive + CHIP + scope-check DALAM_SKOP/LUAR_SKOP)');
  }
}

/* ---------- Ujian regression version-track.mjs (Zero-Git Versioning & mp_XXX) ---------- */
if (existsSync(VER_SCRIPT)) {
  const cfDir = join(work, 'good-cf');
  const verErrs = [];

  // 0) Deploy pertama pada projek asal -> auto-cipta version.json (v1.0.0, nextMpSeq: 2) + mp_001_initial-deploy.md (termasuk pending items)
  const rFirstDep = spawnSync(process.execPath, [
    VER_SCRIPT, 'mark-deployed', cfDir, '--url', 'https://initial.workers.dev', '--pending', 'Semak cetakan resit thermal; Tambah logo rasmi',
  ], { encoding: 'utf8', timeout: 30000 });
  let jFirstDep = {};
  try { jFirstDep = JSON.parse(rFirstDep.stdout || '{}'); } catch { jFirstDep = {}; }
  if (!jFirstDep.ok || jFirstDep.currentVersion !== '1.0.0' || jFirstDep.nextMpSeq !== 2 || jFirstDep.updatedMp !== 'mp_001_initial-deploy.md') {
    verErrs.push('first-deploy mp_001 salah: ' + JSON.stringify(jFirstDep));
  }
  const mp001Path = join(cfDir, 'mp_001_initial-deploy.md');
  if (!existsSync(mp001Path) || !/Semak cetakan resit thermal/.test(readFileSync(mp001Path, 'utf8'))) {
    verErrs.push('mp_001_initial-deploy.md tidak wujud atau pending item tiada');
  }

  // 1) Panggilan pertama addmodule (--type module -> sambung mp_002, 1.0.0 ke 1.1.0, SystemFlow_v1.1.0_...)
  const rInit1 = spawnSync(process.execPath, [
    VER_SCRIPT, 'init', cfDir, '--type', 'module', '--slug', 'laporan-jualan', '--title', 'Laporan Jualan',
  ], { encoding: 'utf8', timeout: 30000 });
  let jInit1 = {};
  try { jInit1 = JSON.parse(rInit1.stdout || '{}'); } catch { jInit1 = {}; }
  if (jInit1.previousVersion !== '1.0.0' || jInit1.targetVersion !== '1.1.0') {
    verErrs.push('init1 versi=' + jInit1.previousVersion + '->' + jInit1.targetVersion + ', jangka 1.0.0->1.1.0');
  }
  if (jInit1.mpFile !== 'mp_002_laporan-jualan.md' || jInit1.flowFile !== 'SystemFlow_v1.1.0_laporan-jualan.html') {
    verErrs.push('init1 fail=' + jInit1.mpFile + ' / ' + jInit1.flowFile + ', jangka mp_002_laporan-jualan.md');
  }

  // Simulasi tambah fail SystemFlow_v1.1.0_laporan-jualan.html + ubah schema.sql (tanpa sentuh PRD.md / SystemFlow.html)
  writeFileSync(join(cfDir, 'SystemFlow_v1.1.0_laporan-jualan.html'), '<html><body>Flow v1.1.0</body></html>\n', 'utf8');
  writeFileSync(join(cfDir, 'schema.sql'), readFileSync(join(cfDir, 'schema.sql'), 'utf8') + '\n-- jadual baru\n', 'utf8');

  // 2) Finalize mp_002 -> sahkan SHA-256 diff tanpa Git
  const rFin1 = spawnSync(process.execPath, [VER_SCRIPT, 'finalize', cfDir], { encoding: 'utf8', timeout: 30000 });
  let jFin1 = {};
  try { jFin1 = JSON.parse(rFin1.stdout || '{}'); } catch { jFin1 = {}; }
  if (!jFin1.ok || jFin1.newVersion !== '1.1.0' || !jFin1.prdUntouched || !jFin1.origFlowUntouched) {
    verErrs.push('finalize1 gagal: ' + JSON.stringify(jFin1));
  }
  if (!Array.isArray(jFin1.added) || !jFin1.added.some((a) => a.file === 'SystemFlow_v1.1.0_laporan-jualan.html')) {
    verErrs.push('finalize1 tak kesan fail baharu SystemFlow_v1.1.0_laporan-jualan.html');
  }
  if (!Array.isArray(jFin1.modified) || !jFin1.modified.some((m) => m.file === 'schema.sql')) {
    verErrs.push('finalize1 tak kesan perubahan schema.sql');
  }

  // 3) Mark deployed selepas mp_002
  const rDep = spawnSync(process.execPath, [VER_SCRIPT, 'mark-deployed', cfDir, '--url', 'https://demo.workers.dev'], { encoding: 'utf8', timeout: 30000 });
  const mp2Text = readFileSync(join(cfDir, 'mp_002_laporan-jualan.md'), 'utf8');
  if (rDep.status !== 0 || !/DEPLOYED_LIVE/.test(mp2Text)) {
    verErrs.push('mark-deployed tak kemas kini status DEPLOYED_LIVE dalam mp_002');
  }

  // 4) Panggilan kedua addmodule dengan slug SAMA tetapi --type ui -> 1.1.0 ke 1.1.1, mp_003, SystemFlow_v1.1.1_...
  const rInit2 = spawnSync(process.execPath, [
    VER_SCRIPT, 'init', cfDir, '--type', 'ui', '--slug', 'laporan-jualan', '--title', 'Kemaskini UI Laporan',
  ], { encoding: 'utf8', timeout: 30000 });
  let jInit2 = {};
  try { jInit2 = JSON.parse(rInit2.stdout || '{}'); } catch { jInit2 = {}; }
  if (jInit2.previousVersion !== '1.1.0' || jInit2.targetVersion !== '1.1.1' || jInit2.mpFile !== 'mp_003_laporan-jualan.md' || jInit2.flowFile !== 'SystemFlow_v1.1.1_laporan-jualan.html') {
    verErrs.push('init2 (UI +0.0.1) salah: ' + JSON.stringify(jInit2));
  }

  if (verErrs.length) {
    failed++;
    problems.push('version-track: ' + verErrs.join(' | '));
    console.log('FAIL  version-track');
    for (const e of verErrs) console.log('        - ' + e);
  } else {
    passed++;
    console.log('PASS  version-track  (deploy1 mp_001 v1.0.0 -> addmodule mp_002 v1.1.0 -> ui mp_003 v1.1.1 + SHA-256 diff)');
  }
}

/* ---------- Ujian regression scan-projects.mjs (bz-bimo-continue read-only) ---------- */
if (existsSync(CONTINUE_SCRIPT)) {
  const contErrs = [];
  const cfDir = join(work, 'good-cf');
  const postDir = join(work, 'good-post');

  // 1) list pada folder work yang mengandungi semua fixture projek
  const rList = spawnSync(process.execPath, [CONTINUE_SCRIPT, 'list', work], { encoding: 'utf8', timeout: 30000 });
  let jList = {};
  try { jList = JSON.parse(rList.stdout || '{}'); } catch { jList = {}; }
  const cfItem = (jList.projects || []).find((p) => p.slug === 'good-cf');
  if (rList.status !== 0 || !jList.ok || (jList.projectCount || 0) < 2) {
    contErrs.push('list gagal: status=' + rList.status + ' count=' + jList.projectCount);
  } else if (!cfItem || cfItem.mpCount !== 3 || cfItem.latestMpFile !== 'mp_003_laporan-jualan.md') {
    contErrs.push('list good-cf salah: ' + JSON.stringify(cfItem));
  }

  // 2) inspect pada good-cf (3 versi MP: mp_001 DEPLOYED_LIVE ada pending + mp_002 AUDITED_READY + mp_003 IN_PROGRESS)
  const rInspCf = spawnSync(process.execPath, [CONTINUE_SCRIPT, 'inspect', cfDir], { encoding: 'utf8', timeout: 30000 });
  let jInspCf = {};
  try { jInspCf = JSON.parse(rInspCf.stdout || '{}'); } catch { jInspCf = {}; }
  if (rInspCf.status !== 0 || jInspCf.mpCount !== 3) {
    contErrs.push('inspect good-cf mpCount=' + jInspCf.mpCount + ', jangka 3');
  } else {
    if (!jInspCf.latestMp || jInspCf.latestMp.file !== 'mp_003_laporan-jualan.md' || jInspCf.latestMp.status !== 'IN_PROGRESS') {
      contErrs.push('latestMp salah: ' + JSON.stringify(jInspCf.latestMp));
    }
    if (!jInspCf.hasUpholdOrPendingWork || !Array.isArray(jInspCf.latestMp?.upholdSignals) || jInspCf.latestMp.upholdSignals.length === 0) {
      contErrs.push('upholdSignals tidak dikesan pada mp_003 IN_PROGRESS');
    }
    const carryMp1 = (jInspCf.carryOverPendingFromEarlierMp || []).find((c) => c.file === 'mp_001_initial-deploy.md');
    if (!carryMp1 || !carryMp1.pendingItems.some((p) => /Semak cetakan resit thermal/.test(p.text))) {
      contErrs.push('carryOverPendingFromEarlierMp tidak mengesan pending item mp_001');
    }
    if (!Array.isArray(jInspCf.recommendedNextAgents) || jInspCf.recommendedNextAgents.length === 0) {
      contErrs.push('recommendedNextAgents kosong pada good-cf');
    }
  }

  // 3) inspect read-only pada projek tanpa MP (good-post) -> TIDAK boleh cipta version.json!
  const rInspPost = spawnSync(process.execPath, [CONTINUE_SCRIPT, 'inspect', postDir], { encoding: 'utf8', timeout: 30000 });
  let jInspPost = {};
  try { jInspPost = JSON.parse(rInspPost.stdout || '{}'); } catch { jInspPost = {}; }
  if (rInspPost.status !== 0 || jInspPost.mpCount !== 0) {
    contErrs.push('inspect good-post mpCount=' + jInspPost.mpCount + ', jangka 0');
  }
  if (existsSync(join(postDir, 'version.json')) || existsSync(join(postDir, 'mp_001_initial-deploy.md'))) {
    contErrs.push('PELANGGARAN READ-ONLY: scan-projects.mjs mencipta version.json atau mp_001');
  }
  if (!jInspPost.legacyAnalysis || !jInspPost.legacyAnalysis.stage) {
    contErrs.push('legacyAnalysis.stage kosong pada projek 0 MP');
  }

  if (contErrs.length) {
    failed++;
    problems.push('continue-scan: ' + contErrs.join(' | '));
    console.log('FAIL  continue-scan');
    for (const e of contErrs) console.log('        - ' + e);
  } else {
    passed++;
    console.log('PASS  continue-scan  (list + inspect 3 MP + carry-over pending + 0-MP read-only)');
  }
}

try { rmSync(work, { recursive: true, force: true }); } catch { /* abaikan */ }

console.log('');
console.log('=== ' + passed + ' ujian lulus (GAGAL ' + failed + ') ===');
if (problems.length) {
  console.log('');
  console.log('Masalah:');
  for (const p of problems) console.log('  - ' + p);
}
process.exit(failed ? 1 : 0);
