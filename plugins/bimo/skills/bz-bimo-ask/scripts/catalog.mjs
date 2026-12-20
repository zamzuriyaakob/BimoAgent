#!/usr/bin/env node
/**
 * bz-bimo-ask - Katalog langsung (baca sahaja) bagi semua skill BZ-Bimo yang dipasang.
 *
 * Tiada salinan spesifikasi disimpan: setiap kali dipanggil, skrip ini membaca
 * terus SKILL.md, scripts/, references/ (dan docs/ + agents/ jika ada) supaya
 * jawapan sentiasa ikut versi skill yang sedang dipasang.
 *
 * Guna:
 *   node catalog.mjs list            [--root <folder-skills>] [--md]
 *   node catalog.mjs find <soalan..> [--root <folder-skills>] [--md]
 *   node catalog.mjs show <nama|@alias|soalan..> [--root <folder-skills>] [--md]
 *
 * Contoh:
 *   node catalog.mjs show bz-bimo continue
 *   node catalog.mjs find "@bz-continue"
 *
 * Kod keluar: 0 = ok, 2 = guna salah / folder tiada, 3 = tiada padanan.
 * Node 18+, tiada kebergantungan luar. TIDAK menulis sebarang fail.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL_NAME = 'bz-bimo-ask';

const read = (p) => { try { return readFileSync(p, 'utf8').replace(/^﻿/, ''); } catch { return ''; } };
const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const lsFiles = (p) => (isDir(p) ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort() : []);

/** Cari folder yang mengandungi folder-folder skill bz-* (repo, zip skills/, atau ~/.claude/skills). */
export function findSkillsRoot(explicit) {
  const count = (c) => (isDir(c) ? readdirSync(c).filter((n) => n.startsWith('bz-') && existsSync(join(c, n, 'SKILL.md'))).length : 0);
  if (explicit) return count(resolve(explicit)) ? resolve(explicit) : null;
  // Pilih folder yang paling lengkap: salinan dalam folder ejen (cth. OpenBot) mungkin hanya ada skill ini sahaja.
  const cands = [resolve(HERE, '..', '..'), resolve(process.cwd(), 'skills'), process.cwd(),
    join(homedir(), '.agents', 'skills'), join(homedir(), '.claude', 'skills')];
  let best = null, bestN = 0;
  for (const c of cands) { const n = count(c); if (n > bestN) { best = c; bestN = n; } }
  return best;
}

/** Hurai frontmatter YAML ringkas (name + description, termasuk blok `>-` / `|`). */
export function parseFrontmatter(txt) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return { name: null, description: '' };
  const lines = m[1].split(/\r?\n/);
  const out = { name: null, description: '' };
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^(name|description):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if (/^[>|][-+]?$/.test(val)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) block.push(lines[++i].trim());
      val = block.filter(Boolean).join('\n');
    }
    out[kv[1]] = val.replace(/^["']|["']$/g, '');
  }
  return out;
}

