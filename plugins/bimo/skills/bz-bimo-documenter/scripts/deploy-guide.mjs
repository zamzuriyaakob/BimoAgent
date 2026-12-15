#!/usr/bin/env node
/**
 * bz-bimo-documenter - Penjana DEPLOY-MANUAL.md (arahan deploy salin-tampal).
 *
 * Tujuan: pengguna boleh deploy dari terminal LUAR (bukan dalam chat AI) tanpa
 * menunggu AI. Fail ini dijana automatik oleh AI sebaik sahaja projek siap
 * (selepas audit / finalize / mark-deployed) - pengguna TIDAK perlu minta.
 *
 * Guna:
 *   node deploy-guide.mjs <folder-projek> [--url <url-live>]
 *
 * Keluaran: <folder-projek>/DEPLOY-MANUAL.md (ditimpa setiap kali dijana).
 * Tiada rahsia ditulis - hanya nama secret; nilai dimasukkan pengguna sendiri.
 * Node 18+, tiada kebergantungan luar.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const MANUAL_NAME = 'DEPLOY-MANUAL.md';

const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };
const first = (root, list) => list.find((r) => existsSync(join(root, r))) || null;
const grab = (txt, res) => { for (const re of res) { const m = txt.match(re); if (m) return m[1]; } return null; };

/** Kenal pasti stack projek daripada fail sebenar dahulu, kemudian Stack-Choice.md. */
export function detectStack(root) {
  const stackTxt = read(join(root, 'Stack-Choice.md'));
  const cfgRel = first(root, [
    'app/worker/wrangler.jsonc', 'app/wrangler.jsonc', 'app/wrangler.toml', 'app/worker/wrangler.toml',
    'wrangler.jsonc', 'wrangler.toml',
  ]);
  const cfgTxt = cfgRel ? read(join(root, cfgRel)) : '';
  const gasRel = first(root, ['Code.gs', 'app/Code.gs', 'gas/Code.gs', 'app/gas/Code.gs']);
  const hasFb = existsSync(join(root, 'firestore.rules')) || /VITE_FIREBASE/.test(read(join(root, 'app/.env.example')) + read(join(root, '.env.example')));

  let kind = null;
  if (gasRel) kind = 'gas';
  else if (hasFb) kind = 'fb';
  else if (cfgRel && /hyperdrive|DATABASE_URL/i.test(cfgTxt + read(join(root, 'app/worker/.dev.vars.example')) + read(join(root, 'app/.dev.vars.example')))) kind = 'post';
  else if (cfgRel && /d1_databases/i.test(cfgTxt)) kind = 'cf';
  else if (/apps?\s*script/i.test(stackTxt)) kind = 'gas';
  else if (/firestore|firebase/i.test(stackTxt)) kind = 'fb';
  else if (/postgres/i.test(stackTxt)) kind = 'post';
  else if (/\bd1\b|cloudflare/i.test(stackTxt) || cfgRel) kind = 'cf';

  const dbBinding = grab(stackTxt, [/dbBinding\W{0,6}(hyperdrive|direct)/i]) ||
    (/hyperdrive/i.test(cfgTxt) ? 'hyperdrive' : (kind === 'post' ? 'direct' : null));

  const devVars = read(join(root, 'app/worker/.dev.vars.example')) || read(join(root, 'app/.dev.vars.example'));
  const secrets = [...devVars.matchAll(/^\s*([A-Z][A-Z0-9_]+)\s*=/gm)].map((m) => m[1]);
  const defaultSecrets = kind === 'post' ? ['DATABASE_URL', 'JWT_SECRET'] : kind === 'cf' ? ['JWT_SECRET'] : [];
  const secretList = [...new Set(secrets.length ? secrets : defaultSecrets)].filter((s) => !/^(VITE_|NODE_ENV)/.test(s));

  return {
    kind,
    dbBinding,
    cfgRel,
    cfgDir: cfgRel ? dirname(cfgRel).replace(/\\/g, '/') : null,
    workerName: grab(cfgTxt, [/^\s*name\s*=\s*"([^"]+)"/m, /"name"\s*:\s*"([^"]+)"/]),
    dbName: grab(cfgTxt, [/database_name\s*=\s*"([^"]+)"/, /"database_name"\s*:\s*"([^"]+)"/]),
    gasRel,
    secrets: secretList,
    hasSchema: existsSync(join(root, 'schema.sql')),
    hasAppDir: existsSync(join(root, 'app')),
  };
}

