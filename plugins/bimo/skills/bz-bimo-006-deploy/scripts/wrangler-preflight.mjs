#!/usr/bin/env node
/**
 * bz-bimo-006-deploy — pra-flight Cloudflare sebelum deploy.
 *
 * Usage:
 *   node wrangler-preflight.mjs [folder-app] [--target <emel>] [--target-file <deploy-target.json>] [--target-account-id <id>]
 *
 * Output: JSON ke stdout. Medan utama:
 *   status       NODE_MISSING | WRANGLER_MISSING | LOGIN_REQUIRED | ACCOUNT_MISMATCH
 *                | NEEDS_ACCOUNT_CHOICE | READY
 *   loginState   LOGGED_IN | LOGIN_REQUIRED | UNKNOWN   (serasi dengan versi lama)
 *   account      emel akaun semasa (atau null)
 *   accounts     [{ name, id }] senarai akaun Cloudflare di bawah login semasa
 *   target       { email, accountId } akaun sasaran (atau null)
 *   actions      senarai tindakan untuk agent/pengguna
 *
 * Skrip ini TIDAK pernah login/logout sendiri. Agent mesti tanya pengguna dulu.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/* ---------- Fungsi tulen (diuji dalam tests/run-tests.mjs) ---------- */

/** Parse output `wrangler whoami` (teks). */
export function parseWhoami(text) {
  const txt = String(text || '');
  const notAuth = /not authenticated|not logged in|please (run )?`?wrangler login|authentication required/i.test(txt);
  const emailMatch =
    txt.match(/associated with the email\s+([\w.+-]+@[\w.-]+\.[A-Za-z]{2,})/i) ||
    txt.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}/);
  const email = emailMatch ? (emailMatch[1] || emailMatch[0]).replace(/[.,]$/, '') : null;
  const accounts = [];
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/│\s*(.+?)\s*│\s*([0-9a-f]{32})\s*│/i);
    if (m) accounts.push({ name: m[1].trim(), id: m[2].toLowerCase() });
  }
  let authType = null;
  if (/OAuth Token/i.test(txt)) authType = 'oauth';
  else if (/API Token|CLOUDFLARE_API_TOKEN|Global API Key/i.test(txt)) authType = 'api-token';
  let state = 'UNKNOWN';
  if (notAuth && !email && accounts.length === 0) state = 'LOGIN_REQUIRED';
  else if (email || accounts.length > 0 || authType) state = 'LOGGED_IN';
  return { state, authType, email, accounts };
}

/**
 * Tentukan status keseluruhan.
 * input: { nodeOk, wranglerInstalled, npxOk, who (hasil parseWhoami | null), target, envToken }
 */
export function decide({ nodeOk, wranglerInstalled, npxOk, who, target, envToken }) {
  const out = { status: 'READY', accountState: 'N/A', accountChoiceRequired: false, actions: [], warnings: [] };
  if (!nodeOk) {
    out.status = 'NODE_MISSING';
    out.actions.push('Node.js 18+ tiada. Tawarkan pasang: winget install OpenJS.NodeJS.LTS (atau https://nodejs.org), tunggu persetujuan pengguna, kemudian buka terminal baharu dan jalankan pra-flight semula.');
    return out;
  }
  if (!wranglerInstalled) {
    out.status = 'WRANGLER_MISSING';
    out.actions.push('Wrangler belum dipasang. Tawarkan: npm install -g wrangler (disyorkan). Alternatif: devDependency projek, atau npx sahaja' + (npxOk ? '.' : ' (npx pun tak ditemui - semak pemasangan Node).'));
    return out;
  }
  if (envToken) {
    out.warnings.push('CLOUDFLARE_API_TOKEN / CLOUDFLARE_API_KEY ditetapkan dalam environment. Ia mengatasi login OAuth, jadi wrangler logout TIDAK akan menukar akaun. Beritahu pengguna: buang/tukar token itu dahulu jika mahu akaun lain.');
  }
  if (!who || who.state === 'LOGIN_REQUIRED') {
    out.status = 'LOGIN_REQUIRED';
    out.actions.push('Belum login. Minta persetujuan pengguna, kemudian jalankan: wrangler login (browser akan terbuka), dan sahkan dengan wrangler whoami.');
    return out;
  }
  if (who.state !== 'LOGGED_IN') {
    out.status = 'NEEDS_ACCOUNT_CHOICE';
    out.accountState = 'UNKNOWN';
    out.actions.push('Status login tak dapat dipastikan. Jalankan wrangler whoami dan papar output kepada pengguna.');
    return out;
  }
  const hasTarget = !!(target && (target.email || target.accountId));
  if (!hasTarget) {
    out.status = 'NEEDS_ACCOUNT_CHOICE';
    out.accountState = 'NO_TARGET';
    out.accountChoiceRequired = true;
    out.actions.push('Papar akaun semasa kepada pengguna dan tanya: guna akaun ini, atau tukar ke akaun lain? Simpan pilihan dalam outputPRD/<projek>/deploy-target.json.');
    return out;
  }
  const emailOk = target.email ? !!who.email && who.email.toLowerCase() === String(target.email).toLowerCase() : null;
  const idOk = target.accountId ? who.accounts.some((a) => a.id === String(target.accountId).toLowerCase()) : null;
  const checks = [emailOk, idOk].filter((v) => v !== null);
  const matched = checks.length > 0 && checks.every(Boolean);
  if (!matched) {
    out.status = 'ACCOUNT_MISMATCH';
    out.accountState = 'MISMATCH';
    out.accountChoiceRequired = true;
    out.actions.push('Akaun semasa (' + (who.email || 'tidak diketahui') + ') TIDAK sama dengan sasaran (' + (target.email || target.accountId) + '). Tanya pengguna: kekal akaun semasa (kemas kini deploy-target.json) atau tukar akaun (wrangler logout -> wrangler login -> whoami).');
    return out;
  }
  if (who.accounts.length > 1 && !target.accountId) {
    out.accountChoiceRequired = true;
    out.actions.push('Login ini mempunyai ' + who.accounts.length + ' akaun Cloudflare. Tanya pengguna akaun mana, simpan accountId dalam deploy-target.json, dan guna CLOUDFLARE_ACCOUNT_ID semasa arahan wrangler.');
  }
  out.accountState = 'MATCH';
  out.status = out.accountChoiceRequired ? 'NEEDS_ACCOUNT_CHOICE' : 'READY';
  return out;
}

/* ---------- Bahagian CLI ---------- */

function parseArgs(argv) {
  const a = { cwd: null, target: null, targetFile: null, targetAccountId: null };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--target') a.target = argv[++i];
    else if (v === '--target-file') a.targetFile = argv[++i];
    else if (v === '--target-account-id') a.targetAccountId = argv[++i];
    else if (!v.startsWith('--') && !a.cwd) a.cwd = v;
  }
  return a;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  let cwd = args.cwd ? resolve(args.cwd) : process.cwd();
  if (!existsSync(cwd)) cwd = process.cwd();

  const run = (cmd, timeout = 120000) => {
    const r = spawnSync(cmd, { cwd, shell: true, timeout, encoding: 'utf8' });
    return { code: r.status, out: ((r.stdout || '') + (r.stderr || '')).trim(), err: r.error ? r.error.message : null };
  };

  const result = {
    cwd, node: null, nodeOk: false,
    wrangler: null, wranglerOk: false, wranglerSource: null, npxOk: false,
    status: 'UNKNOWN', loginState: 'UNKNOWN', authType: null,
    account: null, accounts: [], target: null, accountState: 'N/A',
    accountChoiceRequired: false, envToken: false, actions: [], warnings: [],
  };

  /* 1. Node */
  const nv = run('node --version', 30000);
  result.node = nv.out.split('\n')[0] || null;
  result.nodeOk = nv.code === 0 && /^v\d+/.test(result.node || '');

  /* 2. Wrangler: global dahulu, kemudian lokal. npx hanya fallback (tidak dianggap "terpasang"). */
  let whoCmd = null;
  if (result.nodeOk) {
    const localBin = join(cwd, 'node_modules', '.bin', process.platform === 'win32' ? 'wrangler.cmd' : 'wrangler');
    const candidates = [{ cmd: 'wrangler --version', who: 'wrangler whoami', source: 'global' }];
    if (existsSync(localBin)) candidates.push({ cmd: '"' + localBin + '" --version', who: '"' + localBin + '" whoami', source: 'local (node_modules)' });
    for (const c of candidates) {
      const r = run(c.cmd, 60000);
      const ver = r.out.split('\n').map((l) => l.trim()).find((l) => /\d+\.\d+\.\d+/.test(l));
      if (r.code === 0 && ver) {
        result.wrangler = ver; result.wranglerOk = true; result.wranglerSource = c.source; whoCmd = c.who; break;
      }
    }
    result.npxOk = run('npx --version', 30000).code === 0;
  }

  /* 3. Akaun sasaran */
  let target = null;
  if (args.targetFile && existsSync(args.targetFile)) {
    try { target = JSON.parse(readFileSync(args.targetFile, 'utf8')); } catch { result.warnings.push('deploy-target.json rosak - diabaikan.'); }
  }
  if (args.target) target = { ...(target || {}), email: args.target };
  if (args.targetAccountId) target = { ...(target || {}), accountId: args.targetAccountId };
  result.target = target;

  result.envToken = !!(process.env.CLOUDFLARE_API_TOKEN || process.env.CLOUDFLARE_API_KEY);

  /* 4. whoami */
  let who = null;
  if (result.wranglerOk) {
    const w = run(whoCmd, 120000);
    who = parseWhoami(w.out);
    result.loginState = who.state;
    result.authType = who.authType;
    result.account = who.email;
    result.accounts = who.accounts;
  }

  const d = decide({ nodeOk: result.nodeOk, wranglerInstalled: result.wranglerOk, npxOk: result.npxOk, who, target, envToken: result.envToken });
  result.status = d.status;
  result.accountState = d.accountState;
  result.accountChoiceRequired = d.accountChoiceRequired;
  result.actions.push(...d.actions);
  result.warnings.push(...d.warnings);

  console.log(JSON.stringify(result, null, 2));
  process.exit(result.nodeOk ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
