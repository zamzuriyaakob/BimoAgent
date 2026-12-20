#!/usr/bin/env node
/**
 * Ujian regresi bz-bimo-ask/scripts/catalog.mjs
 * Jalankan: node skills/bz-bimo-ask/tests/run-tests.mjs
 */
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { findSkillsRoot, listSkills, findSkills, parseFrontmatter, splitDescription, defaultAlias } from '../scripts/catalog.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, '..', 'scripts', 'catalog.mjs');
const REAL_ROOT = resolve(HERE, '..', '..');
const cases = [];
const t = (n, f) => cases.push({ n, f });
const ok = (c, m) => { if (!c) throw new Error(m || 'gagal'); };
const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: 'utf8' });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'bzask-'));
  const mk = (name, desc, extra = {}) => {
    mkdirSync(join(root, name, 'scripts'), { recursive: true });
    writeFileSync(join(root, name, 'SKILL.md'), `---\nname: ${name}\ndescription: >-\n  ${desc}\n---\n\n# Tajuk ${name}\n\n## Langkah 1\n\n### Sub\n`, 'utf8');
    for (const [f, body] of Object.entries(extra)) writeFileSync(join(root, name, f), body, 'utf8');
  };
  mk('bz-bimo-continue', 'Sambung projek sedia ada.\n  Picu: "sambung projek", "bz-continue".\n  Jangan guna untuk bina modul.', { 'scripts/scan.mjs': '/**\n * Pengimbas baca sahaja.\n */\n' });
  mk('bz-bimo-addmodule', 'Tambah modul.\n  Picu: "tambah modul".');
  mk('bz-postgres-switcher', 'Tukar Postgres.\n  Picu: "tukar db".');
  mkdirSync(join(root, 'not-bz'), { recursive: true });
  return root;
}

const snapshot = (dir) => {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else out.push(p + ':' + statSync(p).mtimeMs); } };
  walk(dir);
  return out.sort().join('\n');
};

t('frontmatter blok >- dihurai', () => {
  const fm = parseFrontmatter('---\nname: x\ndescription: >-\n  baris satu\n  baris dua\n---\nbody');
  ok(fm.name === 'x' && fm.description === 'baris satu\nbaris dua', JSON.stringify(fm));
});
t('description dipecah: what / picu / jangan guna', () => {
  const d = splitDescription('Buat X.\nPicu: "a b", "c".\nJangan guna untuk Y.');
  ok(d.what === 'Buat X.' && d.triggers.join('|') === 'a b|c' && d.nearMiss.startsWith('Jangan guna'), JSON.stringify(d));
});
t('alias lalai (tanpa folder agents/)', () => {
  ok(defaultAlias('bz-bimo-continue') === '@bz-continue');
  ok(defaultAlias('bz-postgres-switcher') === '@bz-switcher');
  ok(defaultAlias('bz-connect-fb') === '@bz-connect-fb');
});
t('fixture: hanya folder bz-* dengan SKILL.md disenarai', () => {
  const root = fixture();
  const names = listSkills(root).map((s) => s.name);
  rmSync(root, { recursive: true, force: true });
  ok(names.join(',') === 'bz-bimo-addmodule,bz-bimo-continue,bz-postgres-switcher', names.join(','));
});
t('fixture: skrip + tujuan dibaca, rangka ada nombor baris', () => {
  const root = fixture();
  const s = listSkills(root).find((x) => x.name === 'bz-bimo-continue');
  rmSync(root, { recursive: true, force: true });
  ok(s.scripts[0].file === 'scripts/scan.mjs' && s.scripts[0].purpose === 'Pengimbas baca sahaja.', JSON.stringify(s.scripts));
  ok(s.outline.length === 2 && s.outline[0].line > 0, JSON.stringify(s.outline));
});
t('repo sebenar: katalog jumpa semua skill termasuk bz-bimo-ask', () => {
  const root = findSkillsRoot();
  ok(root === REAL_ROOT, root);
  const names = listSkills(root).map((s) => s.name);
  const expected = readdirSync(REAL_ROOT).filter((n) => n.startsWith('bz-') && statSync(join(REAL_ROOT, n)).isDirectory());
  ok(names.length === expected.length && names.includes('bz-bimo-ask'), names.join(','));
});
t('soalan "aku nak tahu bz-bimo continue buat apa" ➔ bz-bimo-continue', () => {
  const hits = findSkills(listSkills(REAL_ROOT), 'aku nak tahu bz-bimo continue buat apa');
  ok(hits[0].name === 'bz-bimo-continue', hits.map((h) => h.name).join(','));
});
t('alias "@bz-continue" dan "$bz-bimo-ask" dikenali', () => {
  const skills = listSkills(REAL_ROOT);
  ok(findSkills(skills, '@bz-continue')[0].name === 'bz-bimo-continue');
  ok(findSkills(skills, '$bz-bimo-ask')[0].name === 'bz-bimo-ask');
});
t('registry agentbimo.md: documenter dapat barisnya sendiri', () => {
  const s = listSkills(REAL_ROOT).find((x) => x.name === 'bz-bimo-documenter');
  ok(s.phase && /Dokumen/.test(s.phase), s.phase);
});
t('CLI show --md: tajuk, panggil dan sumber', () => {
  const r = run('show', 'bz-bimo', 'continue', '--md');
  ok(r.status === 0, r.stderr);
  ok(r.stdout.startsWith('## bz-bimo-continue (@bz-continue)') && r.stdout.includes('**Panggil:**') && r.stdout.includes('Sumber:'), r.stdout.slice(0, 200));
});
t('CLI tiada padanan ➔ kod 3 + senarai skill', () => {
  const r = run('show', 'qwxyz');
  ok(r.status === 3 && JSON.parse(r.stdout).available.length > 0, String(r.status));
});
t('CLI guna salah ➔ kod 2', () => { ok(run('show').status === 2 && run('padam', 'x').status === 2); });
t('CLI --root fixture tanpa docs/agents berfungsi', () => {
  const root = fixture();
  const r = run('show', 'tukar', 'db', '--root', root);
  rmSync(root, { recursive: true, force: true });
  ok(r.status === 0 && JSON.parse(r.stdout).skill.alias === '@bz-switcher', r.stdout.slice(0, 200));
});
t('baca sahaja: tiada fail berubah selepas list/find/show', () => {
  const root = fixture();
  const before = snapshot(root);
  run('list', '--root', root); run('find', 'modul', '--root', root); run('show', 'continue', '--root', root, '--md');
  const after = snapshot(root);
  rmSync(root, { recursive: true, force: true });
  ok(before === after, 'fail berubah');
});

let pass = 0;
for (const c of cases) {
  try { c.f(); pass++; console.log('  [LULUS] ' + c.n); } catch (e) { console.log('  [GAGAL] ' + c.n + ' - ' + e.message); }
}
console.log(`\n${pass}/${cases.length} lulus`);
process.exit(pass === cases.length ? 0 : 1);
