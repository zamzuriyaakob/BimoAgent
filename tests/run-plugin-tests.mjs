#!/usr/bin/env node
/**
 * Ujian lapisan plugin BZ-Bimo (build-plugin.mjs + plugins/bimo + fail marketplace).
 * Hermetik: tiada panggilan ke Claude/Codex. Jalankan: node tests/run-plugin-tests.mjs
 */
import { spawnSync } from 'node:child_process';
import {
  appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
const BUILD = join(REPO, 'build-plugin.mjs');
const PLUGIN = join(REPO, 'plugins', 'bimo');

if (!existsSync(PLUGIN) || !existsSync(BUILD)) {
  console.log('DILANGKAU: lapisan plugin tiada dalam pakej ini (hanya ada dalam repo GitHub).');
  process.exit(0);
}

let pass = 0;
let failed = 0;
function check(label, cond, detail = '') {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { failed++; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ''}`); }
}
const node = (args) => spawnSync(process.execPath, [BUILD, ...args], { encoding: 'utf8' });
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const lf = (s) => s.replace(/\r\n/g, '\n');

const skillNames = readdirSync(REPO, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith('bz-') && existsSync(join(REPO, d.name, 'SKILL.md')))
  .map((d) => d.name).sort();
const version = readFileSync(join(REPO, 'install-bz-bimo.mjs'), 'utf8').match(/SUITE_VERSION\s*=\s*'v([\d.]+)'/)[1];

console.log(`Ujian lapisan plugin (${skillNames.length} skill, v${version})\n`);

// 1. Selari dengan sumber
const sync = node(['--check']);
check('plugin selari dengan skill (--check)', sync.status === 0, `${sync.stdout}${sync.stderr}`.slice(0, 300));

// 2. Pengesanan drift
{
  const tmp = mkdtempSync(join(tmpdir(), 'bzp-'));
  try {
    node(['--out', tmp]);
    check('jana ke folder lain berjaya', existsSync(join(tmp, 'plugins', 'bimo', 'plugin.json')));
    check('--check pada salinan bersih lulus', node(['--check', '--root', tmp]).status === 0);
    appendFileSync(join(tmp, 'plugins', 'bimo', 'skills', skillNames[0], 'SKILL.md'), '\nubahan tangan\n');
    check('--check kesan fail diubah', node(['--check', '--root', tmp]).status !== 0);
    node(['--out', tmp]);
    rmSync(join(tmp, 'plugins', 'bimo', 'skills', skillNames[1]), { recursive: true, force: true });
    check('--check kesan skill hilang', node(['--check', '--root', tmp]).status !== 0);
    node(['--out', tmp]);
    appendFileSync(join(tmp, 'plugins', 'bimo', 'skills', 'extra.txt'), 'x');
    check('--check kesan fail lebihan', node(['--check', '--root', tmp]).status !== 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
check('pilihan tidak dikenali ditolak', node(['--nope']).status !== 0);

// 3. Manifest dan marketplace
const claudePlugin = readJson(join(PLUGIN, '.claude-plugin', 'plugin.json'));
const portable = readJson(join(PLUGIN, 'plugin.json'));
const claudeMp = readJson(join(REPO, '.claude-plugin', 'marketplace.json'));
const codexMp = readJson(join(REPO, '.agents', 'plugins', 'marketplace.json'));
check('versi manifest Claude = versi pemasang', claudePlugin.version === version);
check('versi manifest portable = versi pemasang', portable.version === version);
check('nama plugin sama (Claude / portable)', claudePlugin.name === portable.name && portable.name === 'bimo');
check('manifest portable ada skema Agent Plugins', portable.$schema === 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
check('manifest portable isytihar pelaksana setempat (com.openai)', portable.extensions?.['com.openai']?.requires_local_executor === true);
const cEntry = claudeMp.plugins?.[0];
check('marketplace Claude: nama dan owner ada', Boolean(claudeMp.name && claudeMp.owner?.name));
check('marketplace Claude: source ./-relatif menuding ke plugin', cEntry?.source === './plugins/bimo' && existsSync(join(REPO, cEntry.source, '.claude-plugin', 'plugin.json')));
const xEntry = codexMp.plugins?.[0];
check('marketplace Codex: source.path ./-relatif menuding ke plugin', xEntry?.source?.source === 'local' && xEntry?.source?.path === './plugins/bimo' && existsSync(join(REPO, xEntry.source.path, 'plugin.json')));
check('marketplace Codex: policy ada', xEntry?.policy?.installation === 'AVAILABLE');
check('dua marketplace guna nama plugin yang sama', cEntry?.name === xEntry?.name && cEntry?.name === portable.name);

// 4. Kandungan skill
const bundled = readdirSync(join(PLUGIN, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
check(`plugin mengandungi semua ${skillNames.length} skill`, JSON.stringify(bundled) === JSON.stringify(skillNames), bundled.join(','));
let noteOk = true;
let parityOk = true;
let fmOk = true;
for (const n of skillNames) {
  const b = lf(readFileSync(join(PLUGIN, 'skills', n, 'SKILL.md'), 'utf8'));
  const s = lf(readFileSync(join(REPO, n, 'SKILL.md'), 'utf8'));
  if (!b.startsWith('---\n') || !new RegExp(`^name:\\s*${n}\\s*$`, 'm').test(b.split('\n---\n')[0])) fmOk = false;
  if (!b.includes('Nota Mod Plugin')) noteOk = false;
  const stripped = b.replace(/\n> \*\*Nota Mod Plugin[^\n]*\n/, '');
  if (stripped !== s) parityOk = false;
}
check('frontmatter SKILL.md utuh dan nama sepadan folder', fmOk);
check('setiap SKILL.md ada Nota Mod Plugin', noteOk);
check('kandungan SKILL.md sama dengan sumber (selain nota)', parityOk);

// 5. Keselamatan kandungan
function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(f)); else out.push(f);
  }
  return out;
}
const bad = [];
const patterns = ['C:[\\\\/]+Users', 'Digital' + 'Product', 'BZ' + 'Academy', 'gho_[A-Za-z0-9]{20}', 'ghp_[A-Za-z0-9]{20}', 'BEGIN (RSA|OPENSSH) PRIVATE'];
const re = new RegExp(patterns.join('|'));
for (const f of [...walk(PLUGIN), join(REPO, '.claude-plugin', 'marketplace.json'), join(REPO, '.agents', 'plugins', 'marketplace.json')]) {
  let t;
  try { t = readFileSync(f, 'utf8'); } catch { continue; }
  if (re.test(t)) bad.push(f);
}
check('tiada laluan peribadi / token dalam plugin dan marketplace', bad.length === 0, bad.slice(0, 3).join('\n        '));

console.log(`\nKeputusan: ${pass} lulus, ${failed} gagal`);
process.exit(failed === 0 ? 0 : 1);
