#!/usr/bin/env node
/**
 * bz-bimo-continue — Pengimbas Projek & Master Progress (100% Read-Only).
 *
 * Subcommands:
 *   node scan-projects.mjs list <outputPRD-dir>
 *   node scan-projects.mjs inspect <project-dir>
 *
 * Skrip ini TIDAK menulis atau mengubah sebarang fail dalam folder projek
 * (termasuk tidak memanggil version-track.mjs ensureVersionFile).
 * Node.js 18+, tanpa kebergantungan npm luar.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';

const args = process.argv.slice(2);
const cmd = args[0];
const targetArg = args[1];

if (!cmd || !targetArg || !['list', 'inspect'].includes(cmd)) {
  console.error('Usage:');
  console.error('  node scan-projects.mjs list <outputPRD-dir>');
  console.error('  node scan-projects.mjs inspect <project-dir>');
  process.exit(2);
}

const TARGET_DIR = resolve(process.cwd(), targetArg);
if (!existsSync(TARGET_DIR) || !statSync(TARGET_DIR).isDirectory()) {
  console.error('Direktori tidak wujud: ' + TARGET_DIR);
  process.exit(2);
}

const MP_REGEX = /^mp_(\d{3})_(.+)\.md$/i;

function readJsonSafe(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function readTextSafe(filePath) {
  if (!existsSync(filePath)) return '';
  try {
    return readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function listMpFiles(projectDir) {
  let entries = [];
  try {
    entries = readdirSync(projectDir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries
    .filter((e) => e.isFile() && MP_REGEX.test(e.name))
    .map((e) => {
      const m = e.name.match(MP_REGEX);
      return {
        file: e.name,
        fullPath: join(projectDir, e.name),
        seq: m[1],
        seqNum: parseInt(m[1], 10),
        slug: m[2],
      };
    })
    .sort((a, b) => a.seqNum - b.seqNum || a.file.localeCompare(b.file));
}

function detectArtifacts(projectDir) {
  const isDir = (name) => {
    const p = join(projectDir, name);
    return existsSync(p) && statSync(p).isDirectory();
  };
  const isFile = (name) => {
    const p = join(projectDir, name);
    return existsSync(p) && statSync(p).isFile();
  };
  return {
    AppFeatures: isFile('AppFeatures.md'),
    Branding: isFile('Branding.md'),
    SystemFlow: isFile('SystemFlow.html'),
    StackChoice: isFile('Stack-Choice.md'),
    PRD: isFile('PRD.md'),
    schemaSql: isFile('schema.sql'),
    appDir: isDir('app'),
    codeGs: isFile('Code.gs'),
    guide: isFile('guide.md'),
    auditReportMd: isFile('audit-report.md'),
    auditReportJson: isFile('audit-report.json'),
    deployReport: isFile('deploy-report.md'),
    versionJson: isFile('version.json'),
  };
}

function parseStackChoice(projectDir) {
  const raw = readTextSafe(join(projectDir, 'Stack-Choice.md'));
  if (!raw) return null;
  const pick = (patterns) => {
    for (const re of patterns) {
      const m = raw.match(re);
      if (m && m[1]) return m[1].trim();
    }
    return null;
  };
  return {
    hos: pick([/^-\s*\*{0,2}Hos(?:\s+sasaran)?\*{0,2}\s*:\s*(.+)$/im, /^-\s*\*{0,2}Hosting\*{0,2}\s*:\s*(.+)$/im]),
    db: pick([/^-\s*\*{0,2}Pangkalan\s*data\*{0,2}\s*:\s*(.+)$/im, /^-\s*\*{0,2}Database\*{0,2}\s*:\s*(.+)$/im]),
    builder: pick([/^-\s*\*{0,2}Builder\*{0,2}\s*:\s*(.+)$/im, /^-\s*\*{0,2}Ejen\s*Step\s*2\*{0,2}\s*:\s*(.+)$/im]),
  };
}

function parseAuditSummary(projectDir) {
  const ar = readJsonSafe(join(projectDir, 'audit-report.json'));
  if (!ar || !ar.summary) return null;
  return {
    LULUS: ar.summary.LULUS ?? 0,
    GAGAL: ar.summary.GAGAL ?? 0,
    AMARAN: ar.summary.AMARAN ?? 0,
    DILEWATI: ar.summary.DILEWATI ?? 0,
  };
}

function inferLegacyStage(artifacts, auditSummary) {
  if (artifacts.deployReport) return 'DEPLOYED_NO_MP';
  if (artifacts.auditReportJson) {
    if (auditSummary && auditSummary.GAGAL > 0) return 'AUDIT_FAILED';
    return 'AUDITED_READY_FOR_DEPLOY';
  }
  if (artifacts.auditReportMd) return 'AUDITED_READY_FOR_DEPLOY';
  if (artifacts.PRD && (artifacts.appDir || artifacts.codeGs)) return 'BUILT_UNAUDITED';
  if (artifacts.StackChoice) return 'DISPATCHED_NOT_BUILT';
  if (artifacts.AppFeatures) return 'ANALYZED_NOT_DISPATCHED';
  return 'DRAFT_OR_EMPTY';
}

function extractLineValue(text, labelRegex) {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(labelRegex);
    if (m && m[1] != null) return m[1].trim();
  }
  return null;
}

function parseMpFile(projectDir, entry) {
  const raw = readTextSafe(entry.fullPath);
  const lines = raw.split(/\r?\n/);

  const headingLine = lines.find((l) => /^#\s+/.test(l));
  const title = headingLine ? headingLine.replace(/^#\s+/, '').trim() : entry.file;

  const versionDirect = extractLineValue(raw, /^-\s*\*\*Versi:\*\*\s*(.+)$/i);
  const versionPrev = extractLineValue(raw, /^-\s*\*\*Versi Sebelum:\*\*\s*(.+)$/i);
  let version = null;
  if (versionDirect) {
    const m = versionDirect.match(/`([^`]+)`/);
    version = m ? m[1] : versionDirect.split(/\s+/)[0];
  } else if (versionPrev) {
    const sasaranMatch = versionPrev.match(/Versi Sasaran:\*\*\s*`([^`]+)`/i);
    const matches = [...versionPrev.matchAll(/`(v?[\d.]+)`/gi)];
    if (sasaranMatch) version = sasaranMatch[1];
    else if (matches.length) version = matches[matches.length - 1][1];
  }

  const changeType = extractLineValue(raw, /^-\s*\*\*Jenis Perubahan:\*\*\s*(.+)$/i);
  const statusRaw = extractLineValue(raw, /^-\s*\*\*Status Semasa:\*\*\s*(.+)$/i);
  let status = 'UNKNOWN';
  if (statusRaw) {
    const m = statusRaw.match(/`([^`]+)`/);
    status = m ? m[1].trim() : statusRaw.split(/\s+/)[0].trim();
  }

  const flowRaw = extractLineValue(raw, /^-\s*\*\*Fail Aliran Baharu:\*\*\s*(.+)$/i);
  let flowFile = null;
  if (flowRaw) {
    const m = flowRaw.match(/`(SystemFlow[^`]*\.html)`/i);
    if (m) flowFile = m[1];
  } else if (entry.seqNum === 1) {
    flowFile = 'SystemFlow.html';
  }
  const flowFileExists = flowFile ? existsSync(join(projectDir, flowFile)) : false;

  const auditSummary = extractLineValue(raw, /^-\s*\*\*Status Audit[^:]*:\*\*\s*(.+)$/i);
  const date =
    extractLineValue(raw, /^-\s*\*\*Tarikh Rekod:\*\*\s*(.+)$/i) ||
    extractLineValue(raw, /^-\s*\*\*Tarikh Mula:\*\*\s*(.+)$/i);

  // Imbas seksyen untuk completedItems, pendingItems, manualSteps & hasFinalModification
  const completedItems = [];
  const pendingItems = [];
  const manualSteps = [];
  let currentSection = 'Umum';
  let inManualSection = false;
  let hasFinalModification = false;

  for (const line of lines) {
    const secMatch = line.match(/^##\s+(.+)$/);
    if (secMatch) {
      currentSection = secMatch[1].trim();
      inManualSection = /^##\s+9\.\s+Langkah Manual Pengguna/i.test(line);
      if (/^##\s+10\.\s+Rekod Final Modification/i.test(line)) {
        hasFinalModification = true;
      }
      continue;
    }

    const doneM = line.match(/^\s*-\s*\[[xX]\]\s+(.+)$/);
    if (doneM) {
      completedItems.push({ section: currentSection, text: doneM[1].trim() });
      continue;
    }

    const pendM = line.match(/^\s*-\s*\[\s\]\s+(.+)$/);
    if (pendM) {
      pendingItems.push({ section: currentSection, text: pendM[1].trim() });
      continue;
    }

    if (inManualSection) {
      const bulletM = line.match(/^\s*-\s+(.+)$/);
      if (bulletM) {
        const val = bulletM[1].trim();
        const isPlaceholder = /^\[Contoh:/i.test(val);
        const isNone = /^(tiada|none|-)\b/i.test(val);
        if (val && !isPlaceholder && !isNone) {
          manualSteps.push(val);
        }
      }
    }
  }

  let finalModification = null;
  if (hasFinalModification) {
    const sec10Start = raw.search(/^##\s+10\.\s+Rekod Final Modification/im);
    const sec10Text = sec10Start >= 0 ? raw.slice(sec10Start) : '';
    const addedMatch = sec10Text.match(/^###\s+Fail Baharu Dicipta\s*\((\d+)\)/im);
    const modMatch = sec10Text.match(/^###\s+Fail Sedia Ada Diubah\s*\((\d+)\)/im);
    const prdWarn = /`PRD\.md`\s*\([^)]*DIUBAH/i.test(sec10Text);
    const origFlowWarn = /`SystemFlow\.html`\s*\([^)]*DIUBAH/i.test(sec10Text);
    const flowMissingWarn = /BELUM DIWUJUDKAN/i.test(sec10Text);
    finalModification = {
      prdUntouched: !prdWarn,
      origFlowUntouched: !origFlowWarn,
      flowFinalized: !flowMissingWarn,
      addedCount: addedMatch ? parseInt(addedMatch[1], 10) : 0,
      modifiedCount: modMatch ? parseInt(modMatch[1], 10) : 0,
    };
  }

  // Kesan uphold signals
  const upholdSignals = [];
  if (status === 'IN_PROGRESS') {
    upholdSignals.push('Status MP masih IN_PROGRESS (kerja belum muktamad / belum finalize).');
  } else if (status === 'AUDITED_READY') {
    upholdSignals.push('Status AUDITED_READY (sudah siap audit tetapi belum deploy live ke produksi).');
  } else if (status === 'BASELINE_READY') {
    upholdSignals.push('Status BASELINE_READY (baseline sedia tetapi belum deploy live).');
  }

  if (flowFile && !flowFileExists) {
    upholdSignals.push(`Fail aliran ${flowFile} belum diwujudkan.`);
  }
  if (entry.seqNum >= 2 && !hasFinalModification) {
    upholdSignals.push('Seksyen Rekod Final Modification (version-track.mjs finalize) belum dijalankan.');
  }
  if (finalModification) {
    if (!finalModification.prdUntouched) {
      upholdSignals.push('AMARAN: PRD.md asal terkesan diubah — perlu semakan/revert.');
    }
    if (!finalModification.origFlowUntouched) {
      upholdSignals.push('AMARAN: SystemFlow.html asal terkesan diubah — perlu semakan/revert.');
    }
    if (!finalModification.flowFinalized) {
      upholdSignals.push(`Fail ${flowFile || 'SystemFlow_v*'} belum wujud semasa finalize.`);
    }
  }

  if (/\[(isi dari baseline|senaraikan|Contoh:|Nyatakan tujuan|nama projek|tarikh)/i.test(raw)) {
    upholdSignals.push('Terdapat templat placeholder yang belum diisi sepenuhnya dalam dokumen MP.');
  }

  for (const line of lines) {
    if (/^\s*[-*]\s+/.test(line) && /(\buphold\b|\bon[- ]?hold\b|\btertangguh\b|\bblocked\b|\bTODO\b|\bFIXME\b)/i.test(line)) {
      upholdSignals.push(`Penanda kerja tertangguh dikesan: ${line.trim()}`);
    }
  }

  return {
    file: entry.file,
    fullPath: entry.fullPath,
    seq: entry.seq,
    seqNum: entry.seqNum,
    slug: entry.slug,
    title,
    version,
    changeType,
    status,
    statusRaw,
    flowFile,
    flowFileExists,
    auditSummary,
    date,
    completedItems,
    pendingItems,
    manualSteps,
    hasFinalModification,
    finalModification,
    upholdSignals,
  };
}

function getLastUpdatedIso(projectDir, mpEntries) {
  let maxMs = 0;
  try {
    const dirStat = statSync(projectDir);
    if (dirStat.mtimeMs > maxMs) maxMs = dirStat.mtimeMs;
    const entries = readdirSync(projectDir, { withFileTypes: true });
    for (const e of entries) {
      if (e.isFile()) {
        const ms = statSync(join(projectDir, e.name)).mtimeMs;
        if (ms > maxMs) maxMs = ms;
      }
    }
  } catch { /* abaikan */ }
  for (const m of mpEntries) {
    try {
      const ms = statSync(m.fullPath).mtimeMs;
      if (ms > maxMs) maxMs = ms;
    } catch { /* abaikan */ }
  }
  return maxMs ? new Date(maxMs).toISOString() : null;
}

