#!/usr/bin/env node
/**
 * bz-bimo-documenter - Pengurus Versi, Master Progress (mp_XXX_<slug>.md) &
 * Pengesan Final Modification Tanpa Git (Pure Node.js SHA-256 Snapshot).
 *
 * Subcommands:
 *   1) Mulakan / Sedia Pelan Modul (Fasa 5):
 *      node version-track.mjs init <folder-projek> --type <module|ui> --slug <slug-perubahan> [--title "<Tajuk>"]
 *      - Jika version.json belum wujud, cipta Baseline v1.0.0 dahulu.
 *      - Kira versi sasaran:
 *          --type ui     -> +0.0.1 (contoh: 1.0.0 -> 1.0.1, 1.1.0 -> 1.1.1)
 *          --type module -> +0.1.0 (contoh: 1.0.0 -> 1.1.0, 1.1.1 -> 1.2.0)
 *      - Jana nama fail unik:
 *          Master Progress : mp_001_<slug>.md
 *          SystemFlow Baru : SystemFlow_v<versi>_<slug>.html (elak timpa slug lama)
 *      - Ambil snapshot SHA-256 sebelum edit (preEditSnapshot).
 *
 *   2) Muktamadkan Final Modification Selepas Kod & Audit (Fasa 7):
 *      node version-track.mjs finalize <folder-projek>
 *      - Bandingkan fail semasa dengan preEditSnapshot (SHA-256 + kiraan baris).
 *      - Sahkan PRD.md dan SystemFlow.html asal TIDAK disentuh.
 *      - Tulis seksyen "Rekod Final Modification (Disahkan SHA-256)" ke dalam mp_XXX_<slug>.md.
 *      - Tukar status mp_XXX_<slug>.md kepada AUDITED_READY dan naikkan currentVersion dalam version.json.
 *
 *   3) Jana DEPLOY-MANUAL.md (arahan deploy salin-tampal untuk terminal luar chat):
 *      node version-track.mjs deploy-guide <folder-projek> [--url <live-url>]
 *      - Dijana juga SECARA AUTOMATIK oleh finalize dan mark-deployed.
 *
 *   4) Tandakan Sudah Deploy (Fasa Deploy / bz-bimo-006-deploy):
 *      node version-track.mjs mark-deployed <folder-projek> [--url <live-url>]
 *      - Kemas kini mp_XXX_<slug>.md terkini dan version.json kepada DEPLOYED_LIVE.
 *
 * Tiada kebergantungan Git atau npm luar. Node 18+.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { writeDeployManual } from './deploy-guide.mjs';

const args = process.argv.slice(2);
const cmd = args[0];
const folderArg = args[1];

if (!cmd || !folderArg || !['init', 'finalize', 'mark-deployed', 'status', 'deploy-guide'].includes(cmd)) {
  console.error('Usage:');
  console.error('  node version-track.mjs init <folder-projek> --type <module|ui> --slug <slug> [--title "<Tajuk>"]');
  console.error('  node version-track.mjs finalize <folder-projek>');
  console.error('  node version-track.mjs mark-deployed <folder-projek> [--url <live-url>]');
  console.error('  node version-track.mjs status <folder-projek>');
  console.error('  node version-track.mjs deploy-guide <folder-projek> [--url <live-url>]   (jana DEPLOY-MANUAL.md salin-tampal)');
  process.exit(2);
}

const ROOT = resolve(process.cwd(), folderArg);
if (!existsSync(ROOT)) {
  console.error('Folder projek tidak wujud: ' + ROOT);
  process.exit(2);
}

const getOpt = (flag, def = null) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
};

const SKIP_DIRS = new Set(['node_modules', '.wrangler', 'dist', '.git', 'build', '.next', 'coverage', '.vercel', '.astro', '.mf']);
const IGNORE_SNAPSHOT_FILES = (rel) =>
  rel === 'version.json' ||
  rel === 'audit-report.json' ||
  rel === 'audit-report.md' ||
  rel === 'addmodule-baseline.json' ||
  rel === 'addmodule-spec.json' ||
  rel === 'DEPLOY-MANUAL.md' ||
  /^mp_\d{3}_.*\.md$/i.test(rel);

function takeSnapshot(rootDir) {
  const snap = {};
  function walk(dir) {
    let entries = [];
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        walk(p);
      } else {
        try {
          const st = statSync(p);
          if (st.size > 3_000_000) continue;
          const rel = relative(rootDir, p).split('\\').join('/');
          if (IGNORE_SNAPSHOT_FILES(rel)) continue;
          const buf = readFileSync(p);
          const sha256 = createHash('sha256').update(buf).digest('hex');
          const text = buf.toString('utf8');
          const lines = text.includes('\u0000') ? null : text.split(/\r?\n/).length;
          snap[rel] = { sha256, lines, size: st.size };
        } catch { /* abaikan */ }
      }
    }
  }
  walk(rootDir);
  return snap;
}

