#!/usr/bin/env node
/**
 * Penjana lapisan plugin BZ-Bimo untuk Claude desktop app / Claude Code dan ChatGPT desktop / Codex.
 * Sumber kebenaran ialah folder skill bz-*; folder plugin DIJANA daripadanya (jangan sunting tangan).
 *
 * Output (di bawah --out, lalai: root repo):
 *   plugins/bimo/.claude-plugin/plugin.json   manifest Claude
 *   plugins/bimo/plugin.json                  manifest portable Agent Plugins (ChatGPT / Codex)
 *   plugins/bimo/README.md
 *   plugins/bimo/skills/<bz-*>/...            salinan skill + Nota Mod Plugin
 *   .claude-plugin/marketplace.json           marketplace Claude (juga diterima import workspace ChatGPT)
 *   .agents/plugins/marketplace.json          marketplace Codex / ChatGPT desktop
 *
 * Penggunaan:
 *   node build-plugin.mjs                     jana ke root repo
 *   node build-plugin.mjs --out <folder>      jana ke folder lain (untuk ujian)
 *   node build-plugin.mjs --check             sahkan fail yang dijana di root repo masih selari dengan skill
 *   node build-plugin.mjs --check --root <d>  sama, tetapi bandingkan dengan folder <d>
 */
import {
  existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE);
const PLUGIN_NAME = 'bimo';
const MARKETPLACE_NAME = 'bz-bimo';
const EXCLUDED = new Set(['node_modules', '.DS_Store', 'Thumbs.db', 'package-lock.json', '.git']);

const argv = process.argv.slice(2);
function opt(name) {
  const i = argv.indexOf(name);
  return i === -1 ? null : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : '');
}
const checkMode = argv.includes('--check');
for (const a of argv) {
  if (a.startsWith('--') && !['--check', '--out', '--root'].includes(a)) {
    console.error(`[GAGAL] Pilihan tidak dikenali: ${a}`);
    process.exit(1);
  }
}

function fail(msg) {
  console.error(`[GAGAL] ${msg}`);
  process.exit(1);
}

const installerSrc = readFileSync(join(REPO, 'install-bz-bimo.mjs'), 'utf8');
const vm = installerSrc.match(/SUITE_VERSION\s*=\s*'v(\d+\.\d+\.\d+)'/);
if (!vm) fail('Tidak dapat baca SUITE_VERSION daripada install-bz-bimo.mjs');
const VERSION = vm[1];

const skillNames = readdirSync(REPO, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith('bz-') && existsSync(join(REPO, d.name, 'SKILL.md')))
  .map((d) => d.name)
  .sort();
if (skillNames.length === 0) fail('Tiada folder skill bz-* ditemui.');

const DESC = 'Ekosistem BZ-Bimo: 17 kemahiran untuk bina webapp PKS (Bahasa Melayu) - idea, analisis PRD, pilih hos + DB, '
  + 'builder React (Cloudflare Workers + D1, Firebase, PostgreSQL, Google Apps Script), audit output, deploy Cloudflare, dokumentasi versi.';
const AUTHOR = { name: 'zamzuriyaakob', url: 'https://github.com/zamzuriyaakob' };
const REPO_URL = 'https://github.com/zamzuriyaakob/BimoAgent';
const KEYWORDS = ['bz-bimo', 'webapp', 'pks', 'cloudflare', 'firebase', 'postgresql', 'malay', 'skills'];

const json = (o) => `${JSON.stringify(o, null, 2)}\n`;

function pluginNote() {
  return '> **Nota Mod Plugin (dijana automatik):** rujukan `skills/<nama-skill>/...` dalam dokumen ini bermaksud folder skill '
    + 'adik-beradik bagi fail `SKILL.md` ini, iaitu `../<nama-skill>/...` daripada folder yang mengandungi `SKILL.md` ini. '
    + 'Jika folder `skills/` tiada dalam workspace pengguna, gunakan laluan itu untuk menjalankan skrip '
    + '(contoh: `node <folder-skill-ini>/../bz-bimo-005-audit/scripts/audit-project.mjs outputPRD/<projek>`). '
    + 'Folder `outputPRD/` tetap dibuat dalam workspace pengguna.';
}

function injectNote(text) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const m = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  if (!m) fail('SKILL.md tiada frontmatter yang sah.');
  const head = m[0];
  return `${head}${nl}${pluginNote()}${nl}${text.slice(head.length)}`;
}

function listFiles(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDED.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(full, base));
    else if (e.isFile()) out.push(relative(base, full).replace(/\\/g, '/'));
  }
  return out.sort();
}

