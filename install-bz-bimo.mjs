#!/usr/bin/env node
/**
 * Pemasang Universal Ekosistem BZ-Bimo (Windows, macOS & Linux)
 * Tiada dependency npm luar — hanya guna modul terbina dalam Node.js v18+.
 *
 * Penggunaan:
 *   node skills/install-bz-bimo.mjs
 *   node skills/install-bz-bimo.mjs --only-detected
 *   node skills/install-bz-bimo.mjs --verify
 *   node skills/install-bz-bimo.mjs --uninstall
 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { homedir, platform } from 'node:os';
import { fileURLToPath } from 'node:url';

const SUITE_VERSION = 'v3.2.0';
const SUITE_DATE = '2026-12-12';
const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = resolve(HERE);
const SUITE_ROOT = dirname(SKILLS_DIR);
const HOME = homedir();

const args = new Set(process.argv.slice(2));
const onlyDetected = args.has('--only-detected');
const verifyOnly = args.has('--verify');
const uninstallMode = args.has('--uninstall');

const EXCLUDED_NAMES = new Set(['node_modules', '.DS_Store', 'Thumbs.db', 'package-lock.json', '.git']);

// Hermes: folder data Hermes. Windows lalai %LOCALAPPDATA%\hermes; OS lain ~/.hermes.
// Boleh ditimpa dengan pembolehubah HERMES_HOME (contoh: profil tertentu).
const HERMES_HOME = process.env.HERMES_HOME
  || (platform() === 'win32'
    ? join(process.env.LOCALAPPDATA || join(HOME, 'AppData', 'Local'), 'hermes')
    : join(HOME, '.hermes'));

const allTargets = [
  { name: 'MiniMax Code', parent: join(HOME, '.minimax'), path: join(HOME, '.minimax', 'skills') },
  { name: 'Claude Code', parent: join(HOME, '.claude'), path: join(HOME, '.claude', 'skills') },
  { name: 'Cursor', parent: join(HOME, '.cursor'), path: join(HOME, '.cursor', 'skills') },
  { name: 'Gemini CLI', parent: join(HOME, '.gemini'), path: join(HOME, '.gemini', 'skills') },
  // Antigravity (App/IDE/CLI): skill global dikongsi di ~/.gemini/config/skills
  { name: 'Antigravity', parent: join(HOME, '.gemini', 'config'), path: join(HOME, '.gemini', 'config', 'skills') },
  { name: 'OpenCode', parent: join(HOME, '.config', 'opencode'), path: join(HOME, '.config', 'opencode', 'skills') },
  { name: 'Hermes', parent: HERMES_HOME, path: join(HERMES_HOME, 'skills') },
];

const minimaxDir = join(HOME, '.minimax');
const pointerFile = join(minimaxDir, 'bz-bimo-root.txt');
const agentsSrc = join(SKILLS_DIR, 'agents');
const agentsDstRoot = join(minimaxDir, 'agents');

function fail(msg) {
  console.error(`\n[GAGAL] ${msg}`);
  process.exit(1);
}

function discoverSkills(skillsRoot) {
  if (!existsSync(skillsRoot)) {
    fail(`Folder skills/ tidak ditemui di: ${skillsRoot}`);
  }
  const dirs = readdirSync(skillsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('bz-'))
    .map((d) => d.name)
    .filter((name) => existsSync(join(skillsRoot, name, 'SKILL.md')))
    .sort();

  if (dirs.length === 0) {
    fail(`Tiada folder kemahiran bz-* yang mempunyai SKILL.md di dalam: ${skillsRoot}`);
  }
  return dirs;
}

function discoverAgents(agentsRoot) {
  if (!existsSync(agentsRoot)) return [];
  return readdirSync(agentsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('bz-') && existsSync(join(agentsRoot, d.name, 'agent.md')))
    .map((d) => d.name)
    .sort();
}

function listCleanFiles(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDED_NAMES.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listCleanFiles(full, base));
    } else if (entry.isFile()) {
      out.push(relative(base, full).replace(/\\/g, '/'));
    }
  }
  return out.sort();
}

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function copyCleanDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  let filesCopied = 0;
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (EXCLUDED_NAMES.has(entry.name)) continue;
    const srcPath = join(src, entry.name);
    const dstPath = join(dst, entry.name);
    if (entry.isDirectory()) {
      filesCopied += copyCleanDir(srcPath, dstPath);
    } else if (entry.isFile()) {
      writeFileSync(dstPath, readFileSync(srcPath));
      filesCopied++;
    }
  }
  return filesCopied;
}

function removeAllBzDirs(targetRoot) {
  if (!existsSync(targetRoot)) return 0;
  let removed = 0;
  for (const entry of readdirSync(targetRoot, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith('bz-')) {
      rmSync(join(targetRoot, entry.name), { recursive: true, force: true });
      removed++;
    }
  }
  return removed;
}

function removeStaleBzDirs(targetRoot, validNames) {
  if (!existsSync(targetRoot)) return 0;
  const validSet = new Set(validNames);
  let removed = 0;
  for (const entry of readdirSync(targetRoot, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith('bz-') && !validSet.has(entry.name)) {
      rmSync(join(targetRoot, entry.name), { recursive: true, force: true });
      removed++;
    }
  }
  return removed;
}

function computeSuiteDigest(skillNames) {
  const hash = createHash('sha256');
  for (const s of skillNames) {
    const sDir = join(SKILLS_DIR, s);
    for (const rel of listCleanFiles(sDir)) {
      hash.update(`${s}/${rel}\n`);
      hash.update(readFileSync(join(sDir, rel)));
    }
  }
  return hash.digest('hex').slice(0, 16);
}

function runVerification(skillNames, agentNames, targetsToCheck) {
  let allOk = true;
  const checks = [];

  for (const target of targetsToCheck) {
    if (!existsSync(target.path)) {
      checks.push({ ok: false, label: `${target.name}: folder ${target.path} tiada` });
      allOk = false;
      continue;
    }
    let mismatch = 0;
    let totalChecked = 0;
    for (const s of skillNames) {
      const srcDir = join(SKILLS_DIR, s);
      const dstDir = join(target.path, s);
      if (!existsSync(dstDir)) {
        mismatch++;
        continue;
      }
      for (const rel of listCleanFiles(srcDir)) {
        totalChecked++;
        const dstFile = join(dstDir, rel);
        if (!existsSync(dstFile) || sha256File(join(srcDir, rel)) !== sha256File(dstFile)) {
          mismatch++;
        }
      }
    }
    const ok = mismatch === 0 && totalChecked > 0;
    if (!ok) allOk = false;
    checks.push({
      ok,
      label: `${target.name}: ${skillNames.length} skill (${totalChecked} fail, ${mismatch} tidak padan)`,
    });
  }

  // Semak penunjuk root
  const pointerOk = existsSync(pointerFile) && readFileSync(pointerFile, 'utf8').trim() === SUITE_ROOT;
  if (!pointerOk) allOk = false;
  checks.push({
    ok: pointerOk,
    label: `Penunjuk root (${pointerFile}): ${pointerOk ? 'sepadan dengan SUITE_ROOT' : 'tidak sepadan / tiada'}`,
  });

  // Semak 16 ejen dalam ~/.minimax/agents/
  let agentMismatch = 0;
  for (const a of agentNames) {
    const dstAgent = join(agentsDstRoot, a, 'agent.md');
    if (!existsSync(dstAgent)) {
      agentMismatch++;
      continue;
    }
    const content = readFileSync(dstAgent, 'utf8');
    const wsMatch = content.match(/^[ \t]*defaultWorkspaceDir:[ \t]*([^\r\n]+)/m);
    if (!wsMatch || wsMatch[1].trim() !== SUITE_ROOT) {
      agentMismatch++;
    }
  }
  const agentsOk = agentNames.length > 0 && agentMismatch === 0;
  if (!agentsOk) allOk = false;
  checks.push({
    ok: agentsOk,
    label: `Ejen MiniMax Code (~/.minimax/agents): ${agentNames.length - agentMismatch}/${agentNames.length} sah`,
  });

  return { allOk, checks };
}

if (uninstallMode) {
  console.log(`=== NYAHPASANG EKOSISTEM BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
  let removedSkills = 0;
  for (const t of allTargets) {
    const r = removeAllBzDirs(t.path);
    removedSkills += r;
    if (r > 0) console.log(`  [BUANG] ${t.name.padEnd(13)} -> ${r} folder skill bz-* dibuang`);
  }
  const removedAgents = removeAllBzDirs(agentsDstRoot);
  if (removedAgents > 0) {
    console.log(`  [BUANG] MiniMax Agents -> ${removedAgents} folder ejen bz-* dibuang`);
  }
  let removedPointer = false;
  if (existsSync(pointerFile)) {
    rmSync(pointerFile, { force: true });
    removedPointer = true;
    console.log(`  [BUANG] Penunjuk Root  -> ${pointerFile}`);
  }
  console.log('');
  console.log('==============================================================');
  console.log('[BERJAYA] NYAHPASANG BZ-BIMO SELESAI!');
  console.log(`  - Folder skill bz-* dibuang : ${removedSkills}`);
  console.log(`  - Folder ejen bz-* dibuang  : ${removedAgents}`);
  console.log(`  - Penunjuk root dipadam     : ${removedPointer ? 'Ya' : 'Tiada'}`);
  console.log('  - Kemahiran bukan bz-* anda kekal selamat dan tidak disentuh.');
  console.log('==============================================================');
  process.exit(0);
}

const skillNames = discoverSkills(SKILLS_DIR);
const agentNames = discoverAgents(agentsSrc);
const detectedTargets = allTargets.filter((t) => existsSync(t.parent));
const selectedTargets = onlyDetected && detectedTargets.length > 0 ? detectedTargets : allTargets;
const suiteDigest = computeSuiteDigest(skillNames);

if (verifyOnly) {
  console.log(`=== SEMAKAN KESIHATAN BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
  console.log(`Folder Root : ${SUITE_ROOT}`);
  console.log(`Tarikh Rilis: ${SUITE_DATE}`);
  console.log(`Digest Suite: ${suiteDigest}`);
  console.log('');
  const { allOk, checks } = runVerification(skillNames, agentNames, selectedTargets);
  for (const c of checks) {
    console.log(`  ${c.ok ? '✅' : '❌'} ${c.label}`);
  }
  console.log('');
  if (allOk) {
    console.log('[BERJAYA] Semua kemahiran, ejen, dan penunjuk sepadan 100%.');
    process.exit(0);
  }
  fail('Terdapat pemasangan yang tidak lengkap atau lapuk. Jalankan semula: node skills/install-bz-bimo.mjs');
}

console.log(`=== PEMASANGAN EKOSISTEM BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
console.log(`OS          : ${platform()}`);
console.log(`Folder Root : ${SUITE_ROOT}`);
console.log(`Tarikh Rilis: ${SUITE_DATE}`);
console.log(`Digest Suite: ${suiteDigest}`);
console.log(`IDE Dikesan : ${detectedTargets.length ? detectedTargets.map((t) => t.name).join(', ') : 'Tiada folder sedia ada (pasang semua 5 laluan standard)'}`);
console.log('');

let totalFilesCopied = 0;
for (const target of selectedTargets) {
  mkdirSync(target.path, { recursive: true });
  let targetFiles = 0;
  for (const name of skillNames) {
    const src = join(SKILLS_DIR, name);
    const dst = join(target.path, name);
    if (existsSync(dst)) {
      rmSync(dst, { recursive: true, force: true });
    }
    targetFiles += copyCleanDir(src, dst);
  }
  const staleCount = removeStaleBzDirs(target.path, skillNames);
  totalFilesCopied += targetFiles;
  const staleNote = staleCount > 0 ? `, buang ${staleCount} usang` : '';
  console.log(`  [SALIN] ${target.name.padEnd(13)} -> ${target.path} (${skillNames.length} skill, ${targetFiles} fail${staleNote})`);
}

// Tulis fail penunjuk root untuk ejen portable
mkdirSync(minimaxDir, { recursive: true });
writeFileSync(pointerFile, SUITE_ROOT, 'utf8');

// Sync kesemua ejen ke destinasi ~/.minimax/agents/ SAHAJA (jangan kotorkan fail sumber skills/agents/)
let agentCount = 0;
if (existsSync(agentsSrc)) {
  mkdirSync(agentsDstRoot, { recursive: true });
  for (const agentName of agentNames) {
    const tplPath = join(agentsSrc, agentName, 'agent.md');
    if (!existsSync(tplPath) || !statSync(tplPath).isFile()) continue;
    const raw = readFileSync(tplPath, 'utf8');
    const patched = raw.replace(/^([ \t]*defaultWorkspaceDir:[ \t]*).*$/m, (_, prefix) => `${prefix}${SUITE_ROOT}`);
    const dstDir = join(agentsDstRoot, agentName);
    if (existsSync(dstDir)) {
      rmSync(dstDir, { recursive: true, force: true });
    }
    mkdirSync(dstDir, { recursive: true });
    writeFileSync(join(dstDir, 'agent.md'), patched, 'utf8');
    agentCount++;
  }
  removeStaleBzDirs(agentsDstRoot, agentNames);
}

// Semakan kendiri pasca-pasang (SHA-256 + penunjuk + ejen)
const { allOk, checks } = runVerification(skillNames, agentNames, selectedTargets);

const nodeMajor = Number((process.versions.node || '0').split('.')[0]);
const nodeWarn = nodeMajor > 0 && nodeMajor < 18
  ? `AMARAN: Node.js anda versi ${process.versions.node}. Disyorkan Node.js v18+ untuk skrip audit/documenter.`
  : `Node.js v${process.versions.node} (OK)`;

console.log('');
console.log('=== SEMAKAN PASCA-PASANG ===');
for (const c of checks) {
  console.log(`  ${c.ok ? '✅' : '❌'} ${c.label}`);
}

if (!allOk) {
  fail('Semakan pasca-pasang menemui ketidakpadanan. Sila semak kebenaran folder rumah (~) dan cuba semula.');
}

console.log('');
console.log('==============================================================');
console.log(`[BERJAYA] PEMASANGAN BZ-BIMO (${SUITE_VERSION}) SELESAI!`);
console.log(`  - Versi & Tarikh     : ${SUITE_VERSION} (${SUITE_DATE})`);
console.log(`  - Kemahiran dipasang : ${skillNames.length} skill x ${selectedTargets.length} IDE (${totalFilesCopied} fail)`);
console.log(`  - Ejen MiniMax Code  : ${agentCount} ejen -> ${agentsDstRoot}`);
console.log(`  - Penunjuk Root      : ${pointerFile}`);
console.log(`  - Digest Suite       : ${suiteDigest}`);
console.log(`  - Status Node.js     : ${nodeWarn}`);
console.log('');
console.log('LANGKAH SETERUSNYA:');
console.log('  1. Buka SESI CHAT BAHARU (New Chat) dalam AI IDE anda (Hermes: sesi baharu).');
console.log('  2. Projek baharu : taip /bz-bimo-001-start  (atau @bz-001-start di MiniMax Code)');
console.log('  3. Sambung kerja : taip /bz-bimo-continue   (atau @bz-continue di MiniMax Code)');
console.log('==============================================================');
