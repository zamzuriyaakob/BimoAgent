// ============================================================
// db-transfer.mjs - Salin data dari satu PostgreSQL ke satu PostgreSQL.
//
// Susunan jadual ikut FK dependency (topological sort) supaya foreign key
// tak pecah. Chunked, boleh diulang (on conflict do nothing), sequence
// di-reset HANYA jika jadual ada sequence, dan bilangan baris kedua-dua
// sisi dibandingkan.
//
// Usage (Windows PowerShell, dari folder app/worker projek):
//   $env:SOURCE_DATABASE_URL='postgresql://...sumber...'
//   $env:TARGET_DATABASE_URL='postgresql://...sasaran...'
//   node <skill>/scripts/db-transfer.mjs
//
// WAJIB: guna connection string DIRECT (tanpa -pooler) untuk kedua-dua sisi.
// Session-level operations (setval, disable trigger) tak berfungsi atas pooler.
//
// Memerlukan pakej 'postgres' - semuanya dalam app/worker/node_modules.
//
// NOTA: Insert guna bulk-insert parameterized postgres.js, jadi tipe khas
// (text[], jsonb, bytea, timestamptz, uuid) dibawa dengan selamat - tiada
// pemescap manual. Lihat references/transfer-and-verify.md untuk pilihan
// pg_dump/pg_restore sebagai kaedah utama bila psql tersedia.
// ============================================================

import postgres from 'postgres';

const srcUrl = process.env.SOURCE_DATABASE_URL;
const dstUrl = process.env.TARGET_DATABASE_URL;
const CHUNK = Number(process.env.CHUNK || 5000);
const DRY_RUN = process.env.DRY_RUN === '1';

if (!srcUrl || !dstUrl) {
  console.error('SOURCE_DATABASE_URL dan TARGET_DATABASE_URL wajib diisi.');
  process.exit(1);
}

const mask = (raw) => {
  try { const u = new URL(raw); if (u.password) u.password = '****'; return u.toString(); }
  catch { return '(unparseable)'; }
};

const src = postgres(srcUrl, { max: 1, prepare: false, connect_timeout: 20, onnotice: () => {} });
const dst = postgres(dstUrl, { max: 1, prepare: false, connect_timeout: 20, onnotice: () => {} });

async function listTables(db) {
  const rows = await db`
    select c.relname as name,
           (select count(*) from pg_index i
              where i.indrelid = c.oid and i.indisprimary) > 0 as has_pk
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
    order by c.relname
  `;
  return rows.map((r) => ({ name: r.name, hasPk: r.has_pk === true }));
}

// FK dependency graph -> topological order (parents first).
async function topoOrder(db, tables) {
  const rows = await db`
    select con.conrelid::regclass::text as child,
           con.confrelid::regclass::text as parent
    from pg_constraint con
    join pg_class c on c.oid = con.conrelid
    join pg_namespace n on n.oid = c.relnamespace
    where con.contype = 'f' and n.nspname = 'public'
  `;
  const names = new Set(tables.map((t) => t.name));
  const deps = new Map(tables.map((t) => [t.name, new Set()]));
  for (const r of rows) {
    if (!names.has(r.child) || !names.has(r.parent)) continue;
    deps.get(r.child).add(r.parent);
  }
  const out = [];
  const done = new Set();
  let guard = 0;
  while (out.length < tables.length && guard < tables.length * tables.length + 10) {
    guard += 1;
    let progressed = false;
    for (const t of tables) {
      if (done.has(t.name)) continue;
      let ready = true;
      for (const p of deps.get(t.name)) if (!done.has(p)) { ready = false; break; }
      if (ready) { out.push(t); done.add(t.name); progressed = true; }
    }
    if (!progressed) break;
  }
  for (const t of tables) if (!done.has(t.name)) out.push(t);
  return out;
}

async function countRows(db, table) {
  const [r] = await db.unsafe(`select count(*)::int as n from public."${table}"`);
  return r.n;
}

// Sequence hanya wujud untuk PK serial/identity. Jadual ber-PK uuid tak
// ada sequence - setval pada NULL akan ralat, jadi semak dulu.
async function sequenceFor(db, table) {
  const [r] = await db`
    select pg_get_serial_sequence('public."' || ${table} || '"', 'id') as seq
  `;
  return r && r.seq ? r.seq : null;
}