const fence = (lines) => ['```powershell', ...lines, '```'].join('\n');

export function buildManual(root, opts = {}) {
  root = resolve(root);
  const st = detectStack(root);
  const proj = root.split(/[\\/]/).pop();
  let version = 'v1.0.0';
  try { version = 'v' + String(JSON.parse(read(join(root, 'version.json'))).currentVersion || '1.0.0').replace(/^v/i, ''); } catch { /* guna lalai */ }
  let target = null;
  try { target = JSON.parse(read(join(root, 'deploy-target.json'))); } catch { /* tiada */ }
  const now = new Date().toISOString().slice(0, 10);
  const trackScript = join(HERE, 'version-track.mjs');
  const urlHint = opts.url || '<URL-LIVE-DARI-OUTPUT-DEPLOY>';
  const cd = `cd "${root}"`;
  const appCd = st.hasAppDir ? `cd "${join(root, 'app')}"` : cd;
  const cfgCd = st.cfgDir && st.cfgDir !== 'app' && st.cfgDir !== '.' ? `cd "${join(root, st.cfgDir)}"` : null;
  const worker = st.workerName || '<nama-worker>';
  const db = st.dbName || '<nama-db>';
  const out = [];
  const L = (...a) => out.push(...a);

  const labels = {
    cf: 'Cloudflare Workers + D1', post: `Cloudflare Workers + PostgreSQL (${st.dbBinding || 'direct'})`,
    fb: 'Cloudflare Pages + Firebase', gas: 'Google Apps Script + Google Sheets', null: 'Tidak dapat dikenal pasti',
  };

  L(`# DEPLOY-MANUAL — ${proj} (${version})`, '',
    `> Dijana automatik oleh \`bz-bimo-documenter\` pada ${now}. **Tak perlu minta AI deploy** — salin blok di bawah ke terminal anda sendiri (PowerShell), satu demi satu, ikut turutan.`,
    '', `- **Stack:** ${labels[st.kind]}`, `- **Folder projek:** \`${root}\``,
    ...(opts.url ? [`- **URL live (direkod):** ${opts.url}`] : []),
    ...(target && target.email ? [`- **Akaun Cloudflare sasaran:** \`${target.email}\` (dari \`deploy-target.json\`)`] : []),
    '- **Prasyarat:** Node.js v18+ (`node --version`).', '',
    '> Jangan tampal nilai rahsia (kata laluan, token, connection string) ke dalam fail atau chat. Command `secret put` akan minta anda taip nilainya sendiri.', '', '---', '');

  if (!st.kind) {
    L('## ⚠️ Stack tidak dikenal pasti', '',
      'Tiada `wrangler.toml` / `wrangler.jsonc` / `firestore.rules` / `Code.gs` dan `Stack-Choice.md` tidak jelas. Minta AI jalankan semula: `node "' + join(HERE, 'deploy-guide.mjs') + '" "' + root + '"` selepas projek siap dibina.', '');
  }

  // ---- Bahagian 0: akaun & alat ----
  if (st.kind === 'cf' || st.kind === 'post' || st.kind === 'fb') {
    L('## Langkah 0 — Alat & Akaun Cloudflare', '',
      fence([cd, 'node --version', 'npx wrangler --version', 'npx wrangler whoami']), '',
      'Semak emel pada `whoami` ialah akaun yang anda mahu' + (target && target.email ? ` (sepatutnya \`${target.email}\`)` : '') + '. Kalau belum login / salah akaun:', '',
      fence(['npx wrangler logout', 'npx wrangler login']), '',
      '> `npx wrangler login` buka browser — pilih akaun Cloudflare yang betul (guna incognito jika browser auto-login akaun lama). Jika `whoami` masih akaun lama, semak pemboleh ubah `CLOUDFLARE_API_TOKEN`.', '');
  }

  // ---- Bahagian ikut stack ----
  if (st.kind === 'cf') {
    L('## Langkah 1 — Cipta pangkalan data D1 (langkau jika sudah ada)', '',
      fence([`${appCd}`, 'npx wrangler d1 list', `# Kalau "${db}" TIDAK ada dalam senarai:`, `npx wrangler d1 create ${db}`]), '',
      `Salin \`database_id\` daripada output ke \`${st.cfgRel || 'app/wrangler.toml'}\` dalam blok \`[[d1_databases]]\` (jika belum diisi).`, '',
      '## Langkah 2 — Terapkan skema + data demo', '',
      fence([appCd, `npx wrangler d1 execute ${db} --remote --file=../schema.sql`]), '',
      '`schema.sql` selamat dijalankan berulang kali (guna `INSERT OR IGNORE`).', '');
  } else if (st.kind === 'post') {
    L('## Langkah 1 — Hyperdrive', '');
    if (st.dbBinding === 'hyperdrive') {
      L('Baca `Stack-Choice.md`: mod ini `hyperdrive`.', '',
        fence([appCd, 'npx wrangler hyperdrive list', '# Kalau belum ada:', 'npx wrangler hyperdrive create <nama-hyperdrive> --connection-string="<DATABASE_URL-anda>"']), '',
        `Letak \`id\` output ke blok \`hyperdrive\` dalam \`${st.cfgRel || 'app/worker/wrangler.jsonc'}\`.`, '');
    } else {
      L('Mod `direct` — **langkau Hyperdrive sepenuhnya**. Worker sambung terus guna `DATABASE_URL` (secret).', '');
    }
    L('## Langkah 2 — Skema PostgreSQL', '',
      fence([cd, '# Perlu psql. Tanpa psql, tampal schema.sql dalam panel SQL penyedia (cth. Neon).', 'psql "$env:DATABASE_URL" -f .\\schema.sql']), '',
      '> Sambungan DB WAJIB guna role **bukan-owner** (contoh `aph_app`); role owner melangkau RLS.', '');
  } else if (st.kind === 'fb') {
    L('## Langkah 1 — Env Firebase', '',
      fence([appCd, 'if (-not (Test-Path .env)) { Copy-Item .env.example .env }', 'notepad .env']), '',
      'Isi semua `VITE_FIREBASE_*` dengan nilai sebenar projek Firebase anda.', '',
      '## Langkah 2 — Deploy rules Firebase', '',
      fence([cd, 'npx firebase login', 'npx firebase deploy --only firestore:rules', 'npx firebase deploy --only storage']), '');
  } else if (st.kind === 'gas') {
    L('## Langkah 1 — Upload ke Apps Script', '',
      fence([`cd "${join(root, dirname(st.gasRel || '.'))}"`, 'npx @google/clasp login', '# Sekali sahaja jika belum ada .clasp.json:', 'npx @google/clasp create --type webapp --title "' + proj + '"', 'npx @google/clasp push']), '',
      '## Langkah 2 — Jalankan setup sekali', '',
      'Buka `script.google.com` → projek anda → pilih fungsi `setupSheet()` (atau nama sebenar dalam `struktur.gs`) → **Run** → luluskan kebenaran Google.', '',
      '## Langkah 3 — Deploy sebagai Web App', '',
      '1. **Deploy → New deployment → Web app**', '2. **Execute as:** `Me`', '3. **Who has access:** `Anyone` (awam) atau `Anyone with Google account` (dalaman)', '4. Salin URL Web App.', '',
      '> URL **bertukar** setiap kali buat deployment baharu. Kemas kini bookmark/pautan pengguna.', '');
  }

  if (st.kind === 'cf' || st.kind === 'post') {
    L('## Langkah 3 — Tetapkan secret', '');
    const sec = st.secrets.length ? st.secrets : ['JWT_SECRET'];
    const lines = [cfgCd || appCd];
    for (const s of sec) {
      if (s === 'JWT_SECRET') lines.push('# JWT_SECRET dijana automatik (tak perlu taip):', '"$([guid]::NewGuid().ToString() + [guid]::NewGuid().ToString())" | npx wrangler secret put JWT_SECRET');
      else lines.push(`# Akan diminta anda tampal nilai ${s}:`, `npx wrangler secret put ${s}`);
    }
    L(fence(lines), '');
    L('## Langkah 4 — Build & deploy', '',
      fence([appCd, 'npm install', 'npm run build', ...(cfgCd ? [cfgCd] : []), 'npx wrangler deploy']), '',
      'Output akhir memaparkan URL `https://<worker>.<subdomain>.workers.dev` — **salin URL itu** untuk langkah akhir.', '');
    if (st.kind === 'post') L('> Deploy mesti guna `wrangler.jsonc` lalai. **Jangan** guna `--config wrangler.local.jsonc` (config dev).', '');
  } else if (st.kind === 'fb') {
    L('## Langkah 3 — Build & deploy Pages', '',
      fence([appCd, 'npm install', 'npm run build', `# Sekali sahaja (langkau jika projek Pages sudah wujud):`, `npx wrangler pages project create ${proj} --production-branch=main`, `npx wrangler pages deploy dist --project-name=${proj}`]), '',
      '## Langkah 4 — WAJIB (manual, sekali): Authorized Domains Firebase', '',
      `Firebase Console → **Authentication → Settings → Authorized domains → Add domain** → \`${proj}.pages.dev\`. Tanpa ini, login produksi gagal.`, '');
  }

  // ---- Verify ----
  if (st.kind === 'cf' || st.kind === 'post') {
    L('## Langkah 5 — Semak ia hidup', '',
      fence([cfgCd || appCd, 'npx wrangler deployments list', `curl.exe -I ${urlHint}`,
        ...(st.kind === 'cf' ? [`npx wrangler d1 execute ${db} --remote --command "SELECT COUNT(*) AS n FROM users"`] : [])]), '',
      'Buka URL dalam browser: halaman mesti bukan kosong, log masuk akaun demo berfungsi, 0 console error.', '');
  } else if (st.kind === 'fb') {
    L('## Langkah 5 — Semak ia hidup', '', `Buka \`https://${proj}.pages.dev\`, uji log masuk sebenar, pastikan 0 console error.`, '');
  } else if (st.kind === 'gas') {
    L('## Langkah 4 — Semak ia hidup', '', 'Buka URL Web App → halaman log masuk dimuat → data demo masuk dalam Sheet.', '');
  }

  // ---- Rekod ----
  L('## Langkah Akhir — Rekod deploy (supaya versi & Master Progress kemas)', '',
    fence([cd, `node "${trackScript}" mark-deployed "${root}" --url ${urlHint}`]), '',
    'Gantikan URL dengan URL sebenar. Skrip ini kemas kini `version.json` + `mp_XXX_*.md` kepada `DEPLOYED_LIVE`. Tiada Git diperlukan.', '');

  // ---- Rollback ----
  L('## Rollback (jika ada masalah)', '');
  if (st.kind === 'cf') L(fence([appCd, 'npx wrangler deployments list', 'npx wrangler rollback', `# Backup D1 SEBELUM tukar skema:`, `npx wrangler d1 export ${db} --remote --output=backup-$(Get-Date -Format yyyyMMdd).sql`]), '');
  else if (st.kind === 'post') L(fence([cfgCd || appCd, 'npx wrangler deployments list', 'npx wrangler rollback', '# Backup DB: pg_dump ke fail lokal sebelum migrasi besar.']), '');
  else if (st.kind === 'fb') L('Guna senarai deployment di Cloudflare Pages dashboard → **Rollback** pada deployment lama. Rules Firebase: deploy semula versi rules sebelumnya.', '');
  else if (st.kind === 'gas') L('Apps Script → **Deploy → Manage deployments** → pilih versi lama. Tiada rollback automatik.', '');
  else L('Tidak berkaitan.', '');

  L('## Masalah biasa', '', '| Gejala | Punca | Penyelesaian |', '| :--- | :--- | :--- |',
    '| `wrangler` tak dijumpai | Belum pasang / PATH lama | Buka terminal baharu; `npm install -g wrangler` |',
    '| Salah akaun | Login lama | Ulang **Langkah 0** (`logout` → `login`) |',
    '| Halaman putih | SPA routing / build tak dibuat | Pastikan `npm run build` lulus sebelum deploy |',
    '| Login gagal di produksi | Secret / domain belum set | Semak **Langkah 3** (secret) atau Authorized Domains (Firebase) |',
    '');

  return { text: out.join('\n'), stack: st };
}

export function writeDeployManual(root, opts = {}) {
  root = resolve(root);
  const { text, stack } = buildManual(root, opts);
  const path = join(root, MANUAL_NAME);
  writeFileSync(path, text, 'utf8');
  return { path, stack: stack.kind, dbBinding: stack.dbBinding, file: relative(root, path) };
}

// CLI
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const folder = process.argv[2];
  if (!folder || !existsSync(resolve(folder))) {
    console.error('Usage: node deploy-guide.mjs <folder-projek> [--url <url-live>]');
    process.exit(2);
  }
  const ui = process.argv.indexOf('--url');
  const r = writeDeployManual(folder, { url: ui >= 0 ? process.argv[ui + 1] : undefined });
  console.log(JSON.stringify({ ok: true, action: 'DEPLOY_MANUAL', ...r }, null, 2));
}