/** Pecahkan description kepada: apa (what), picu (triggers), jangan guna (nearMiss). */
export function splitDescription(desc) {
  const flat = desc.replace(/\s*\n\s*/g, ' ').trim();
  const picuIdx = flat.search(/Picu\s*:/i);
  const janganIdx = flat.search(/Jangan guna/i);
  const cut = [picuIdx, janganIdx].filter((n) => n >= 0);
  const what = (cut.length ? flat.slice(0, Math.min(...cut)) : flat).trim();
  let triggers = [];
  if (picuIdx >= 0) {
    const end = janganIdx > picuIdx ? janganIdx : flat.length;
    triggers = [...flat.slice(picuIdx, end).matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  }
  const nearMiss = janganIdx >= 0 ? flat.slice(janganIdx).trim() : '';
  return { what, triggers, nearMiss };
}

/** Baris pertama yang bermakna dalam komen /** ... *\/ di awal skrip. */
function scriptPurpose(p) {
  const t = read(p);
  const m = t.match(/\/\*\*([\s\S]*?)\*\//);
  if (!m) return '';
  const line = m[1].split(/\r?\n/).map((l) => l.replace(/^\s*\*\s?/, '').trim()).find((l) => l && !l.startsWith('@'));
  return line || '';
}

function firstHeading(p) {
  const h = read(p).split(/\r?\n/).find((l) => /^#\s+/.test(l));
  return h ? h.replace(/^#\s+/, '').trim() : '';
}

/** Peta skill -> alias ejen (@bz-...) daripada agents/<alias>/agent.md jika ada. */
function agentAliases(root) {
  const map = {};
  const aroot = join(root, 'agents');
  if (!isDir(aroot)) return map;
  for (const a of readdirSync(aroot)) {
    const m = read(join(aroot, a, 'agent.md')).match(/SKILL_DIR`?\s*=\s*`?SKILLS_ROOT[\\/]+([\w-]+)/);
    if (m) map[m[1]] = '@' + a;
  }
  return map;
}

/** Alias lalai bila folder agents/ tiada (contoh: pemasangan ~/.claude/skills). */
export function defaultAlias(name) {
  if (name === 'bz-postgres-switcher') return '@bz-switcher';
  return '@' + name.replace(/^bz-bimo-/, 'bz-');
}

function docsInfo(root, name) {
  const p = join(root, 'docs', name, 'README.md');
  const t = read(p);
  if (!t) return null;
  const grab = (re) => { const m = t.match(re); return m ? m[1].trim() : null; };
  return {
    path: p,
    phase: grab(/\*\*Fasa:\*\*\s*([^|\n]+)/),
    agentVersion: grab(/\*\*Versi Ejen:\*\*\s*(v[\d.]+)/),
    born: grab(/\*\*Tarikh Lahir:\*\*\s*([\d-]+)/),
    lastUpdate: grab(/\*\*Tarikh Kemaskini Terakhir:\*\*\s*([^\n]+)/),
  };
}

function registryRow(root, name) {
  const t = read(join(root, 'docs', 'agentbimo.md'));
  if (!t) return null;
  const cols = t.split(/\r?\n/)
    .filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').map((c) => c.trim().replace(/\*\*/g, '')))
    .find((c) => c[2] === '`' + name + '`' && /^`@/.test(c[3] || ''));
  if (!cols) return null;
  // | Fasa | skill | @ejen | Peranan | Panggil | Output |
  return { phase: cols[1] || null, role: cols[4] || null, outputs: cols[6] || null };
}

export function loadSkill(root, name, aliases = agentAliases(root)) {
  const dir = join(root, name);
  const skillTxt = read(join(dir, 'SKILL.md'));
  const fm = parseFrontmatter(skillTxt);
  const d = splitDescription(fm.description || '');
  const title = (skillTxt.split(/\r?\n/).find((l) => /^#\s+/.test(l)) || '').replace(/^#\s+/, '').trim();
  const outline = skillTxt.split(/\r?\n/)
    .map((l, i) => ({ l, line: i + 1 }))
    .filter((x) => /^#{2,3}\s+/.test(x.l))
    .map((x) => ({ line: x.line, heading: x.l.replace(/^#+\s+/, '').trim() }));
  const docs = docsInfo(root, name);
  const reg = registryRow(root, name);
  return {
    name,
    alias: aliases[name] || defaultAlias(name),
    call: `/${name} · ${aliases[name] || defaultAlias(name)}`,
    title,
    what: d.what,
    triggers: d.triggers,
    nearMiss: d.nearMiss,
    phase: (reg && reg.phase) || (docs && docs.phase) || null,
    role: reg ? reg.role : null,
    outputs: reg ? reg.outputs : null,
    agentVersion: docs ? docs.agentVersion : null,
    born: docs ? docs.born : null,
    lastUpdate: docs ? docs.lastUpdate : null,
    skillFile: join(dir, 'SKILL.md'),
    docsFile: docs ? docs.path : null,
    outline,
    scripts: lsFiles(join(dir, 'scripts')).map((f) => ({ file: `scripts/${f}`, purpose: scriptPurpose(join(dir, 'scripts', f)) })),
    references: lsFiles(join(dir, 'references')).map((f) => ({ file: `references/${f}`, title: firstHeading(join(dir, 'references', f)) })),
  };
}

export function listSkills(root) {
  const aliases = agentAliases(root);
  return readdirSync(root)
    .filter((n) => n.startsWith('bz-') && existsSync(join(root, n, 'SKILL.md')))
    .sort()
    .map((n) => loadSkill(root, n, aliases));
}

const norm = (s) => String(s || '').toLowerCase().replace(/^[\s$/@]+/, '').replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '');
const STOP = new Set(['aku', 'saya', 'nak', 'tahu', 'apa', 'buat', 'itu', 'ini', 'yang', 'untuk', 'dan', 'ke', 'tak', 'boleh', 'macam', 'mana', 'cara', 'guna', 'skill', 'ejen', 'agent', 'bz', 'bimo', 'bz-bimo', 'bzbimo', 'ask', 'the', 'what', 'does', 'how', 'is', 'do']);

/** Kedudukan padanan soalan bebas -> skill. Nama/alias tepat paling tinggi. */
export function findSkills(skills, query) {
  const raw = String(query || '').trim();
  const q = norm(raw);
  const glued = norm(raw.replace(/\bbz\s*[- ]?\s*bimo\b/gi, 'bz-bimo').replace(/\bbzbimo\b/gi, 'bz-bimo'));
  const words = raw.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
  const scored = skills.map((s) => {
    const alias = norm(s.alias);
    const short = s.name.replace(/^bz-bimo-|^bz-/, '');
    let score = 0;
    if (q === s.name || glued === s.name || q === alias) score += 100;
    if (glued.includes(s.name) || q.includes(s.name)) score += 60;
    if (q.includes(alias) && alias.length > 3) score += 50;
    for (const w of words) {
      if (short === w || short.split('-').includes(w)) score += 30;
      if (s.triggers.some((t) => t.toLowerCase().includes(w))) score += 6;
      if (s.what.toLowerCase().includes(w)) score += 2;
    }
    for (const t of s.triggers) if (t.length > 4 && raw.toLowerCase().includes(t.toLowerCase())) score += 25;
    return { s, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name));
  return scored.map((x) => ({ ...x.s, score: x.score }));
}

function mdList(skills) {
  const rows = skills.map((s) => `| \`${s.name}\` | \`${s.alias}\` | ${s.phase || '-'} | ${s.role || s.what.slice(0, 90)} |`);
  return ['| Skill | Ejen | Fasa | Peranan |', '| :--- | :--- | :--- | :--- |', ...rows].join('\n');
}

function mdShow(s) {
  const out = [`## ${s.name} (${s.alias})`, '', s.title ? `**${s.title}**` : '', '', `- **Panggil:** \`${s.call}\``];
  if (s.phase) out.push(`- **Fasa:** ${s.phase}`);
  if (s.agentVersion) out.push(`- **Versi ejen:** ${s.agentVersion}${s.born ? ` (lahir ${s.born})` : ''}`);
  out.push('', '### Apa ia buat', s.what);
  if (s.outputs) out.push('', '### Hasil', s.outputs);
  if (s.triggers.length) out.push('', '### Picu', s.triggers.map((t) => `\`${t}\``).join(', '));
  if (s.nearMiss) out.push('', '### Jangan guna untuk', s.nearMiss);
  if (s.scripts.length) out.push('', '### Skrip', ...s.scripts.map((x) => `- \`${x.file}\`${x.purpose ? ` - ${x.purpose}` : ''}`));
  if (s.references.length) out.push('', '### Rujukan', ...s.references.map((x) => `- \`${x.file}\`${x.title ? ` - ${x.title}` : ''}`));
  out.push('', '### Rangka SKILL.md', ...s.outline.map((o) => `- L${o.line}: ${o.heading}`));
  out.push('', `Sumber: \`${s.skillFile}\`${s.docsFile ? ` · \`${s.docsFile}\`` : ''}`);
  return out.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}

// CLI
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const md = args.includes('--md');
  const ri = args.indexOf('--root');
  const rootArg = ri >= 0 ? args[ri + 1] : null;
  const rest = args.filter((a, i) => a !== '--md' && !(ri >= 0 && (i === ri || i === ri + 1)));
  const [cmd, ...qParts] = rest;
  const query = qParts.join(' ');
  if (!['list', 'find', 'show'].includes(cmd) || (cmd !== 'list' && !query)) {
    console.error('Guna:\n  node catalog.mjs list [--md]\n  node catalog.mjs find <soalan> [--md]\n  node catalog.mjs show <nama|@alias|soalan> [--md]\n  (pilihan: --root <folder-skills>)');
    process.exit(2);
  }
  const root = findSkillsRoot(rootArg);
  if (!root) {
    console.error('Folder skill BZ-Bimo tidak ditemui' + (rootArg ? ': ' + resolve(rootArg) : '. Guna --root <folder-skills>.'));
    process.exit(2);
  }
  const skills = listSkills(root);
  if (cmd === 'list') {
    if (md) console.log(mdList(skills));
    else console.log(JSON.stringify({ ok: true, root, count: skills.length, skills: skills.map(({ outline, scripts, references, ...s }) => s) }, null, 2));
    process.exit(0);
  }
  const hits = findSkills(skills, query);
  if (!hits.length) {
    const msg = { ok: false, query, reason: 'Tiada skill BZ-Bimo sepadan', available: skills.map((s) => s.name) };
    if (md) console.log(`Tiada skill BZ-Bimo sepadan dengan "${query}".\n\nSkill yang ada:\n${mdList(skills)}`);
    else console.log(JSON.stringify(msg, null, 2));
    process.exit(3);
  }
  if (cmd === 'find') {
    const top = hits.slice(0, 5).map(({ outline, scripts, references, ...s }) => s);
    if (md) console.log(mdList(top));
    else console.log(JSON.stringify({ ok: true, root, query, matches: top }, null, 2));
  } else {
    const best = hits[0];
    if (md) console.log(mdShow(best));
    else console.log(JSON.stringify({ ok: true, root, query, skill: best, otherMatches: hits.slice(1, 4).map((h) => h.name) }, null, 2));
  }
  process.exit(0);
}

export { SKILL_NAME };