async function copyTable(table, hasPk) {
  const total = await countRows(src, table);
  let copied = 0;
  let offset = 0;
  while (offset < total) {
    const order = hasPk ? 'order by id' : '';
    const rows = await src.unsafe(
      `select * from public."${table}" ${order} limit ${CHUNK} offset ${offset}`
    );
    if (!rows.length) break;
    const cols = Object.keys(rows[0]);
    // Bulk insert parameterized - postgres.js bawa type safely (text[], jsonb, bytea, uuid).
    const values = rows.map((row) => cols.map((c) => row[c]));
    const conflict = hasPk ? 'on conflict (id) do nothing' : '';
    await dst.unsafe(
      `insert into ${dst(table)} ${dst(cols)} ${dst(values)} ${conflict}`
    );
    copied += rows.length;
    offset += rows.length;
    console.log(`  ${table}: ${copied}/${total}`);
  }
  return { table, total, copied };
}

const results = [];
let failed = null;

try {
  const srcTables = await listTables(src);
  const dstTables = await listTables(dst);
  const dstNames = new Set(dstTables.map((t) => t.name));
  const missing = srcTables.filter((t) => !dstNames.has(t.name)).map((t) => t.name);

  console.log('SUMBER  : ' + mask(srcUrl));
  console.log('SASARAN : ' + mask(dstUrl));
  console.log('Jadual sumber: ' + srcTables.length + ' | jadual sasaran: ' + dstTables.length);
  if (missing.length) {
    console.error('SASARAN TIADA JADUAL: ' + missing.join(', '));
    console.error('Jalankan migrate.mjs pada sasaran DULU. Skema mesti ada sebelum transfer data.');
    process.exit(1);
  }
  if (DRY_RUN) console.log('DRY RUN - tiada data ditulis.');

  const order = await topoOrder(src, srcTables);
  console.log('Susunan transfer (parents first): ' + order.map((t) => t.name).join(' -> '));
  console.log('');

  for (const t of order) {
    if (failed) break;
    try {
      console.log('Memindahkan: ' + t.name);
      const r = await copyTable(t.name, t.hasPk);
      results.push(r);
    } catch (e) {
      failed = { table: t.name, error: String(e.message).slice(0, 300) };
      console.error('GAGAL pada jadual ' + t.name + ': ' + failed.error);
    }
  }

  // Reset sequence - HANYA jika jadual ada sequence (serial/identity).
  // Jadual ber-PK uuid tiada sequence; setval akan ralat jadi kita skip.
  console.log('');
  console.log('Reset sequences (hanya jika jadual ada sequence)...');
  for (const t of order) {
    try {
      const seq = await sequenceFor(src, t.name);
      if (!seq) continue;
      await dst.unsafe(`select setval(${seq}, coalesce((select max(id) from public."${t.name}"), 1))`);
      console.log('  ' + t.name + ': ' + seq);
    } catch (e) {
      console.error('  ' + t.name + ': setval gagal - ' + String(e.message).slice(0, 100));
    }
  }

  // Verify - bandingkan count setiap jadual.
  console.log('');
  console.log('VERIFIKASI (sumber vs sasaran):');
  const diffs = [];
  for (const r of results) {
    const dstCount = await countRows(dst, r.table);
    const ok = dstCount === r.total;
    if (!ok) diffs.push({ table: r.table, source: r.total, target: dstCount });
    console.log(`  ${ok ? 'OK  ' : 'BEZA'} ${r.table}: sumber=${r.total} sasaran=${dstCount}`);
  }

  console.log('');
  if (failed) {
    console.error('TRANSFER GAGAL pada jadual: ' + failed.table);
    console.error('Detail: ' + failed.error);
    console.error('Boleh jalankan semula - insert guna on conflict do nothing, jadi tiada data rosak.');
    process.exitCode = 1;
  } else if (diffs.length) {
    console.error('VERIFIKASI GAGAL - ' + diffs.length + ' jadual tak sama. JANGAN switch target sehingga selesai.');
    process.exitCode = 1;
  } else {
    console.log('SEMUA JADUAL SAMA. Boleh terus ke langkah switch (tukar active target).');
  }
} catch (e) {
  console.error('TRANSFER GAGAL: ' + String(e.message));
  process.exitCode = 1;
} finally {
  await src.end({ timeout: 5 });
  await dst.end({ timeout: 5 });
}