// Bina peta { laluan-relatif: Buffer } bagi semua fail yang dijana.
function generate() {
  const files = new Map();
  const put = (rel, content) => files.set(rel, Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8'));
  const P = `plugins/${PLUGIN_NAME}`;

  put(`${P}/.claude-plugin/plugin.json`, json({
    name: PLUGIN_NAME, version: VERSION, description: DESC, author: AUTHOR,
    homepage: REPO_URL, repository: REPO_URL, keywords: KEYWORDS,
  }));

  const prompts = [
    'Mulakan projek webapp PKS baharu dengan skill bz-bimo-001-start.',
    'Sambung projek BZ-Bimo yang sedia ada dengan skill bz-bimo-continue.',
    'Deploy projek ke Cloudflare dengan skill bz-bimo-006-deploy.',
  ];
  put(`${P}/plugin.json`, json({
    $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    name: PLUGIN_NAME, version: VERSION, description: DESC, author: AUTHOR,
    homepage: REPO_URL, repository: REPO_URL, keywords: KEYWORDS,
    extensions: {
      'com.openai': {
        requires_local_executor: true,
        interface: {
          displayName: 'BZ-Bimo',
          shortDescription: 'Bina webapp PKS dari idea hingga deploy',
          longDescription: DESC,
          category: 'Productivity',
          developerName: AUTHOR.name,
          defaultPrompt: prompts,
          websiteURL: REPO_URL,
        },
      },
    },
  }));

  put(`${P}/README.md`, `# BZ-Bimo (plugin)\n\nFolder ini DIJANA oleh \`build-plugin.mjs\` daripada folder skill \`bz-*\` di root repo. Jangan sunting di sini; sunting skill asal kemudian jalankan semula penjana.\n\n- Versi: ${VERSION}\n- Skill: ${skillNames.length}\n- Pasang di Claude Code: \`/plugin install ${PLUGIN_NAME} --marketplace zamzuriyaakob/BimoAgent\`. Claude desktop app: Plugins, Add, Add marketplace, \`zamzuriyaakob/BimoAgent\`, kemudian pasang \`${PLUGIN_NAME}\`.\n- Pasang di Codex: \`codex plugin marketplace add zamzuriyaakob/BimoAgent\` kemudian \`codex plugin add ${PLUGIN_NAME}@${MARKETPLACE_NAME}\`. ChatGPT desktop: tambah marketplace yang sama dalam Plugins.\n- Panduan penuh: \`installbimo.md\` di root repo.\n`);

  for (const name of skillNames) {
    const src = join(REPO, name);
    for (const rel of listFiles(src)) {
      let buf = readFileSync(join(src, rel));
      if (rel === 'SKILL.md') buf = Buffer.from(injectNote(buf.toString('utf8')), 'utf8');
      put(`${P}/skills/${name}/${rel}`, buf);
    }
  }

  put('.claude-plugin/marketplace.json', json({
    name: MARKETPLACE_NAME,
    description: 'Marketplace BZ-Bimo: kemahiran untuk bina webapp PKS.',
    owner: { name: AUTHOR.name, url: AUTHOR.url },
    plugins: [{
      name: PLUGIN_NAME, source: `./${P}`, description: DESC, version: VERSION, category: 'productivity',
    }],
  }));

  put('.agents/plugins/marketplace.json', json({
    name: MARKETPLACE_NAME,
    interface: { displayName: 'BZ-Bimo' },
    plugins: [{
      name: PLUGIN_NAME,
      source: { source: 'local', path: `./${P}` },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: 'Productivity',
    }],
  }));

  return files;
}

function writeAll(files, outRoot) {
  const pluginDir = join(outRoot, 'plugins', PLUGIN_NAME);
  if (existsSync(pluginDir)) rmSync(pluginDir, { recursive: true, force: true });
  for (const [rel, buf] of files) {
    const dst = join(outRoot, rel);
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, buf);
  }
}

const norm = (buf) => Buffer.from(buf.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');

function diffAgainst(files, root) {
  const problems = [];
  for (const [rel, buf] of files) {
    const p = join(root, rel);
    if (!existsSync(p)) { problems.push(`tiada: ${rel}`); continue; }
    if (!norm(readFileSync(p)).equals(norm(buf))) problems.push(`berbeza: ${rel}`);
  }
  const pluginDir = join(root, 'plugins', PLUGIN_NAME);
  if (existsSync(pluginDir)) {
    for (const rel of listFiles(pluginDir)) {
      const full = `plugins/${PLUGIN_NAME}/${rel}`;
      if (!files.has(full)) problems.push(`lebihan: ${full}`);
    }
  }
  return problems;
}

const files = generate();

if (checkMode) {
  const root = opt('--root') ? resolve(opt('--root')) : REPO;
  const problems = diffAgainst(files, root);
  if (problems.length) {
    console.error(`[GAGAL] Lapisan plugin tidak selari dengan skill (${problems.length} masalah):`);
    for (const p of problems.slice(0, 15)) console.error(`  - ${p}`);
    console.error('Jalankan: node build-plugin.mjs');
    process.exit(1);
  }
  console.log(`[OK] Lapisan plugin selari dengan skill (${files.size} fail, ${skillNames.length} skill, v${VERSION}).`);
  process.exit(0);
}

const out = opt('--out') ? resolve(opt('--out')) : REPO;
writeAll(files, out);
console.log(`[BERJAYA] Plugin "${PLUGIN_NAME}" v${VERSION} dijana: ${files.size} fail, ${skillNames.length} skill -> ${out}`);
