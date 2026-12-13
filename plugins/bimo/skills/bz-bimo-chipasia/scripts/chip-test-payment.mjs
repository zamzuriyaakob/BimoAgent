#!/usr/bin/env node
/**
 * bz-bimo-chipasia - cipta purchase test RM 1.00 dan print checkout_url.
 *
 * Usage: node chip-test-payment.mjs [folder-projek]
 *
 * Credential dibaca dari environment variable, atau dari fail .env / .dev.vars
 * dalam folder projek (CHIP_SECRET_KEY, CHIP_BRAND_ID).
 * Tiada dependency luar - guna fetch bawaan Node 18+.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_URL = 'https://gate.chip-in.asia/api/v1';

function loadEnvFile(folder) {
  const out = {};
  for (const name of ['.env', '.dev.vars', '.env.local']) {
    const p = join(folder, name);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!m) continue;
      const value = m[2].trim().replace(/^["']|["']$/g, '');
      if (value) out[m[1]] = value;
    }
  }
  return out;
}

const folder = resolve(process.argv[2] || process.cwd());
const fileEnv = loadEnvFile(folder);
const secretKey = process.env.CHIP_SECRET_KEY || fileEnv.CHIP_SECRET_KEY;
const brandId = process.env.CHIP_BRAND_ID || fileEnv.CHIP_BRAND_ID;

if (!secretKey || !brandId) {
  console.error('Kekurangan credential.');
  console.error('Perlukan CHIP_SECRET_KEY dan CHIP_BRAND_ID.');
  console.error('Dapatkan dari https://portal.chip-in.asia/collect -> Developers (toggle Test Mode ON untuk development).');
  console.error('Letak dalam ' + join(folder, '.env') + ' atau set sebagai environment variable.');
  process.exit(2);
}

const payload = {
  client: { email: process.env.CHIP_TEST_EMAIL || 'test@example.com' },
  purchase: {
    currency: 'MYR',
    products: [{ name: 'Test Item (BZ-Chip)', price: 100, quantity: 1 }],
  },
  brand_id: brandId,
  success_callback: 'https://example.com/payment/success',
  failure_callback: 'https://example.com/payment/failure',
  reference: 'BZ-CHIP-TEST-' + Date.now(),
};

console.log('Mencipta purchase test RM 1.00 ...');
console.log('Brand ID: ' + brandId);

const res = await fetch(BASE_URL + '/purchases/', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + secretKey,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(payload),
});

const text = await res.text();

if (!res.ok) {
  console.error('\nGAGAL - HTTP ' + res.status);
  console.error(text);
  console.error('\nSemak: key betul (Test Mode?), brand_id betul, dan field wajib ada.');
  process.exit(1);
}

let json;
try {
  json = JSON.parse(text);
} catch {
  console.error('\nGAGAL - response bukan JSON:');
  console.error(text);
  process.exit(1);
}

if (!json.checkout_url) {
  console.error('\nGAGAL - tiada checkout_url dalam response:');
  console.error(JSON.stringify(json, null, 2));
  process.exit(1);
}

console.log('\nCredential berfungsi.');
console.log('Purchase ID: ' + json.id);
console.log('Status: ' + json.status);
console.log('\nBuka URL ini dalam browser untuk test bayaran:');
console.log(json.checkout_url);
console.log('\nGuna TEST Mode key. Live key boleh mencetuskan caj sebenar.');