function recommendNextAgents(mpCount, latestMp, hasCarryOver, legacyAnalysis) {
  const recs = [];
  if (mpCount > 0 && latestMp) {
    if (latestMp.status === 'IN_PROGRESS') {
      recs.push({
        agent: '@bz-addmodule',
        skill: 'bz-bimo-addmodule',
        reason: `Selesaikan modul/perubahan "${latestMp.title}" (${latestMp.file}) yang masih IN_PROGRESS serta jalankan audit & finalize.`,
      });
      recs.push({
        agent: '@bz-documenter',
        skill: 'bz-bimo-documenter',
        reason: 'Kemas kini dokumen MP / SystemFlow_v* dan muktamadkan SHA-256 (finalize) jika kod sudah siap.',
      });
    } else if (latestMp.status === 'AUDITED_READY' || latestMp.status === 'BASELINE_READY') {
      recs.push({
        agent: '@bz-006-deploy',
        skill: 'bz-bimo-006-deploy',
        reason: `Teruskan deploy produksi untuk versi ${latestMp.version || 'terkini'} (status semasa: ${latestMp.status}).`,
      });
      recs.push({
        agent: '@bz-addmodule',
        skill: 'bz-bimo-addmodule',
        reason: 'Atau tambah modul/kemasan baharu dahulu sebelum deploy.',
      });
    } else if (latestMp.status === 'DEPLOYED_LIVE') {
      if (latestMp.pendingItems.length > 0 || hasCarryOver || latestMp.manualSteps.length > 0) {
        recs.push({
          agent: '@bz-addmodule',
          skill: 'bz-bimo-addmodule',
          reason: 'Sambung selesaikan pending items terbuka sebagai jujukan mp_XXX baharu.',
        });
        recs.push({
          agent: '@bz-documenter',
          skill: 'bz-bimo-documenter',
          reason: 'Atau semak / tutup pending items yang sudah diselesaikan dan selaraskan guide.md.',
        });
      } else {
        recs.push({
          agent: '@bz-addmodule',
          skill: 'bz-bimo-addmodule',
          reason: 'Tambah modul atau ciri baharu pada projek yang sudah live.',
        });
        recs.push({
          agent: '@bz-documenter',
          skill: 'bz-bimo-documenter',
          reason: 'Semak sejarah versi atau selaraskan dokumentasi projek.',
        });
      }
    } else {
      recs.push({
        agent: '@bz-documenter',
        skill: 'bz-bimo-documenter',
        reason: `Semak status MP terkini (${latestMp.file}) dan selaraskan version.json.`,
      });
    }
    return recs;
  }

  // Fallback 0 MP (projek belum ada mp_XXX_*.md)
  const stage = legacyAnalysis.stage;
  if (stage === 'DEPLOYED_NO_MP') {
    recs.push({
      agent: '@bz-documenter',
      skill: 'bz-bimo-documenter',
      reason: 'Projek sudah ada deploy-report.md tetapi belum ada mp_001_initial-deploy.md — rekodkan baseline v1.0.0.',
    });
    recs.push({
      agent: '@bz-addmodule',
      skill: 'bz-bimo-addmodule',
      reason: 'Atau tambah modul baharu ke atas aplikasi sedia ada.',
    });
  } else if (stage === 'AUDITED_READY_FOR_DEPLOY') {
    recs.push({
      agent: '@bz-006-deploy',
      skill: 'bz-bimo-006-deploy',
      reason: 'Audit sudah wujud dan sedia — teruskan deploy ke produksi untuk mencipta mp_001_initial-deploy.md.',
    });
    recs.push({
      agent: '@bz-addmodule',
      skill: 'bz-bimo-addmodule',
      reason: 'Atau tambah modul baharu sebelum deploy pertama.',
    });
  } else if (stage === 'AUDIT_FAILED') {
    recs.push({
      agent: '@bz-005-audit',
      skill: 'bz-bimo-005-audit',
      reason: 'Laporan audit menunjukkan item GAGAL — baiki dan jalankan semula audit.',
    });
  } else if (stage === 'BUILT_UNAUDITED') {
    recs.push({
      agent: '@bz-005-audit',
      skill: 'bz-bimo-005-audit',
      reason: 'Kod dan PRD.md sudah dibina tetapi belum diaudit — jalankan semakan kualiti sebelum deploy.',
    });
  } else if (stage === 'DISPATCHED_NOT_BUILT') {
    const b = (legacyAnalysis.stackChoice && legacyAnalysis.stackChoice.builder) || '';
    const mapAgent = /post/i.test(b) ? '@bz-004-post'
      : /fb|firebase/i.test(b) ? '@bz-004-fb'
      : /gas|apps\s*script/i.test(b) ? '@bz-004-gas'
      : /cf|cloudflare/i.test(b) ? '@bz-004-cf'
      : '@bz-003-dispatch';
    const mapSkill = mapAgent.replace('@bz-', 'bz-bimo-');
    recs.push({
      agent: mapAgent,
      skill: mapSkill,
      reason: 'Stack-Choice.md sudah ada tetapi binaan kod (PRD.md / app/) belum lengkap.',
    });
  } else if (stage === 'ANALYZED_NOT_DISPATCHED') {
    recs.push({
      agent: '@bz-003-dispatch',
      skill: 'bz-bimo-003-dispatch',
      reason: 'AppFeatures.md sudah siap — pilih hos & pangkalan data untuk menjana Stack-Choice.md.',
    });
  } else {
    recs.push({
      agent: '@bz-002-analysis',
      skill: 'bz-bimo-002-analysis',
      reason: 'Folder projek masih peringkat awal — teruskan analisis keperluan & Branding.md.',
    });
  }
  return recs;
}