function diffSnapshots(before = {}, after = {}) {
  const added = [];
  const modified = [];
  const deleted = [];
  let unchangedCount = 0;

  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const k of [...allKeys].sort()) {
    const b = before[k];
    const a = after[k];
    if (!b && a) {
      added.push({ file: k, lines: a.lines, size: a.size });
    } else if (b && !a) {
      deleted.push({ file: k, linesBefore: b.lines });
    } else if (b && a) {
      if (b.sha256 !== a.sha256) {
        const delta = (a.lines != null && b.lines != null) ? (a.lines - b.lines) : null;
        modified.push({ file: k, linesBefore: b.lines, linesAfter: a.lines, delta });
      } else {
        unchangedCount++;
      }
    }
  }
  return { added, modified, deleted, unchangedCount };
}

function bumpVersion(verStr, changeType) {
  const parts = String(verStr || '1.0.0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);
  const [maj, min, pat] = parts;
  const t = String(changeType || 'module').toLowerCase();
  if (t === 'ui' || t === 'uix' || t === 'patch' || t === 'fix') {
    return `${maj}.${min}.${pat + 1}`;
  }
  return `${maj}.${min + 1}.0`;
}

function sanitizeSlug(raw) {
  return String(raw || 'modul-baharu')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'modul-baharu';
}

const verPath = join(ROOT, 'version.json');

function safeDeployManual(url) {
  try { return writeDeployManual(ROOT, { url }); } catch (e) { return { error: String(e && e.message || e) }; }
}

function extractAuditPendingItems() {
  const auditJsonPath = join(ROOT, 'audit-report.json');
  let auditSummary = 'BELUM_DIAUDIT';
  const pendingList = [];
  if (existsSync(auditJsonPath)) {
    try {
      const ar = JSON.parse(readFileSync(auditJsonPath, 'utf8'));
      if (ar && ar.summary) {
        auditSummary = `LULUS ${ar.summary.LULUS} | GAGAL ${ar.summary.GAGAL} | AMARAN ${ar.summary.AMARAN} | DILEWATI ${ar.summary.DILEWATI}`;
      }
      for (const pc of (ar.projectChecks || [])) {
        if (pc.status === 'AMARAN' || pc.status === 'DILEWATI') {
          for (const f of (pc.findings || [])) {
            pendingList.push(`[${pc.status} - ${pc.id}] ${f.file}: ${f.message}`);
          }
        }
      }
      for (const fr of (ar.files || [])) {
        for (const c of (fr.checks || [])) {
          if (c.status === 'AMARAN' || c.status === 'DILEWATI') {
            for (const f of (c.findings || [])) {
              pendingList.push(`[${c.status} - ${c.id}] ${f.file}${f.line ? ':' + f.line : ''}: ${f.message}`);
            }
          }
        }
      }
    } catch { /* abaikan */ }
  }
  return { auditSummary, pendingList };
}

function writeMp001File(projName, statusStr, liveUrl, timestamp, extraPending = []) {
  const mp001Name = 'mp_001_initial-deploy.md';
  const mp001Path = join(ROOT, mp001Name);
  const { auditSummary, pendingList } = extractAuditPendingItems();
  const allPending = [...extraPending, ...pendingList];
  const snapCount = Object.keys(takeSnapshot(ROOT)).length;

  const content = [
    `# Master Progress (mp_001_initial-deploy) — Deploy Pertama & Baseline Asal (v1.0.0)`,
    '',
    `- **Projek:** ${projName}`,
    `- **Jujukan Master Progress:** \`mp_001\``,
    `- **Versi:** \`v1.0.0\` (Binaan Asal Step 2 / Deploy Pertama)`,
    `- **Status Semasa:** \`${statusStr}\`${liveUrl ? ` (${liveUrl} pada ${timestamp})` : ''}`,
    `- **Status Audit (\`audit-project.mjs\`):** ${auditSummary}`,
    `- **Dokumen Rujukan Utama:** \`PRD.md\` & \`SystemFlow.html\` (\`v1.0.0\`)`,
    `- **Jumlah Fail Baseline (SHA-256 Snapshot):** ${snapCount} fail`,
    `- **Tarikh Rekod:** ${timestamp}`,
    '',
    '---',
    '',
    '## 1. Ringkasan Deploy Pertama (v1.0.0)',
    '',
    'Rekod ini diwujudkan secara automatik bagi menandakan baseline asal projek (`v1.0.0`) serta menyimpan senarai item yang masih *pending* atau berstatus amaran semasa deploy pertama dijalankan. Sebarang penambahan modul atau perubahan UI seterusnya melalui `bz-bimo-addmodule` akan disambung pada **`mp_002_<slug>.md`**.',
    '',
    '## 2. Senarai Pending Items & Amaran Semasa Deploy Pertama (Untuk Rujukan `mp_002`)',
    '',
    ...(allPending.length
      ? allPending.map((item) => `- [ ] ${item}`)
      : ['- [x] _Tiada pending item kritikal atau amaran terbuka semasa deploy pertama._']),
    '',
    '## 3. Semakan Manual Produksi',
    '',
    '- [ ] Sahkan 0 console error dalam browser pada URL live',
    '- [ ] Sahkan log masuk akaun demo & butang "Muat Data Demo" berfungsi',
    '- [ ] Sahkan aliran CRUD + Recycle Bin berfungsi pada skrin telefon (360px–430px)',
    '',
  ].join('\n');

  writeFileSync(mp001Path, content, 'utf8');
  return { mp001Name, auditSummary, pendingCount: allPending.length };
}

function ensureVersionFile() {
  if (existsSync(verPath)) {
    try {
      return { data: JSON.parse(readFileSync(verPath, 'utf8')), createdNow: false };
    } catch { /* bina semula jika rosak */ }
  }
  const initialSnap = takeSnapshot(ROOT);
  const now = new Date().toISOString();
  const projName = ROOT.split(/[\\/]/).pop();
  const { mp001Name, auditSummary, pendingCount } = writeMp001File(projName, 'BASELINE_READY', null, now, []);
  const initData = {
    project: projName,
    currentVersion: '1.0.0',
    nextMpSeq: 2,
    createdAt: now,
    baselineSnapshot: initialSnap,
    preEditSnapshot: initialSnap,
    activeMp: null,
    history: [
      {
        seq: '001',
        version: '1.0.0',
        type: 'initial-deploy',
        slug: 'initial-deploy',
        title: 'Deploy Pertama & Baseline Asal (Step 2)',
        mpFile: mp001Name,
        flowFile: 'SystemFlow.html',
        status: 'BASELINE_READY',
        auditSummary,
        pendingCount,
        timestamp: now,
      },
    ],
  };
  writeFileSync(verPath, JSON.stringify(initData, null, 2), 'utf8');
  return { data: initData, createdNow: true };
}

const { data: vData, createdNow } = ensureVersionFile();

if (cmd === 'status') {
  console.log(JSON.stringify({
    createdBaselineNow: createdNow,
    currentVersion: vData.currentVersion,
    nextMpSeq: vData.nextMpSeq,
    nextMpPrefix: 'mp_' + String(vData.nextMpSeq).padStart(3, '0'),
    nextUiVersion: bumpVersion(vData.currentVersion, 'ui'),
    nextModuleVersion: bumpVersion(vData.currentVersion, 'module'),
    activeMp: vData.activeMp || null,
    historyCount: (vData.history || []).length,
  }, null, 2));
  process.exit(0);
}

if (cmd === 'deploy-guide') {
  const r = safeDeployManual(getOpt('--url', undefined));
  console.log(JSON.stringify({ ok: !r.error, action: 'DEPLOY_MANUAL', ...r }, null, 2));
  process.exit(r.error ? 1 : 0);
}

if (cmd === 'init') {
  const rawType = getOpt('--type', 'module');
  const normType = /^(ui|uix|patch|fix)$/i.test(rawType) ? 'ui' : 'module';
  const slug = sanitizeSlug(getOpt('--slug', 'modul-baharu'));
  const title = getOpt('--title', slug.replace(/-/g, ' '));

  const seqNum = vData.activeMp && vData.activeMp.slug === slug
    ? vData.activeMp.seqNum
    : (vData.nextMpSeq || 1);
  const seqStr = String(seqNum).padStart(3, '0');
  const targetVersion = bumpVersion(vData.currentVersion, normType);
  const mpFile = `mp_${seqStr}_${slug}.md`;
  const flowFile = `SystemFlow_v${targetVersion}_${slug}.html`;

  const preSnap = takeSnapshot(ROOT);
  vData.preEditSnapshot = preSnap;
  vData.activeMp = {
    seqNum,
    seq: seqStr,
    slug,
    title,
    type: normType,
    previousVersion: vData.currentVersion,
    targetVersion,
    mpFile,
    flowFile,
    status: 'IN_PROGRESS',
    startedAt: new Date().toISOString(),
  };
  writeFileSync(verPath, JSON.stringify(vData, null, 2), 'utf8');

  const mpFullPath = join(ROOT, mpFile);
  if (!existsSync(mpFullPath)) {
    const bumpLabel = normType === 'ui' ? '+0.0.1 (Perubahan UI/UX)' : '+0.1.0 (Penambahan Modul Baharu)';
    const tpl = [
      `# Master Progress (${mpFile.replace(/\.md$/, '')}) — ${title}`,
      '',
      `- **Projek:** ${vData.project || ROOT.split(/[\\/]/).pop()}`,
      `- **Jujukan Master Progress:** \`mp_${seqStr}\``,
      `- **Jenis Perubahan:** ${bumpLabel}`,
      `- **Versi Sebelum:** \`v${vData.currentVersion}\` ➔ **Versi Sasaran:** \`v${targetVersion}\``,
      `- **Status Semasa:** \`IN_PROGRESS\``,
      `- **Fail Aliran Baharu:** \`${flowFile}\` *(PRD.md & SystemFlow.html asal dikekalkan)*`,
      `- **Tarikh Mula:** ${new Date().toISOString()}`,
      '',
      '---',
      '',
      '## 1. Ringkasan Perubahan / Modul',
      '',
      `[Nyatakan tujuan modul/perubahan "${title}", siapa pengguna sasaran, dan masalah yang diselesaikan.]`,
      '',
      '## 2. Baseline Beku (Dari `addmodule-baseline.json`)',
      '',
      '| Komponen | Nilai Beku |',
      '| :--- | :--- |',
      '| Hos | [isi dari baseline] |',
      '| Pangkalan Data | [isi dari baseline] |',
      '| Mod Binding DB | [isi dari baseline] |',
      '| Kaedah Auth | [isi dari baseline] |',
      '| Storan Fail | [isi dari baseline] |',
      '| Payment | [isi dari baseline] |',
      '',
      '## 3. Skop Perubahan (Masuk vs Ditolak)',
      '',
      '### 3.1 Dalam Skop (Dilaksanakan)',
      '- [senaraikan ciri yang dilaksanakan]',
      '',
      '### 3.2 Luar Skop / Ditolak (Jika Ada)',
      '- Tiada — semua permintaan mematuhi baseline beku.',
      '',
      '## 4. Perubahan Data (`schema.sql`)',
      '',
      '- Jadual sedia ada digunakan: [senaraikan]',
      '- Jadual / kolum baharu: [senaraikan atau tulis TIADA]',
      '',
      '## 5. Route API & Guard Auth',
      '',
      '| Method | Endpoint | Guard Auth | Peranan | Keterangan |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| GET | `/api/...` | `requireAuth` | admin | ... |',
      '',
      '## 6. Skrin UI & Reka Bentuk Mobile-First (`360px–430px`)',
      '',
      '- Fail skrin/komponen: [senaraikan]',
      '- Penyesuaian Mobile-First: [kad, bottom sheet, sticky CTA]',
      '',
      '## 7. Preview Aliran Sistem Baharu (`' + flowFile + '`)',
      '',
      '- **Rujukan Asal (Tidak Diubah):** `PRD.md` & `SystemFlow.html` (`v1.0.0`)',
      '- **Fail Aliran Versi Ini:** `' + flowFile + '` (memaparkan perbandingan visual *Asal* vs *Modul Baharu*)',
      '',
      '## 8. Senarai Fail Dirancang Untuk Diubah',
      '',
      '- `' + flowFile + '` (Baharu)',
      '- [senaraikan fail kod/skema yang dirancang]',
      '',
      '## 9. Langkah Manual Pengguna (Jika Ada)',
      '',
      '- [Contoh: jalankan migration SQL atau TIADA]',
      '',
    ].join('\n');
    writeFileSync(mpFullPath, tpl, 'utf8');
  }

  console.log(JSON.stringify({
    ok: true,
    createdBaselineNow: createdNow,
    action: 'INIT_MP',
    ...vData.activeMp,
  }, null, 2));
  process.exit(0);
}

if (cmd === 'finalize') {
  if (!vData.activeMp) {
    console.error('Tiada sesi activeMp dalam version.json. Jalankan "version-track.mjs init ..." dahulu.');
    process.exit(1);
  }
  const active = vData.activeMp;
  const afterSnap = takeSnapshot(ROOT);
  const diff = diffSnapshots(vData.preEditSnapshot || vData.baselineSnapshot || {}, afterSnap);

  // Semak sama ada PRD.md atau SystemFlow.html asal telah diubah secara tidak sengaja
  const prdTouched = diff.modified.some((m) => m.file === 'PRD.md');
  const origFlowTouched = diff.modified.some((m) => m.file === 'SystemFlow.html');
  const flowFileExists = existsSync(join(ROOT, active.flowFile));

  // Semak status audit terkini jika wujud
  let auditSummary = 'BELUM_DIAUDIT';
  const auditJsonPath = join(ROOT, 'audit-report.json');
  if (existsSync(auditJsonPath)) {
    try {
      const ar = JSON.parse(readFileSync(auditJsonPath, 'utf8'));
      if (ar && ar.summary) {
        auditSummary = `LULUS ${ar.summary.LULUS} | GAGAL ${ar.summary.GAGAL} | AMARAN ${ar.summary.AMARAN} | DILEWATI ${ar.summary.DILEWATI}`;
      }
    } catch { /* abaikan */ }
  }

  const finishedAt = new Date().toISOString();
  const mpFullPath = join(ROOT, active.mpFile);

  const modLines = [
    '',
    '---',
    '',
    `## 10. Rekod Final Modification — \`v${active.targetVersion}\` (Disahkan SHA-256 Tanpa Git)`,
    '',
    `- **Masa Selesai:** ${finishedAt}`,
    `- **Versi Dimuktamadkan:** \`v${active.previousVersion}\` ➔ **\`v${active.targetVersion}\`**`,
    `- **Status Audit (\`audit-project.mjs\`):** ${auditSummary}`,
    `- **Perlindungan Dokumen Asal:** \`PRD.md\` (${prdTouched ? '⚠️ DIUBAH - SILA REVERT' : '✅ KEKAL ASAL'}) | \`SystemFlow.html\` (${origFlowTouched ? '⚠️ DIUBAH - SILA REVERT' : '✅ KEKAL ASAL'})`,
    `- **Fail Aliran Versi Ini (\`${active.flowFile}\`):** ${flowFileExists ? '✅ WUJUD & DIMUKTAMADKAN' : '⚠️ BELUM DIWUJUDKAN - WAJIB JANA SEBELUM DEPLOY'}`,
    `- **Fail Tidak Disentuh (SHA-256 Kekal Sama):** ${diff.unchangedCount} fail`,
    '',
    `### Fail Baharu Dicipta (${diff.added.length})`,
    ...(diff.added.length
      ? diff.added.map((a) => `- \`${a.file}\` (${a.lines != null ? a.lines + ' baris' : a.size + ' bait'})`)
      : ['- _Tiada fail baharu._']),
    '',
    `### Fail Sedia Ada Diubah (${diff.modified.length})`,
    ...(diff.modified.length
      ? diff.modified.map((m) => {
          const dStr = m.delta != null ? (m.delta >= 0 ? `+${m.delta}` : `${m.delta}`) : '';
          return `- \`${m.file}\` (${m.linesBefore ?? '?'} ➔ ${m.linesAfter ?? '?'} baris${dStr ? ', ' + dStr : ''})`;
        })
      : ['- _Tiada fail sedia ada diubah._']),
    '',
  ];

  if (existsSync(mpFullPath)) {
    let mpContent = readFileSync(mpFullPath, 'utf8');
    mpContent = mpContent.replace(
      /- \*\*Status Semasa:\*\*\s*`[^`]+`/,
      '- **Status Semasa:** `AUDITED_READY`'
    );
    // Buang blok Seksyen 10 lama jika finalize dijalankan berulang kali
    mpContent = mpContent.replace(/\n---\n\n## 10\. Rekod Final Modification[\s\S]*$/, '');
    mpContent = mpContent.trimEnd() + '\n' + modLines.join('\n') + '\n';
    writeFileSync(mpFullPath, mpContent, 'utf8');
  }

  vData.currentVersion = active.targetVersion;
  vData.nextMpSeq = active.seqNum + 1;
  vData.preEditSnapshot = afterSnap;
  vData.history = Array.isArray(vData.history) ? vData.history : [];
  vData.history.push({
    seq: active.seq,
    version: active.targetVersion,
    previousVersion: active.previousVersion,
    type: active.type,
    slug: active.slug,
    title: active.title,
    mpFile: active.mpFile,
    flowFile: active.flowFile,
    status: 'AUDITED_READY',
    auditSummary,
    filesAdded: diff.added.map((a) => a.file),
    filesModified: diff.modified.map((m) => m.file),
    unchangedCount: diff.unchangedCount,
    prdUntouched: !prdTouched,
    origFlowUntouched: !origFlowTouched,
    timestamp: finishedAt,
  });
  vData.activeMp = null;
  writeFileSync(verPath, JSON.stringify(vData, null, 2), 'utf8');
  const deployManual = safeDeployManual();

  console.log(JSON.stringify({
    ok: !prdTouched && !origFlowTouched,
    deployManual,
    action: 'FINALIZE_MP',
    newVersion: vData.currentVersion,
    mpFile: active.mpFile,
    flowFile: active.flowFile,
    prdUntouched: !prdTouched,
    origFlowUntouched: !origFlowTouched,
    added: diff.added,
    modified: diff.modified,
    unchangedCount: diff.unchangedCount,
    auditSummary,
  }, null, 2));
  process.exit(prdTouched || origFlowTouched ? 1 : 0);
}

if (cmd === 'mark-deployed') {
  const liveUrl = getOpt('--url', '(URL tidak dinyatakan)');
  const pendingOpt = getOpt('--pending', '');
  const extraPending = pendingOpt
    ? pendingOpt.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean)
    : [];
  const deployedAt = new Date().toISOString();
  const hist = Array.isArray(vData.history) ? vData.history : [];
  const lastMp = [...hist].reverse().find((h) => h.mpFile);

  if (lastMp && lastMp.seq === '001' && (createdNow || lastMp.status === 'BASELINE_READY' || extraPending.length > 0)) {
    // Deploy pertama (mp_001_initial-deploy.md) -> tulis/kemas kini penuh bersama pending items
    const projName = vData.project || ROOT.split(/[\\/]/).pop();
    const { mp001Name, auditSummary, pendingCount } = writeMp001File(projName, 'DEPLOYED_LIVE', liveUrl, deployedAt, extraPending);
    lastMp.mpFile = mp001Name;
    lastMp.status = 'DEPLOYED_LIVE';
    lastMp.liveUrl = liveUrl;
    lastMp.deployedAt = deployedAt;
    lastMp.auditSummary = auditSummary;
    lastMp.pendingCount = pendingCount;
    if (!vData.nextMpSeq || vData.nextMpSeq < 2) vData.nextMpSeq = 2;
  } else if (lastMp) {
    lastMp.status = 'DEPLOYED_LIVE';
    lastMp.liveUrl = liveUrl;
    lastMp.deployedAt = deployedAt;
    const mpFullPath = join(ROOT, lastMp.mpFile);
    if (existsSync(mpFullPath)) {
      let mpContent = readFileSync(mpFullPath, 'utf8');
      mpContent = mpContent.replace(
        /- \*\*Status Semasa:\*\*\s*`[^`]+`/,
        `- **Status Semasa:** \`DEPLOYED_LIVE\` (${liveUrl} pada ${deployedAt})`
      );
      if (extraPending.length) {
        const pendBlock = '\n### Pending Items Semasa Deploy\n' + extraPending.map((p) => `- [ ] ${p}`).join('\n') + '\n';
        mpContent = mpContent.trimEnd() + '\n' + pendBlock;
      }
      writeFileSync(mpFullPath, mpContent, 'utf8');
    }
  }
  writeFileSync(verPath, JSON.stringify(vData, null, 2), 'utf8');
  const deployManual = safeDeployManual(/^https?:/i.test(liveUrl) ? liveUrl : undefined);
  console.log(JSON.stringify({
    ok: true,
    deployManual,
    action: 'MARK_DEPLOYED',
    currentVersion: vData.currentVersion,
    nextMpSeq: vData.nextMpSeq,
    updatedMp: lastMp ? lastMp.mpFile : null,
    liveUrl,
    deployedAt,
  }, null, 2));
  process.exit(0);
}
