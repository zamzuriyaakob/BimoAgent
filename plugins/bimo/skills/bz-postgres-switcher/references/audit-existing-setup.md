# Rujukan 1: Audit Setup Postgres Sedia Ada

Audit ini dijalankan **sebelum** sebarang modul switcher direka. Tanpa audit, reka bentuk switcher boleh berdasarkan andaian salah (contoh:venir bahawa `DATABASE_URL` masih mengawal DB apabila sebenarnya Hyperdrive yang mengawal).

---

## 1. Files Yang Mesti Dibaca

| Fail | Apa Yang Dicari |
| :--- | :--- |
| `app/worker/src/db.js` | `getSql(env)` — **tempat** yang switcher perlu ubah |
| `app/worker/wrangler.jsonc` | Binding `hyperdrive`, `assets`, `compatibility_flags` |
| `app/worker/.dev.vars.example` | Nama rahsia sedia ada |
| `schema.sql` | Jumlah jadual, fungsi GUC, policy RLS |
| `app/worker/scripts/*` | Skrip migrate / create-role yang boleh diguna semula |

**Kunci yang perlu disahkan dalam `db.js`:**

```js
const url = env?.HYPERDRIVE?.connectionString || env?.DATABASE_URL || '';
```

if baris ini wujud, **Hyperdrive mendahului** `DATABASE_URL`. Maksud: walaupun admin tukar `DATABASE_URL`, DB **tidak** bertukar selagi Hyperdrive binding masih ada. Ini punca yang paling kerap — switcher yang "tak berfungsi" sebab Hyperdrive masih menang.

---

## 2. Audit Script

```powershell
cd <project>/app/worker
$env:DATABASE_URL='<connection string>'
node <skill>/scripts/db-target-audit.mjs
```

Output skrip: versi server, cap jari provider, role semasa, senarai jadual dengan status RLS + bilangan baris, dan sama ada role semasa ialah pemilik jadual.

**Nilai `DATABASE_URL` yang betul untuk audit:** gunakan **direct** (tanpa sufiks `-pooler`) — skrip audit perlu bypass PgBouncer untuk baca metadata `pg_catalog` yang lengkap.

---

## 3. Membaca Hasil Audit

### 3.1 Cap Jari Provider — dari host connection string

| Corak host | Provider |
| :--- | :--- |
| `*.neon.tech` | Neon |
| `*.supabase.co` | Supabase (Database sahaja — bukan Auth/Storage) |
| `*.rds.amazonaws.com` | AWS RDS |
| `*.railway.app` | Railway |
| `*.database.azure.com` / `*.postgres.database.azure.com` | Azure Database for PostgreSQL |
| `localhost` / `127.0.0.1` / `*.local` | Local |
| Lain-lain | Self-hosted / lain — **tanya pengguna**, jangan teka |

### 3.2 Peranan Sambungan — blocker terbesar

| Situasi | Implication |
| :--- | :--- |
| Role **bukan** pemilik jadual (`aph_app`) | RLS benar-benar dikuatkuasakan. Keadaan sihat. |
| Role **pemilik jadual** | Pemilik **melintas** RLS secara default (`relforcerowsecurity = false`). Semua policy kelihatan ada tetapi **tidak dikuatkuasakan**. **BLOCKER.** |

Blocker ini muncul kerana `schema.sql` dibina dengan `CREATE TABLE` oleh role owner, kemudian aplikasi disambung sebagai role owner juga. Fix: jalankan `scripts/create-db-role.mjs` pada **kedua-dua** sisi untuk cipta role aplikasi bukan-owner, kemudian sambung aplikasi sebagai role itu.

> Peranan **migration** (owner) dan peranan **runtime** (app) mesti **berbeza**. Script `create-db-role.mjs` sudah menghasilkan baris `DATABASE_URL=` untuk role aplikasi — gunanya.

### 3.3 Liputan RLS

Setiap jadual **rekod** mesti ada `enable row level security` + minimal satu policy. Audit laporkan jadual tanpa RLS sebagai **BLOCKER** — jadual itu terbuka kepada sesiapa yang boleh menyambung.

Jadual biasanya **boleh** tanpa RLS: `app_settings` jika ia hanya boleh tulis owner, tetapi tetap **wajib ada** policy. Klasifikasi mengikut fungsi, bukan ikut nama.

### 3.4 Bilangan Baris

Jumlah baris menentukan:
- saiz chunk transfer (kalau `db-transfer.mjs` ada `CHUNK` default 5000 baris)
- sama ada transfer in-app endpoint realistikal (untuk jadual > ~50k baris, lebih baik skrip luar talian)

---

## 4. Checklist Audit

- [ ] `db.js` dibaca — Hyperdrive vs `DATABASE_URL` keutamaan dikenal pasti
- [ ] `wrangler.jsonc` dibaca — binding hyperdrive + `assets` disahkan
- [ ] Skrip audit dijalankan successfully terhadap **direct** URL
- [ ] Provider dikenal pasti dari host (bukan diteka)
- [ ] Role semasa: owner atau bukan-owner — **blocker jika owner**
- [ ] Role aplikasi bukan-owner wujud pada sisi **sumber** dan **sasaran**
- [ ] Semua jadual semasa + status RLS + bilangan baris direkod
- [ ] Row count total direkod (asalan perbandingan selepas transfer)
- [ ] Skrip sedia ada (`migrate.mjs`, `create-db-role.mjs`) dikenal pasti untuk diguna semula

---

## 5. Skrip Boleh Diguna Semula

Dalam projek `bz-bimo-004-post`, skrip ini sudah wujud dan **jangan tulis semula**:

| Skrip | Tujuan | Guna Untuk |
| :--- | :--- | :--- |
| `scripts/migrate.mjs` | Jalankan `schema.sql` (idempotent) | **Prasyarat** pada sasaran — skema mesti ada sebelum transfer |
| `scripts/create-db-role.mjs` | Cipta role aplikasi bukan-owner | **Prasyarat** pada sasaran |
| `scripts/db-net-check.mjs` | Uji pooler vs direct | Diagnos kestabilan sambungan |

Semua skrip baca `OWNER_DATABASE_URL` untuk operasi yang memerlukan hak owner. Tabiat ini yang perlu dikekalkan: operasi pentadbiran DB **kekal** guna role owner, sementara runtime **kekal** guna role aplikasi.