if (cmd === 'list') {
  const dirs = readdirSync(TARGET_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  const projects = dirs.map((d) => {
    const pDir = join(TARGET_DIR, d.name);
    const verData = readJsonSafe(join(pDir, 'version.json'));
    const mpEntries = listMpFiles(pDir);
    const artifacts = detectArtifacts(pDir);
    const auditSummary = parseAuditSummary(pDir);

    let currentVersion = verData && verData.currentVersion ? verData.currentVersion : null;
    let latestMpFile = mpEntries.length ? mpEntries[mpEntries.length - 1].file : null;
    let status = 'UNKNOWN';

    if (mpEntries.length > 0) {
      const latestParsed = parseMpFile(pDir, mpEntries[mpEntries.length - 1]);
      status = latestParsed.status;
      if (status === 'UNKNOWN' && verData) {
        if (verData.activeMp && verData.activeMp.status) status = verData.activeMp.status;
        else if (Array.isArray(verData.history) && verData.history.length) {
          status = verData.history[verData.history.length - 1].status || 'UNKNOWN';
        }
      }
      if (!currentVersion && latestParsed.version) {
        currentVersion = latestParsed.version.replace(/^v/i, '');
      }
    } else {
      status = inferLegacyStage(artifacts, auditSummary);
    }

    return {
      slug: d.name,
      path: pDir,
      hasVersionJson: artifacts.versionJson,
      currentVersion,
      mpCount: mpEntries.length,
      latestMpFile,
      status,
      hasActiveMp: Boolean(verData && verData.activeMp),
      artifacts,
      lastUpdated: getLastUpdatedIso(pDir, mpEntries),
    };
  });

  console.log(JSON.stringify({
    ok: true,
    outputPrdDir: TARGET_DIR,
    projectCount: projects.length,
    projects,
  }, null, 2));
  process.exit(0);
}

if (cmd === 'inspect') {
  const slug = basename(TARGET_DIR);
  const verData = readJsonSafe(join(TARGET_DIR, 'version.json'));
  const mpEntries = listMpFiles(TARGET_DIR);
  const mpVersions = mpEntries.map((e) => parseMpFile(TARGET_DIR, e));
  const latestMp = mpVersions.length ? mpVersions[mpVersions.length - 1] : null;

  const carryOverPendingFromEarlierMp = mpVersions
    .slice(0, Math.max(0, mpVersions.length - 1))
    .filter((m) => m.pendingItems.length > 0)
    .map((m) => ({
      file: m.file,
      seq: m.seq,
      pendingItems: m.pendingItems,
    }));

  const artifacts = detectArtifacts(TARGET_DIR);
  const auditSummary = parseAuditSummary(TARGET_DIR);
  const stackChoice = parseStackChoice(TARGET_DIR);
  const legacyAnalysis = {
    stage: inferLegacyStage(artifacts, auditSummary),
    artifacts,
    auditSummary,
    stackChoice,
  };

  const hasCarryOver = carryOverPendingFromEarlierMp.length > 0;
  const hasUpholdOrPendingWork = mpVersions.length > 0
    ? Boolean(
        (latestMp && (
          latestMp.pendingItems.length > 0 ||
          latestMp.upholdSignals.length > 0 ||
          latestMp.manualSteps.length > 0
        )) ||
        hasCarryOver ||
        (verData && verData.activeMp != null)
      )
    : legacyAnalysis.stage !== 'DEPLOYED_LIVE';

  const recommendedNextAgents = recommendNextAgents(
    mpVersions.length,
    latestMp,
    hasCarryOver,
    legacyAnalysis
  );

  console.log(JSON.stringify({
    ok: true,
    slug,
    projectDir: TARGET_DIR,
    versionJson: verData ? {
      currentVersion: verData.currentVersion || null,
      nextMpSeq: verData.nextMpSeq || null,
      activeMp: verData.activeMp || null,
      historyCount: Array.isArray(verData.history) ? verData.history.length : 0,
    } : null,
    mpCount: mpVersions.length,
    mpVersions,
    latestMp,
    carryOverPendingFromEarlierMp,
    hasUpholdOrPendingWork,
    legacyAnalysis,
    recommendedNextAgents,
  }, null, 2));
  process.exit(0);
}
