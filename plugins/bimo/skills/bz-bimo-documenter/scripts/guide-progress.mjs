#!/usr/bin/env node
/**
 * bz-bimo-documenter — guide-progress.mjs
 * Baca dan kemas kini checklist progress dalam outputPRD/[slug]/guide.md.
 *
 * Usage:
 *   node guide-progress.mjs status <folder-projek|guide.md>
 *   node guide-progress.mjs tick   <folder-projek|guide.md> <nombor...> [--key <kunci>]...
 *   node guide-progress.mjs untick <folder-projek|guide.md> <nombor...> [--key <kunci>]...
 *
 * Nombor boleh "1 2", "1,2" atau "all". Hanya baris checklist (di antara penanda
 * <!-- bz-guide-checklist:start --> dan <!-- bz-guide-checklist:end -->, atau semua baris
 * "- [ ] **Step N**" jika penanda tiada) disentuh. Bahagian lain guide.md tidak diubah.
 * Output: JSON ke stdout. Exit 0 = ok, 1 = ralat (fail tiada / step tidak dijumpai).
 */
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const START = '<!-- bz-guide-checklist:start -->';
const END = '<!-- bz-guide-checklist:end -->';
const LINE = /^(\s*-\s*\[)([ xX])(\]\s*\*\*Step\s+([0-9]+[A-Za-z]?)\*\*)(.*)$/;
const KEY = /<!--\s*key:\s*([\w-]+)\s*-->/;

/** Pecahkan teks kepada baris sambil kekalkan jenis hujung baris. */
function splitLines(text) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  return { lines: text.split(/\r?\n/), nl };
}

/** Cari julat baris checklist [from, to) */
function checklistRange(lines) {
  const s = lines.findIndex((l) => l.trim() === START);
  const e = lines.findIndex((l) => l.trim() === END);
  if (s !== -1 && e !== -1 && e > s) return [s + 1, e];
  return [0, lines.length];
}

export function parseChecklist(text) {
  const { lines } = splitLines(text);
  const [from, to] = checklistRange(lines);
  const steps = [];
  for (let i = from; i < to; i++) {
    const m = lines[i].match(LINE);
    if (!m) continue;
    const rest = m[5];
    const k = rest.match(KEY);
    steps.push({
      id: m[4], done: m[2].toLowerCase() === 'x', key: k ? k[1] : null,
      label: rest.replace(KEY, '').trim(), line: i,
    });
  }
  return steps;
}

export function summarize(steps) {
  const done = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done) || null;
  return {
    total: steps.length, done,
    percent: steps.length ? Math.round((done / steps.length) * 100) : 0,
    next: next ? { id: next.id, key: next.key, label: next.label } : null,
    steps: steps.map(({ id, done: d, key, label }) => ({ id, done: d, key, label })),
  };
}

/** Tick/untick. Pulangkan { text, changed:[id], notFound:[sel] } */
export function applyMark(text, selectors, keys, value) {
  const { lines, nl } = splitLines(text);
  const steps = parseChecklist(text);
  const all = selectors.includes('all');
  const wantIds = new Set(selectors.filter((s) => s !== 'all').map((s) => String(s).toUpperCase()));
  const wantKeys = new Set(keys);
  const changed = [];
  const hitIds = new Set();
  const hitKeys = new Set();
  for (const st of steps) {
    const byId = wantIds.has(st.id.toUpperCase());
    const byKey = st.key && wantKeys.has(st.key);
    if (!(all || byId || byKey)) continue;
    if (byId) hitIds.add(st.id.toUpperCase());
    if (byKey) hitKeys.add(st.key);
    if (st.done !== value) {
      lines[st.line] = lines[st.line].replace(LINE, (_m, a, _x, c, _id, rest) => `${a}${value ? 'x' : ' '}${c}${rest}`);
      changed.push(st.id);
    }
  }
  const notFound = [
    ...[...wantIds].filter((i) => !hitIds.has(i)),
    ...[...wantKeys].filter((k) => !hitKeys.has(k)).map((k) => 'key:' + k),
  ];
  return { text: lines.join(nl), changed, notFound };
}

function resolveGuide(p) {
  const abs = resolve(p);
  if (existsSync(abs) && statSync(abs).isDirectory()) return join(abs, 'guide.md');
  return abs;
}

function parseSelectors(args) {
  const selectors = []; const keys = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--key') { keys.push(args[++i]); continue; }
    for (const part of String(args[i]).split(',')) if (part.trim()) selectors.push(part.trim());
  }
  return { selectors, keys };
}

function main() {
  const [cmd, target, ...rest] = process.argv.slice(2);
  if (!['status', 'tick', 'untick'].includes(cmd) || !target) {
    console.error('Usage: guide-progress.mjs status|tick|untick <folder-projek|guide.md> [nombor... | all] [--key <kunci>]');
    process.exit(1);
  }
  const file = resolveGuide(target);
  if (!existsSync(file)) {
    console.log(JSON.stringify({ ok: false, error: 'guide.md tiada: ' + file }));
    process.exit(1);
  }
  let text = readFileSync(file, 'utf8');
  let extra = {};
  if (cmd !== 'status') {
    const { selectors, keys } = parseSelectors(rest);
    if (!selectors.length && !keys.length) {
      console.log(JSON.stringify({ ok: false, error: 'Nyatakan nombor step atau --key' }));
      process.exit(1);
    }
    const r = applyMark(text, selectors, keys, cmd === 'tick');
    if (r.changed.length) writeFileSync(file, r.text, 'utf8');
    text = r.text;
    extra = { changed: r.changed, notFound: r.notFound };
    if (r.notFound.length) {
      console.log(JSON.stringify({ ok: false, file, ...extra, ...summarize(parseChecklist(text)) }, null, 2));
      process.exit(1);
    }
  }
  const steps = parseChecklist(text);
  if (!steps.length) {
    console.log(JSON.stringify({ ok: false, file, error: 'Tiada checklist dalam guide.md (format lama atau belum dijana ikut guide-standard.md)' }));
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, file, ...extra, ...summarize(steps) }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
