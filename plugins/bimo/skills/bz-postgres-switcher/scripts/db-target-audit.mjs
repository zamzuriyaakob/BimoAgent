// ============================================================
// db-target-audit.mjs - Audit satu target PostgreSQL untuk modul switcher.
//
// Outputs: versi server, cap jari provider, role semasa, senarai jadual
// dengan status RLS + bilangan baris, dan sama ada role adalah owner.
//
// Usage (Windows PowerShell, dari folder app/worker projek):
//   $env:DATABASE_URL='postgresql://...'
//   node <skill>/scripts/db-target-audit.mjs
//
// Guna connection string DIRECT (tanpa sufiks -pooler) - PgBouncer
// transaction mode tidak paparkan pg_catalog dengan lengkap.
//
// Memerlukan pakej 'postgres' - semuanya dalam app/worker/node_modules.
// ============================================================

import postgres from 'postgres';

const url = process.env.DATABASE_URL || process.env.TARGET_DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL wajib diisi.');
  process.exit(1);
}

// Cap jari provider dari host connection string.
function detectProvider(host) {
  const h = String(host || '').toLowerCase();
  if (!h) return 'unknown';
  if (h.includes('neon.tech')) return 'neon';
  if (h.includes('supabase.co')) return 'supabase';
  if (h.includes('rds.amazonaws.com')) return 'aws-rds';
  if (h.includes('railway.app')) return 'railway';
  if (h.includes('database.azure.com') || h.includes('postgres.database.azure.com')) return 'azure';
  if (h === 'localhost' || h === '127.0.0.1' || h.endsWith('.local')) return 'local';
  return 'self-hosted';
}

function maskUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.password) u.password = '****';
    return u.toString();
  } catch {
    return '(tidak boleh di-parse)';
  }
}

let host = '';
try { host = new URL(url).hostname; } catch { host = ''; }
const provider = detectProvider(host);

const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });

const report = { provider, target: maskUrl(url), server: null, currentUser: null, isOwner: false, tables: [], warnings: [], errors: [] };

try {
  const [ver] = await sql`select version() as v`;
  report.server = ver ? String(ver.v).split(' on ')[0] : 'unknown';

  const [ctx] = await sql`select current_user as u, current_database() as d, current_setting('is_superuser') as su`;
  report.currentUser = ctx.u;
  report.database = ctx.d;
  report.isSuperuser = ctx.su === 'on';

  // Adakah role semasa pemilik jadual app? Owners melintas RLS.
  const own = await sql`
    select count(*)::int as n
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    join pg_roles r on r.oid = c.relowner
    where n.nspname = 'public' and c.relkind = 'r' and r.rolname = ${ctx.u}
  `;
  report.isOwner = own[0].n > 0;
  report.ownedTableCount = own[0].n;

  const rows = await sql`
    select c.relname as table,
           c.relrowsecurity as rls,
           (select count(*) from pg_policies p
              where p.schemaname = 'public' and p.tablename = c.relname) as policies
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
    order by c.relname
  `;

  for (const r of rows) {
    let count = null;
    try {
      const [cnt] = await sql.unsafe(`select count(*)::int as n from public."${r.table}"`);
      count = cnt.n;
    } catch (e) {
      count = null;
      report.errors.push(`${r.table}: COUNT gagal - ${String(e.message).slice(0, 120)}`);
    }
    report.tables.push({ table: r.table, rls: r.rls === true, policies: Number(r.policies) || 0, rows: count });
  }

  report.totalRows = report.tables.reduce((a, t) => a + (t.rows || 0), 0);
  report.missingRls = report.tables.filter((t) => !t.rls).map((t) => t.table);
  report.noPolicy = report.tables.filter((t) => t.rls && t.policies === 0).map((t) => t.table);

  if (report.isOwner) report.warnings.push('BLOCKER: role semasa adalah PEMILIK jadual - RLS tidak dikuatkuasakan (owner melintas RLS).');
  if (report.missingRls.length) report.warnings.push('BLOCKER: ' + report.missingRls.length + ' jadual tiada RLS: ' + report.missingRls.join(', '));
  if (report.noPolicy.length) report.warnings.push('BLOCKER: ' + report.noPolicy.length + ' jadual ada RLS tapi tiada policy: ' + report.noPolicy.join(', '));
  if (provider === 'unknown') report.warnings.push('Provider tidak dikenali - tanya pengguna, jangan teka.');

  console.log(JSON.stringify(report, null, 2));
} catch (e) {
  console.error('AUDIT GAGAL: ' + String(e.message));
  console.error('URL cuba: ' + maskUrl(url));
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
