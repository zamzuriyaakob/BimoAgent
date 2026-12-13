#!/usr/bin/env node
/**
 * Pemasang Universal Ekosistem BZ-Bimo (Windows, macOS & Linux)
 * Tiada dependency npm luar — hanya guna modul terbina dalam Node.js v18+.
 *
 * Mod lalai ("pintar"): kesan IDE yang dipasang, kemudian pasang skill ke folder
 * minimum yang IDE itu baca (tiada salinan berganda).
 *   - ~/.agents/skills (universal): Cursor, VS Code (Copilot), OpenCode, Codex / ChatGPT desktop,
 *     MiniMax Code, OpenBot, Gemini CLI
 *   - ~/.claude/skills            : Claude Code (tidak baca ~/.agents/skills)
 *   - ~/.gemini/config/skills     : Antigravity (App / IDE / CLI)
 *   - <HERMES_HOME>/skills        : Hermes
 *
 * Penggunaan:
 *   node skills/install-bz-bimo.mjs                       pasang (mod pintar)
 *   node skills/install-bz-bimo.mjs --list                papar IDE dikesan + pelan, tanpa menulis apa-apa
 *   node skills/install-bz-bimo.mjs --ide claude,cursor   paksa IDE tertentu (atau: --ide all)
 *   node skills/install-bz-bimo.mjs --legacy-all          mod lama: satu folder setiap IDE (7 folder)
 *   node skills/install-bz-bimo.mjs --check-update        semak versi terbaharu di GitHub (baca sahaja, tiada apa-apa dipasang)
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
import { basename, delimiter, dirname, join, relative, resolve } from 'node:path';
import { homedir, platform } from 'node:os';
import { fileURLToPath } from 'node:url';

const SUITE_VERSION = 'v3.4.0';
const SUITE_DATE = '2026-12-13';
const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = resolve(HERE);
const SUITE_ROOT = dirname(SKILLS_DIR);
const HOME = homedir();
const IS_WIN = platform() === 'win32';

// ---------------------------------------------------------------- argumen
const argv = process.argv.slice(2);
const KNOWN_FLAGS = new Set(['--list', '--verify', '--uninstall', '--legacy-all', '--only-detected', '--ide', '--check-update']);
function optValue(name) {
  const i = argv.findIndex((a) => a === name || a.startsWith(`${name}=`));
  if (i === -1) return null;
  if (argv[i].includes('=')) return argv[i].split('=').slice(1).join('=');
  const next = argv[i + 1];
  return next && !next.startsWith('--') ? next : '';
}
const listOnly = argv.includes('--list');
const verifyOnly = argv.includes('--verify');
const uninstallMode = argv.includes('--uninstall');
const legacyAll = argv.includes('--legacy-all');
const ideOpt = optValue('--ide');

for (const a of argv) {
  if (a.startsWith('--') && !KNOWN_FLAGS.has(a.split('=')[0])) {
    console.error(`[GAGAL] Pilihan tidak dikenali: ${a}`);
    console.error('Pilihan sah: --list  --ide <id,id|all>  --legacy-all  --verify  --uninstall  --check-update');
    process.exit(1);
  }
}

// ---------------------------------------------------------------- semak kemas kini
// Baca sahaja: ambil version.json di GitHub, banding dengan SUITE_VERSION, beritahu pengguna.
// Tiada apa-apa dimuat turun atau dipasang. BZ_BIMO_UPDATE_URL (http/https/laluan fail) untuk ujian.
const UPDATE_URL = process.env.BZ_BIMO_UPDATE_URL
  || 'https://raw.githubusercontent.com/zamzuriyaakob/BimoAgent/main/version.json';
const REPO_URL = 'https://github.com/zamzuriyaakob/BimoAgent';

function parseVer(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(v || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function cmpVer(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}
// Keluar lewat sedikit supaya handle rangkaian sempat ditutup (elak assertion libuv di Windows)
async function done(code) {
  await new Promise((r) => setTimeout(r, 100));
  process.exit(code);
}
async function checkUpdate() {
  console.log(`=== SEMAK KEMAS KINI BZ-BIMO (dipasang: ${SUITE_VERSION} | ${SUITE_DATE}) ===`);
  let raw;
  try {
    if (/^https?:\/\//i.test(UPDATE_URL)) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 8000);
      try {
        const res = await fetch(UPDATE_URL, { signal: ctl.signal, headers: { 'Cache-Control': 'no-cache' } });
        const body = await res.text(); // sentiasa baca badan supaya sambungan ditutup bersih
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        raw = body;
      } finally {
        clearTimeout(timer);
      }
    } else {
      raw = readFileSync(UPDATE_URL.replace(/^file:\/\/\/?/i, ''), 'utf8');
    }
  } catch (e) {
    console.log(`[GAGAL] Tak dapat hubungi GitHub (${e.message}). Semak sambungan internet, kemudian cuba lagi.`);
    await done(2);
  }
  let info;
  try { info = JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { info = null; }
  const latest = parseVer(info && info.version);
  const mine = parseVer(SUITE_VERSION);
  if (!latest || !mine) {
    console.log('[GAGAL] Maklumat versi di GitHub tidak sah. Cuba lagi nanti.');
    await done(2);
  }
  const c = cmpVer(mine, latest);
  if (c === 0) {
    console.log(`[TERKINI] Anda sudah guna versi terbaharu (${info.version}).`);
  } else if (c > 0) {
    console.log(`[INFO] Versi anda (${SUITE_VERSION}) lebih baharu daripada yang diterbitkan (${info.version}). Tiada tindakan diperlukan.`);
  } else {
    console.log(`[KEMAS KINI TERSEDIA] ${SUITE_VERSION} -> ${info.version}${info.date ? ` (${info.date})` : ''}`);
    if (info.notes) console.log(`  Apa baharu : ${info.notes}`);
    if (info.zip) console.log(`  Muat turun : ${REPO_URL}/raw/main/${info.zip}`);
    console.log('  Cara kemas kini:');
    console.log('    1. Klon repo Git: jalankan "git pull", atau pakej zip: muat turun zip baharu dan nyahzip.');
    console.log('    2. Jalankan semula pemasang (node install-bz-bimo.mjs). Salinan lama bz-* diganti automatik.');
    console.log('    3. Buka sesi chat baharu dalam IDE anda.');
  }
  await done(0);
}
if (argv.includes('--check-update')) await checkUpdate();

const EXCLUDED_NAMES = new Set(['node_modules', '.DS_Store', 'Thumbs.db', 'package-lock.json', '.git']);

// ---------------------------------------------------------------- lokasi skill
// Hermes: folder data Hermes. Windows lalai %LOCALAPPDATA%\hermes; OS lain ~/.hermes.
// Boleh ditimpa dengan pembolehubah HERMES_HOME (contoh: profil tertentu).
const HERMES_HOME = process.env.HERMES_HOME
  || (IS_WIN
    ? join(process.env.LOCALAPPDATA || join(HOME, 'AppData', 'Local'), 'hermes')
    : join(HOME, '.hermes'));
const APPDATA = process.env.APPDATA || join(HOME, 'AppData', 'Roaming');

const LOC = {
  agents: { name: 'Universal', path: join(HOME, '.agents', 'skills') },
  claude: { name: 'Claude Code', path: join(HOME, '.claude', 'skills') },
  antigravity: { name: 'Antigravity', path: join(HOME, '.gemini', 'config', 'skills') },
  hermes: { name: 'Hermes', path: join(HERMES_HOME, 'skills') },
  // Folder lama (mod --legacy-all). Dalam mod pintar, salinan BZ-Bimo di sini dibuang
  // kerana folder universal sudah dibaca oleh tool berkaitan.
  minimax: { name: 'MiniMax Code', path: join(HOME, '.minimax', 'skills') },
  cursor: { name: 'Cursor', path: join(HOME, '.cursor', 'skills') },
  gemini: { name: 'Gemini CLI', path: join(HOME, '.gemini', 'skills') },
  opencode: { name: 'OpenCode', path: join(HOME, '.config', 'opencode', 'skills') },
};
const LEGACY_ONLY = ['minimax', 'cursor', 'gemini', 'opencode'];

// Setiap IDE: lokasi pasang (mod pintar), cara kesan, cara panggil.
// prefix = aksara untuk memanggil skill; note = tambahan.
const IDES = [
  { id: 'claude', name: 'Claude Code', loc: 'claude', legacyLoc: 'claude', cmds: ['claude'], dirs: [join(HOME, '.claude')], prefix: '/' },
  { id: 'cursor', name: 'Cursor', loc: 'agents', legacyLoc: 'cursor', cmds: ['cursor'], dirs: [join(HOME, '.cursor')], prefix: '/' },
  { id: 'vscode', name: 'VS Code (Copilot)', loc: 'agents', legacyLoc: null, cmds: ['code'], dirs: [join(HOME, '.vscode')], prefix: '/' },
  { id: 'antigravity', name: 'Antigravity', loc: 'antigravity', legacyLoc: 'antigravity', cmds: ['agy', 'antigravity'], dirs: [join(HOME, '.gemini', 'config'), join(HOME, '.gemini', 'antigravity')], prefix: '/' },
  { id: 'gemini', name: 'Gemini CLI', loc: 'agents', legacyLoc: 'gemini', cmds: ['gemini'], dirs: [], prefix: null, note: 'aktif automatik ikut deskripsi skill; semak dengan /skills list' },
  { id: 'opencode', name: 'OpenCode', loc: 'agents', legacyLoc: 'opencode', cmds: ['opencode'], dirs: [join(HOME, '.config', 'opencode')], prefix: '@' },
  { id: 'codex', name: 'Codex', loc: 'agents', legacyLoc: null, cmds: ['codex'], dirs: [join(HOME, '.codex')], prefix: '$', note: 'atau /skills' },
  { id: 'chatgpt', name: 'ChatGPT desktop', loc: 'agents', legacyLoc: null, cmds: [], dirs: [], manualOnly: true, prefix: '@', note: 'taip @ untuk pilih skill (web/mobile tidak disokong)' },
  { id: 'minimax', name: 'MiniMax Code', loc: 'agents', legacyLoc: 'minimax', cmds: ['mcode', 'minimax-code'], dirs: [join(HOME, '.minimax-code'), join(HOME, '.minimax')], prefix: '/', minimaxAgents: true, note: 'atau ejen @bz-001-start' },
  { id: 'openbot', name: 'OpenBot', loc: 'agents', legacyLoc: null, cmds: ['openbot'], dirs: IS_WIN ? [join(APPDATA, 'OpenBot')] : [], prefix: '$', note: 'ikut provider yang dipilih dalam OpenBot' },
  { id: 'hermes', name: 'Hermes', loc: 'hermes', legacyLoc: 'hermes', cmds: ['hermes'], dirs: [HERMES_HOME], prefix: '/' },
];

const minimaxDir = join(HOME, '.minimax');
const pointerFile = join(minimaxDir, 'bz-bimo-root.txt');
const agentsSrc = join(SKILLS_DIR, 'agents');
const agentsDstRoot = join(minimaxDir, 'agents');

// ---------------------------------------------------------------- utiliti
function fail(msg) {
  console.error(`\n[GAGAL] ${msg}`);
  process.exit(1);
}

function shortPath(p) {
  return p.startsWith(HOME) ? `~${p.slice(HOME.length).replace(/\\/g, '/')}` : p;
}

function hasCommand(cmd) {
  const exts = IS_WIN
    ? ['', ...(process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean)]
    : [''];
  const dirs = (process.env.PATH || process.env.Path || '').split(delimiter).filter(Boolean);
  for (const dir of dirs) {
    for (const ext of exts) {
      if (existsSync(join(dir, cmd + ext)) || (ext && existsSync(join(dir, cmd + ext.toLowerCase())))) return true;
    }
  }
  return false;
}

function detectIde(ide) {
  for (const c of ide.cmds) if (hasCommand(c)) return `PATH: ${c}`;
  for (const d of ide.dirs) if (existsSync(d)) return `folder: ${shortPath(d)}`;
  return null;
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

// Hanya folder yang namanya sama dengan skill suite ini (tidak sentuh skill lain).
function countNamedDirs(targetRoot, names) {
  if (!existsSync(targetRoot)) return 0;
  return names.filter((n) => existsSync(join(targetRoot, n))).length;
}
function removeNamedDirs(targetRoot, names) {
  let removed = 0;
  for (const n of names) {
    const p = join(targetRoot, n);
    if (existsSync(p)) {
      rmSync(p, { recursive: true, force: true });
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

// ---------------------------------------------------------------- pelan
function buildPlan() {
  const detections = IDES.map((ide) => ({ ide, via: detectIde(ide) }));
  let mode;
  let selected;
  let note = '';

  if (ideOpt !== null) {
    if (legacyAll) fail('Tidak boleh guna --ide bersama --legacy-all.');
    const ids = ideOpt.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (ids.length === 0) fail(`--ide perlukan senarai. Sah: ${IDES.map((i) => i.id).join(', ')}, all`);
    if (ids.includes('all')) {
      selected = IDES;
    } else {
      const unknown = ids.filter((id) => !IDES.some((i) => i.id === id));
      if (unknown.length) fail(`IDE tidak dikenali: ${unknown.join(', ')}. Sah: ${IDES.map((i) => i.id).join(', ')}, all`);
      selected = IDES.filter((i) => ids.includes(i.id));
    }
    mode = `manual (--ide ${ids.join(',')})`;
  } else if (legacyAll) {
    selected = IDES.filter((i) => i.legacyLoc);
    mode = 'legacy-all (satu folder setiap IDE)';
  } else {
    selected = detections.filter((d) => d.via).map((d) => d.ide);
    mode = 'pintar (lalai)';
    if (selected.length === 0) {
      note = 'Tiada IDE dikesan: dipasang ke folder universal dan Claude Code. Guna --ide untuk memilih sendiri.';
    }
  }

  let locKeys;
  if (legacyAll) {
    locKeys = [...new Set(selected.map((i) => i.legacyLoc))];
  } else if (selected.length === 0) {
    locKeys = ['agents', 'claude'];
  } else {
    locKeys = [...new Set(selected.map((i) => i.loc))];
  }
  const cleanupKeys = !legacyAll && locKeys.includes('agents') ? LEGACY_ONLY.filter((k) => !locKeys.includes(k)) : [];
  const minimaxAgents = legacyAll || selected.some((i) => i.minimaxAgents);

  return { detections, selected, mode, note, locKeys, cleanupKeys, minimaxAgents };
}

// ---------------------------------------------------------------- semakan
function runVerification(skillNames, agentNames, locKeys, withMinimaxAgents) {
  let allOk = true;
  const checks = [];

  for (const key of locKeys) {
    const target = LOC[key];
    if (!existsSync(target.path)) {
      checks.push({ ok: false, label: `${target.name}: folder ${shortPath(target.path)} tiada` });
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
      label: `${target.name} (${shortPath(target.path)}): ${skillNames.length} skill (${totalChecked} fail, ${mismatch} tidak padan)`,
    });
  }

  if (withMinimaxAgents) {
    const pointerOk = existsSync(pointerFile) && readFileSync(pointerFile, 'utf8').trim() === SUITE_ROOT;
    if (!pointerOk) allOk = false;
    checks.push({
      ok: pointerOk,
      label: `Penunjuk root (${shortPath(pointerFile)}): ${pointerOk ? 'sepadan dengan SUITE_ROOT' : 'tidak sepadan / tiada'}`,
    });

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
  }

  return { allOk, checks };
}

// ---------------------------------------------------------------- nyahpasang
if (uninstallMode) {
  console.log(`=== NYAHPASANG EKOSISTEM BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
  let removedSkills = 0;
  for (const key of Object.keys(LOC)) {
    const t = LOC[key];
    const r = removeAllBzDirs(t.path);
    removedSkills += r;
    if (r > 0) console.log(`  [BUANG] ${t.name.padEnd(13)} -> ${r} folder skill bz-* dibuang (${shortPath(t.path)})`);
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
const suiteDigest = computeSuiteDigest(skillNames);
const plan = buildPlan();

function printPlan() {
  console.log(`Mod         : ${plan.mode}`);
  console.log('IDE         :');
  for (const d of plan.detections) {
    const picked = plan.selected.includes(d.ide);
    const mark = d.via ? '✅' : (picked ? '➕' : '—');
    const how = d.via ? d.via : (d.ide.manualOnly ? 'tidak dikesan automatik (guna --ide chatgpt)' : 'tidak dikesan');
    const target = shortPath(LOC[legacyAll ? (d.ide.legacyLoc || d.ide.loc) : d.ide.loc].path);
    console.log(`  ${mark} ${d.ide.name.padEnd(18)} ${how.padEnd(34)} -> ${target}`);
  }
  console.log('Folder pasang:');
  for (const key of plan.locKeys) {
    const present = countNamedDirs(LOC[key].path, skillNames);
    console.log(`  - ${shortPath(LOC[key].path)}  (sedia ada: ${present}/${skillNames.length} skill BZ-Bimo)`);
  }
  if (plan.cleanupKeys.length) {
    const lama = plan.cleanupKeys.reduce((n, k) => n + countNamedDirs(LOC[k].path, skillNames), 0);
    console.log(`Salinan lama: ${lama} skill BZ-Bimo di folder lama (${plan.cleanupKeys.map((k) => shortPath(LOC[k].path)).join(', ')}) akan dibuang`);
  }
  if (plan.minimaxAgents) console.log(`Ejen MiniMax : ${agentNames.length} ejen -> ${shortPath(agentsDstRoot)}`);
  if (plan.note) console.log(`Nota        : ${plan.note}`);
}

if (listOnly) {
  console.log(`=== PELAN PEMASANGAN BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) — tiada apa-apa ditulis ===`);
  console.log(`OS          : ${platform()}`);
  printPlan();
  process.exit(0);
}

if (verifyOnly) {
  console.log(`=== SEMAKAN KESIHATAN BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
  console.log(`Folder Root : ${SUITE_ROOT}`);
  console.log(`Tarikh Rilis: ${SUITE_DATE}`);
  console.log(`Digest Suite: ${suiteDigest}`);
  console.log(`Mod         : ${plan.mode}`);
  console.log('');
  const { allOk, checks } = runVerification(skillNames, agentNames, plan.locKeys, plan.minimaxAgents);
  for (const c of checks) {
    console.log(`  ${c.ok ? '✅' : '❌'} ${c.label}`);
  }
  console.log('');
  if (allOk) {
    console.log('[BERJAYA] Semua kemahiran (dan ejen/penunjuk jika berkaitan) sepadan 100%.');
    process.exit(0);
  }
  fail('Terdapat pemasangan yang tidak lengkap atau lapuk. Jalankan semula: node skills/install-bz-bimo.mjs');
}

// ---------------------------------------------------------------- pasang
console.log(`=== PEMASANGAN EKOSISTEM BZ-BIMO (${SUITE_VERSION} | ${SUITE_DATE}) ===`);
console.log(`OS          : ${platform()}`);
console.log(`Folder Root : ${SUITE_ROOT}`);
console.log(`Tarikh Rilis: ${SUITE_DATE}`);
console.log(`Digest Suite: ${suiteDigest}`);
printPlan();
console.log('');

let totalFilesCopied = 0;
for (const key of plan.locKeys) {
  const target = LOC[key];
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

// Buang salinan lama di folder per-IDE yang kini dilindungi folder universal (elak skill berganda)
let removedLegacy = 0;
for (const key of plan.cleanupKeys) {
  const r = removeNamedDirs(LOC[key].path, skillNames);
  removedLegacy += r;
  if (r > 0) console.log(`  [BUANG] salinan lama ${LOC[key].name.padEnd(12)} -> ${r} skill (${shortPath(LOC[key].path)})`);
}

// Ejen MiniMax + penunjuk root (hanya bila MiniMax Code dipilih)
let agentCount = 0;
if (plan.minimaxAgents) {
  mkdirSync(minimaxDir, { recursive: true });
  writeFileSync(pointerFile, SUITE_ROOT, 'utf8');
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
}

// Semakan kendiri pasca-pasang (SHA-256 [+ penunjuk + ejen jika MiniMax])
const { allOk, checks } = runVerification(skillNames, agentNames, plan.locKeys, plan.minimaxAgents);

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
console.log(`  - Mod                : ${plan.mode}`);
console.log(`  - Kemahiran dipasang : ${skillNames.length} skill x ${plan.locKeys.length} folder (${totalFilesCopied} fail)`);
if (removedLegacy > 0) console.log(`  - Salinan lama dibuang: ${removedLegacy} skill (elak berganda)`);
if (plan.minimaxAgents) {
  console.log(`  - Ejen MiniMax Code  : ${agentCount} ejen -> ${agentsDstRoot}`);
  console.log(`  - Penunjuk Root      : ${pointerFile}`);
}
console.log(`  - Digest Suite       : ${suiteDigest}`);
console.log(`  - Status Node.js     : ${nodeWarn}`);
console.log('');
console.log('LANGKAH SETERUSNYA:');
console.log('  1. Buka SESI CHAT BAHARU (New Chat) dalam AI IDE anda.');
console.log('  2. Cara panggil ikut IDE (projek baharu / sambung projek):');
const shown = plan.selected.length ? plan.selected : IDES.filter((i) => ['claude', 'cursor'].includes(i.id));
for (const ide of shown) {
  const how = ide.prefix
    ? `${ide.prefix}bz-bimo-001-start  |  ${ide.prefix}bz-bimo-continue`
    : 'minta AI guna skill bz-bimo-001-start / bz-bimo-continue';
  console.log(`     - ${ide.name.padEnd(18)}: ${how}${ide.note ? `  (${ide.note})` : ''}`);
}
console.log(`  3. Semak pelan pada bila-bila masa: node ${basename(HERE) === 'skills' ? 'skills/' : ''}install-bz-bimo.mjs --list`);
console.log('==============================================================');
