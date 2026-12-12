#!/usr/bin/env node
/**
 * Ujian regresi untuk bz-bimo-006-deploy/scripts/wrangler-preflight.mjs
 * Jalankan: node skills/bz-bimo-006-deploy/tests/run-tests.mjs
 * Tiada login/logout atau panggilan rangkaian - hanya fungsi tulen + fixture teks.
 */
import { parseWhoami, decide } from '../scripts/wrangler-preflight.mjs';

const ID_A = 'a'.repeat(32);
const ID_B = 'b'.repeat(32);

const tbl = (rows) =>
  ['┌───┬───┐', '│ Account Name │ Account ID │', '├───┼───┤', ...rows.map(([n, i]) => `│ ${n} │ ${i} │`), '└───┴───┘'].join('\n');

const WHO_A = `👋 You are logged in with an OAuth Token, associated with the email aa@gmail.com.\n${tbl([["aa's Account", ID_A]])}\n🔓 Token Permissions:`;
const WHO_B = `👋 You are logged in with an OAuth Token, associated with the email BB@Gmail.com.\n${tbl([["bb's Account", ID_B]])}`;
const WHO_MULTI = `👋 You are logged in with an OAuth Token, associated with the email aa@gmail.com.\n${tbl([['Peribadi', ID_A], ['Syarikat', ID_B]])}`;
const WHO_NONE = 'Getting User settings...\nYou are not authenticated. Please run `wrangler login`.';
const WHO_TOKEN = `You are logged in with an API Token. Unable to retrieve email for this user.\n${tbl([['CI', ID_A]])}`;

const base = { nodeOk: true, wranglerInstalled: true, npxOk: true, envToken: false, target: null };
const cases = [];
const t = (name, fn) => cases.push({ name, fn });
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || 'eq'}: dapat ${JSON.stringify(a)}, jangka ${JSON.stringify(b)}`); };

t('parse: OAuth + emel + 1 akaun', () => {
  const w = parseWhoami(WHO_A);
  eq(w.state, 'LOGGED_IN'); eq(w.email, 'aa@gmail.com'); eq(w.authType, 'oauth'); eq(w.accounts.length, 1); eq(w.accounts[0].id, ID_A);
});
t('parse: belum login', () => eq(parseWhoami(WHO_NONE).state, 'LOGIN_REQUIRED'));
t('parse: API token tanpa emel', () => {
  const w = parseWhoami(WHO_TOKEN);
  eq(w.state, 'LOGGED_IN'); eq(w.email, null); eq(w.authType, 'api-token');
});
t('parse: banyak akaun', () => eq(parseWhoami(WHO_MULTI).accounts.length, 2));
t('node tiada -> NODE_MISSING', () => eq(decide({ ...base, nodeOk: false, who: null }).status, 'NODE_MISSING'));
t('wrangler tiada -> WRANGLER_MISSING', () => eq(decide({ ...base, wranglerInstalled: false, who: null }).status, 'WRANGLER_MISSING'));
t('belum login -> LOGIN_REQUIRED', () => eq(decide({ ...base, who: parseWhoami(WHO_NONE) }).status, 'LOGIN_REQUIRED'));
t('login tapi tiada sasaran -> NEEDS_ACCOUNT_CHOICE (NO_TARGET)', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_A) });
  eq(d.status, 'NEEDS_ACCOUNT_CHOICE'); eq(d.accountState, 'NO_TARGET'); eq(d.accountChoiceRequired, true);
});
t('aa login, sasaran bb -> ACCOUNT_MISMATCH', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_A), target: { email: 'bb@gmail.com' } });
  eq(d.status, 'ACCOUNT_MISMATCH'); eq(d.accountState, 'MISMATCH');
});
t('emel sama (tak sensitif huruf) -> READY', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_B), target: { email: 'bb@gmail.com' } });
  eq(d.status, 'READY'); eq(d.accountState, 'MATCH');
});
t('banyak akaun + tiada accountId -> NEEDS_ACCOUNT_CHOICE', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_MULTI), target: { email: 'aa@gmail.com' } });
  eq(d.status, 'NEEDS_ACCOUNT_CHOICE'); eq(d.accountState, 'MATCH');
});
t('banyak akaun + accountId sah -> READY', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_MULTI), target: { email: 'aa@gmail.com', accountId: ID_B } });
  eq(d.status, 'READY');
});
t('accountId bukan milik login -> ACCOUNT_MISMATCH', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_A), target: { accountId: ID_B } });
  eq(d.status, 'ACCOUNT_MISMATCH');
});
t('API token tanpa emel + sasaran emel -> ACCOUNT_MISMATCH', () => {
  const d = decide({ ...base, who: parseWhoami(WHO_TOKEN), target: { email: 'aa@gmail.com' } });
  eq(d.status, 'ACCOUNT_MISMATCH');
});
t('env token ditetapkan -> amaran', () => {
  const d = decide({ ...base, envToken: true, who: parseWhoami(WHO_A), target: { email: 'aa@gmail.com' } });
  eq(d.status, 'READY'); eq(d.warnings.length, 1);
});

let pass = 0, fail = 0;
for (const c of cases) {
  try { c.fn(); pass++; console.log('PASS ', c.name); }
  catch (e) { fail++; console.log('FAIL ', c.name, '-', e.message); }
}
console.log(`\n${pass}/${cases.length} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
