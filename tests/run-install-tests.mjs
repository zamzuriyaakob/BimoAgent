#!/usr/bin/env node
/**
 * Ujian pemasang BZ-Bimo (install-bz-bimo.mjs).
 * Semua ujian jalan dalam rumah palsu (HOME/USERPROFILE/APPDATA/LOCALAPPDATA/HERMES_HOME/PATH
 * ditukar). Folder sebenar pengguna TIDAK disentuh.
 *
 * Jalankan: node tests/run-install-tests.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, platform, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SUITE_DIR = resolve(HERE, '..');
const INSTALLER = join(SUITE_DIR, 'install-bz-bimo.mjs');
const IS_WIN = platform() === 'win32';
const REAL_HOME = homedir();
const SKILL_COUNT = readdirSync(SUITE_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith('bz-') && existsSync(join(SUITE_DIR, d.name, 'SKILL.md'))).length;

const sandboxes = [];

function makeSandbox({ cmds = [], dirs = [], hermes = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'bzi-'));
  sandboxes.push(root);
  const home = join(root, 'home');
  const bin = join(root, 'bin');
  const hermesHome = join(home, 'hermes-data');
  mkdirSync(home, { recursive: true });
  mkdirSync(bin, { recursive: true });
  for (const c of cmds) writeFileSync(join(bin, c + (IS_WIN ? '.cmd' : '')), '');
  for (const d of dirs) mkdirSync(join(home, d), { recursive: true });
  if (hermes) mkdirSync(hermesHome, { recursive: true });
  const env = {
    HOME: home,
    USERPROFILE: home,
    APPDATA: join(home, 'AppData', 'Roaming'),
    LOCALAPPDATA: join(home, 'AppData', 'Local'),
    HERMES_HOME: hermesHome,
    PATH: bin,
    PATHEXT: '.CMD;.EXE',
    SystemRoot: process.env.SystemRoot || '',
  };
  const run = (args = []) => {
    const r = spawnSync(process.execPath, [INSTALLER, ...args], { env, encoding: 'utf8' });
    return { status: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
  };
  const p = (...parts) => join(home, ...parts);
  return { root, home, hermesHome, run, p, env };
}

function countBz(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((n) => n.startsWith('bz-')).length : 0;
}

let pass = 0;
let failed = 0;
function check(label, cond, detail = '') {
  if (cond) {
    pass++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ''}`);
  }
}

console.log(`Ujian pemasang BZ-Bimo (${SKILL_COUNT} skill dijangka)\n`);

// 0. Pengawal keselamatan: pastikan rumah palsu benar-benar digunakan
{
  const s = makeSandbox({ cmds: ['claude'] });
  const r = s.run(['--list']);
  const safe = r.status === 0 && !r.out.includes(REAL_HOME) && r.out.includes('~/.claude/skills');
  check('pengawal: --list guna rumah palsu, bukan rumah sebenar', safe, r.out.slice(0, 300));
  if (!safe) {
    console.log('\nBerhenti: rumah palsu tidak berfungsi, ujian lain tidak dijalankan demi keselamatan.');
    process.exit(2);
  }
  check('--list tidak menulis apa-apa', readdirSync(s.home).length === 0, readdirSync(s.home).join(','));
}

// 1. Pilihan tidak dikenali mesti ditolak dan TIDAK memasang apa-apa
{
  const s = makeSandbox({ cmds: ['claude'] });
  const r = s.run(['--nope']);
  check('pilihan tidak dikenali ditolak (exit != 0)', r.status !== 0);
  check('pilihan tidak dikenali tidak menulis apa-apa', readdirSync(s.home).length === 0);
}

// 2. Tiada IDE dikesan -> universal + Claude
{
  const s = makeSandbox();
  const r = s.run();
  check('tiada IDE: pasang berjaya', r.status === 0, r.out.slice(-300));
  check('tiada IDE: ~/.agents/skills dipasang', countBz(s.p('.agents', 'skills')) === SKILL_COUNT);
  check('tiada IDE: ~/.claude/skills dipasang', countBz(s.p('.claude', 'skills')) === SKILL_COUNT);
  check('tiada IDE: tiada folder .minimax', !existsSync(s.p('.minimax')));
}

// 3. Hanya Claude Code
{
  const s = makeSandbox({ cmds: ['claude'] });
  const r = s.run();
  check('Claude sahaja: berjaya', r.status === 0);
  check('Claude sahaja: ~/.claude/skills dipasang', countBz(s.p('.claude', 'skills')) === SKILL_COUNT);
  check('Claude sahaja: ~/.agents/skills TIDAK dipasang', !existsSync(s.p('.agents')));
}

// 4. Tool yang kongsi folder universal
{
  const s = makeSandbox({ cmds: ['cursor', 'opencode', 'codex', 'code', 'gemini', 'openbot'] });
  const r = s.run();
  check('tool universal: berjaya', r.status === 0, r.out.slice(-300));
  check('tool universal: ~/.agents/skills dipasang', countBz(s.p('.agents', 'skills')) === SKILL_COUNT);
  check('tool universal: ~/.claude TIDAK dipasang', !existsSync(s.p('.claude')));
  check('tool universal: tiada folder per-IDE (.cursor/.config)', !existsSync(s.p('.cursor')) && !existsSync(s.p('.config')));
}

// 5. Kesan melalui folder (bukan PATH): Codex dan MiniMax
{
  const s = makeSandbox({ dirs: ['.codex', '.minimax-code'] });
  const r = s.run(['--list']);
  check('kesan Codex melalui folder ~/.codex', /✅ Codex\s+folder:/.test(r.out), r.out);
  check('kesan MiniMax melalui folder ~/.minimax-code', /✅ MiniMax Code\s+folder:/.test(r.out), r.out);
}

// 6. Semua IDE
{
  const s = makeSandbox({ cmds: ['claude', 'cursor', 'code', 'agy', 'gemini', 'opencode', 'codex', 'mcode', 'openbot', 'hermes'], hermes: true });
  const r = s.run();
  check('semua IDE: berjaya', r.status === 0, r.out.slice(-400));
  check('semua IDE: universal', countBz(s.p('.agents', 'skills')) === SKILL_COUNT);
  check('semua IDE: Claude', countBz(s.p('.claude', 'skills')) === SKILL_COUNT);
  check('semua IDE: Antigravity (~/.gemini/config/skills)', countBz(s.p('.gemini', 'config', 'skills')) === SKILL_COUNT);
  check('semua IDE: Hermes', countBz(join(s.hermesHome, 'skills')) === SKILL_COUNT);
  check('semua IDE: tiada folder lama (.cursor/.gemini/skills)', !existsSync(s.p('.cursor', 'skills')) && !existsSync(s.p('.gemini', 'skills')));
  check('semua IDE: ejen MiniMax dipasang', countBz(s.p('.minimax', 'agents')) === SKILL_COUNT);
}

// 7. Pembersihan salinan lama (tidak sentuh skill lain)
{
  const s = makeSandbox({ cmds: ['cursor'] });
  const seed = (rel, name) => {
    const d = s.p(...rel, name);
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, 'SKILL.md'), '---\nname: x\n---\n');
  };
  seed(['.cursor', 'skills'], 'bz-bimo-001-start');
  seed(['.cursor', 'skills'], 'my-own');
  const r = s.run();
  check('pembersihan: berjaya', r.status === 0);
  check('pembersihan: salinan BZ-Bimo lama dibuang dari ~/.cursor/skills', !existsSync(s.p('.cursor', 'skills', 'bz-bimo-001-start')));
  check('pembersihan: skill lain pengguna kekal', existsSync(s.p('.cursor', 'skills', 'my-own', 'SKILL.md')));
  check('pembersihan: universal dipasang', countBz(s.p('.agents', 'skills')) === SKILL_COUNT);
}

// 8. --verify
{
  const s = makeSandbox({ cmds: ['claude'] });
  s.run();
  const ok = s.run(['--verify']);
  check('verify lulus selepas pasang', ok.status === 0, ok.out.slice(-200));
  rmSync(s.p('.claude', 'skills', 'bz-bimo-001-start', 'SKILL.md'));
  const bad = s.run(['--verify']);
  check('verify gagal bila fail hilang', bad.status !== 0);
}

// 9. --uninstall (kekalkan skill lain)
{
  const s = makeSandbox({ cmds: ['cursor'] });
  const keep = s.p('.agents', 'skills', 'my-own');
  mkdirSync(keep, { recursive: true });
  writeFileSync(join(keep, 'SKILL.md'), '---\nname: my-own\n---\n');
  s.run();
  check('uninstall: sebelum, skill dipasang', countBz(s.p('.agents', 'skills')) === SKILL_COUNT);
  const r = s.run(['--uninstall']);
  check('uninstall: berjaya', r.status === 0);
  check('uninstall: semua bz-* dibuang', countBz(s.p('.agents', 'skills')) === 0);
  check('uninstall: skill lain kekal', existsSync(join(keep, 'SKILL.md')));
}

// 10. --legacy-all
{
  const s = makeSandbox();
  const r = s.run(['--legacy-all']);
  check('legacy-all: berjaya', r.status === 0, r.out.slice(-300));
  const dirs = [['.claude', 'skills'], ['.cursor', 'skills'], ['.gemini', 'skills'], ['.gemini', 'config', 'skills'], ['.config', 'opencode', 'skills'], ['.minimax', 'skills']];
  check('legacy-all: 6 folder per-IDE dipasang', dirs.every((d) => countBz(s.p(...d)) === SKILL_COUNT));
  check('legacy-all: folder Hermes dipasang', countBz(join(s.hermesHome, 'skills')) === SKILL_COUNT);
  check('legacy-all: ~/.agents/skills TIDAK dipasang', !existsSync(s.p('.agents')));
}

// 11. --ide
{
  const s = makeSandbox();
  const r = s.run(['--ide', 'chatgpt']);
  check('--ide chatgpt: berjaya', r.status === 0);
  check('--ide chatgpt: hanya universal', countBz(s.p('.agents', 'skills')) === SKILL_COUNT && !existsSync(s.p('.claude')));
  const bad = makeSandbox().run(['--ide', 'foo']);
  check('--ide foo (tidak dikenali) ditolak', bad.status !== 0);
  const both = makeSandbox().run(['--ide', 'claude', '--legacy-all']);
  check('--ide + --legacy-all ditolak', both.status !== 0);
}

// 12. Pautan muat turun dalam dokumentasi mesti menuding ke zip yang wujud (hanya dalam repo; zip tiada dist-release)
{
  const dist = join(SUITE_DIR, 'dist-release');
  if (existsSync(dist)) {
    const zips = readdirSync(dist).filter((n) => n.endsWith('.zip'));
    const readme = readFileSync(join(SUITE_DIR, 'README.md'), 'utf8');
    const ib = readFileSync(join(SUITE_DIR, 'installbimo.md'), 'utf8');
    const links = [...readme.matchAll(/dist-release\/(BZ-Bimo-[^\s`]+\.zip)/g)].map((m) => m[1]);
    check('dokumentasi: zip dalam dist-release hanya satu', zips.length === 1, zips.join(', '));
    check('dokumentasi: README ada pautan muat turun', links.length > 0);
    check('dokumentasi: pautan README menuding ke zip semasa', links.length > 0 && links.every((l) => zips.includes(l)), links.join(', '));
    check('dokumentasi: installbimo.md pautan sama dengan README', zips.length === 1 && ib.includes(`dist-release/${zips[0]}`));
    check('dokumentasi: tiada kenyataan repo private', !/repo (ini )?private|repo private/i.test(readme + ib));
    check('dokumentasi: installbimo.md tiada laluan skills/ tegar', !ib.includes('<SUITE_ROOT>/skills/install-bz-bimo.mjs" --') );
  } else {
    console.log('  DILANGKAU: semakan pautan muat turun (tiada dist-release dalam pakej ini)');
  }
}

// 13. --check-update: baca sahaja, banding versi, tiada apa ditulis
{
  const s = makeSandbox({ cmds: ['claude'] });
  const ver = readFileSync(INSTALLER, 'utf8').match(/SUITE_VERSION = '([^']+)'/)[1];
  const [ma, mi, pa] = ver.replace(/^v/, '').split('.').map(Number);
  const mk = (obj) => {
    const f = join(s.root, `v-${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(f, typeof obj === 'string' ? obj : JSON.stringify(obj));
    return f;
  };
  const runWith = (url) => {
    const r = spawnSync(process.execPath, [INSTALLER, '--check-update'], { env: { ...s.env, BZ_BIMO_UPDATE_URL: url }, encoding: 'utf8' });
    return { status: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
  };
  let r = runWith(mk({ version: ver }));
  check('check-update: versi sama -> terkini', r.status === 0 && r.out.includes('[TERKINI]'), r.out.slice(0, 200));
  r = runWith(mk({ version: `v${ma}.${mi + 1}.0`, date: '2099-01-01', notes: 'ujian', zip: 'dist-release/x.zip' }));
  check('check-update: versi baharu -> kemas kini tersedia + pautan', r.status === 0 && r.out.includes('[KEMAS KINI TERSEDIA]') && r.out.includes('dist-release/x.zip') && r.out.includes('ujian'), r.out.slice(0, 300));
  r = runWith(mk({ version: `v${ma}.${mi}.${pa + 1}` }));
  check('check-update: patch baharu dikesan', r.out.includes('[KEMAS KINI TERSEDIA]'), r.out.slice(0, 200));
  r = runWith(mk({ version: 'v0.0.1' }));
  check('check-update: versi tempatan lebih baharu -> info', r.status === 0 && r.out.includes('[INFO]'), r.out.slice(0, 200));
  r = runWith(mk('bukan json'));
  check('check-update: JSON rosak -> gagal dengan mesej mesra', r.status === 2 && r.out.includes('[GAGAL]'), r.out.slice(0, 200));
  r = runWith('http://127.0.0.1:9/version.json');
  check('check-update: rangkaian gagal -> kod 2, tiada crash', r.status === 2 && r.out.includes('[GAGAL]'), r.out.slice(0, 200));
  check('check-update: tidak menulis apa-apa ke rumah palsu', countBz(s.p('.claude', 'skills')) === 0 && !existsSync(s.p('.agents')));
  const vj = join(SUITE_DIR, 'version.json');
  if (existsSync(vj)) {
    const j = JSON.parse(readFileSync(vj, 'utf8'));
    check('check-update: version.json sepadan SUITE_VERSION pemasang', j.version === ver, `${j.version} vs ${ver}`);
    if (existsSync(join(SUITE_DIR, 'dist-release'))) check('check-update: version.json zip wujud', !j.zip || existsSync(join(SUITE_DIR, j.zip)), j.zip);
  }
}

for (const r of sandboxes) {
  try { rmSync(r, { recursive: true, force: true }); } catch { /* abaikan */ }
}

console.log(`\nKeputusan: ${pass} lulus, ${failed} gagal`);
process.exit(failed === 0 ? 0 : 1);
