#!/usr/bin/env node
/**
 * bz-bimo-006-deploy — pra-flight Cloudflare sebelum deploy.
 *
 * Usage: node wrangler-preflight.mjs [folder-app]
 * Output: JSON ke stdout (status + senarai tindakan perlu).
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const cwd = process.argv[2] ? process.argv[2] : process.cwd();

function run(cmd, timeout = 300000) {
  const r = spawnSync(cmd, { cwd, shell: true, timeout, encoding: 'utf8' });
  return {
    code: r.status,
    out: ((r.stdout || '') + (r.stderr || '')).trim(),
    err: r.error ? r.error.message : null,
  };
}

const result = {
  cwd,
  node: null,
  nodeOk: false,
  wrangler: null,
  wranglerOk: false,
  wranglerSource: null,
  loginState: 'UNKNOWN',
  account: null,
  actions: [],
};

/* 1. Node */
const nv = run('node --version', 30000);
result.node = nv.out.split('\n')[0] || null;
result.nodeOk = nv.code === 0 && /^v\d+/.test(result.node || '');
if (!result.nodeOk) {
  result.actions.push('Node.js 18+ diperlukan - install dari https://nodejs.org');
}

/* 2. Wrangler - cuba lokal, then npx, then global */
const localBin = join(cwd, 'node_modules', '.bin', process.platform === 'win32' ? 'wrangler.cmd' : 'wrangler');
const candidates = [];
if (existsSync(localBin)) candidates.push({ cmd: '"' + localBin + '" --version', source: 'local (node_modules)' });
candidates.push({ cmd: 'npx --yes wrangler --version', source: 'npx' });
candidates.push({ cmd: 'wrangler --version', source: 'global' });

for (const c of candidates) {
  const r = run(c.cmd);
  if (r.code === 0 && r.out) {
    result.wrangler = r.out.split('\n')[0].trim();
    result.wranglerOk = true;
    result.wranglerSource = c.source;
    break;
  }
}
if (!result.wranglerOk) {
  result.actions.push('Wrangler tidak tersedia - jalankan: npm install -g wrangler');
}

/* 3. Status login */
if (result.wranglerOk) {
  const who = run('npx --yes wrangler whoami');
  const txt = who.out || '';
  const email = txt.match(/[\w.+-]+@[\w-]+\.[A-Za-z]{2,}/);
  const notAuth = /not authenticated|not logged in|please login|authentication required/i.test(txt);
  if (notAuth && !email) {
    result.loginState = 'LOGIN_REQUIRED';
    result.actions.push('Pengguna perlu login sekali: npx wrangler login (browser akan terbuka)');
  } else if (email) {
    result.loginState = 'LOGGED_IN';
    result.account = email[0];
  } else {
    result.loginState = 'UNKNOWN';
    result.actions.push('Status login tak pasti - semak npx wrangler whoami secara manual');
  }
} else {
  result.loginState = 'UNKNOWN';
}

console.log(JSON.stringify(result, null, 2));
process.exit(result.nodeOk ? 0 : 1);
