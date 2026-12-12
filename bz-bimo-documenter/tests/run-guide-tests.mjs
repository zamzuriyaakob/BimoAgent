#!/usr/bin/env node
/**
 * Ujian regresi guide-progress.mjs
 * Jalankan: node skills/bz-bimo-documenter/tests/run-guide-tests.mjs
 */
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseChecklist, summarize, applyMark } from '../scripts/guide-progress.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'guide-progress.mjs');

const GUIDE = [
  '# Panduan', '',
  '- [ ] **Step 9** ini di luar penanda dan mesti diabaikan', '',
  '<!-- bz-guide-checklist:start -->',
  '- [ ] **Step 1** ⌨️ Alat & akaun <!-- key: tools-account -->',
  '- [x] **Step 2** ⌨️ Pasang <!-- key: install -->',
  '- [ ] **Step 3** ⌨️🖱️ Cipta D1 <!-- key: db-create -->',
  '- [ ] **Step 4** ⌨️ Skema <!-- key: schema -->',
  '<!-- bz-guide-checklist:end -->', '',
  '## Step 1 ⌨️ TERMINAL', '```powershell', 'node --version', '```', '',
].join('\n');

const cases = [];
const t = (n, f) => cases.push({ n, f });
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || 'eq'}: dapat ${JSON.stringify(a)}, jangka ${JSON.stringify(b)}`); };

t('parse: hanya baris dalam penanda (4 step)', () => eq(parseChecklist(GUIDE).length, 4));
t('summarize: 1/4, next = Step 1', () => {
  const s = summarize(parseChecklist(GUIDE));
  eq([s.done, s.total, s.percent, s.next.id, s.next.key], [1, 4, 25, '1', 'tools-account']);
});
t('tick nombor 1 dan 3', () => {
  const r = applyMark(GUIDE, ['1', '3'], [], true);
  eq(r.changed, ['1', '3']); eq(r.notFound, []);
  const s = summarize(parseChecklist(r.text));
  eq(s.done, 3); eq(s.next.id, '4');
});
t('tick melalui kunci', () => {
  const r = applyMark(GUIDE, [], ['schema'], true);
  eq(r.changed, ['4']);
});
t('tick step yang sudah siap tidak berubah (idempotent)', () => {
  const r = applyMark(GUIDE, ['2'], [], true);
  eq(r.changed, []); eq(r.text, GUIDE);
});
t('untick', () => {
  const r = applyMark(GUIDE, ['2'], [], false);
  eq(r.changed, ['2']); eq(summarize(parseChecklist(r.text)).done, 0);
});
t('all', () => eq(summarize(parseChecklist(applyMark(GUIDE, ['all'], [], true).text)).done, 4));
t('step tak wujud -> notFound', () => eq(applyMark(GUIDE, ['7'], ['xyz'], true).notFound, ['7', 'key:xyz']));
t('baris di luar penanda tidak disentuh', () => {
  const r = applyMark(GUIDE, ['9'], [], true);
  eq(r.changed, []);
  if (!r.text.includes('- [ ] **Step 9**')) throw new Error('Step 9 berubah');
});
t('CRLF dikekalkan dan bahagian lain tak berubah', () => {
  const crlf = GUIDE.replace(/\n/g, '\r\n');
  const r = applyMark(crlf, ['1'], [], true);
  if (!r.text.includes('\r\n') || r.text.replace(/\r\n/g, '\n').includes('\r')) throw new Error('hujung baris rosak');
  eq(r.text.replace('- [x] **Step 1**', '- [ ] **Step 1**'), crlf);
});
t('CLI: tick + status pada folder sebenar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bz-guide-'));
  try {
    writeFileSync(join(dir, 'guide.md'), GUIDE, 'utf8');
    const a = spawnSync(process.execPath, [SCRIPT, 'tick', dir, '1,3'], { encoding: 'utf8' });
    eq(a.status, 0);
    const out = JSON.parse(a.stdout);
    eq([out.done, out.total], [3, 4]);
    const b = spawnSync(process.execPath, [SCRIPT, 'status', dir], { encoding: 'utf8' });
    eq(JSON.parse(b.stdout).next.id, '4');
    const c = spawnSync(process.execPath, [SCRIPT, 'tick', dir, '--key', 'nope'], { encoding: 'utf8' });
    eq(c.status, 1);
    if (!readFileSync(join(dir, 'guide.md'), 'utf8').includes('- [x] **Step 3**')) throw new Error('fail tak dikemas kini');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
t('CLI: guide format lama (tiada checklist) -> ralat jelas', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bz-guide-'));
  try {
    writeFileSync(join(dir, 'guide.md'), '# Guide lama\n\nLangkah 1: buat sesuatu\n', 'utf8');
    const a = spawnSync(process.execPath, [SCRIPT, 'status', dir], { encoding: 'utf8' });
    eq(a.status, 1);
    if (!/Tiada checklist/.test(a.stdout)) throw new Error('mesej ralat tiada');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

let pass = 0, fail = 0;
for (const c of cases) {
  try { c.f(); pass++; console.log('PASS ', c.n); } catch (e) { fail++; console.log('FAIL ', c.n, '-', e.message); }
}
console.log(`\n${pass}/${cases.length} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
