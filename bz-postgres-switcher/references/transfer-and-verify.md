# Rujukan 4: Transfer Data, Verifikasi & Rollback

---

## 1. Auto atau Manual?

| Faktor | Condong **Auto** (in-app) | Condong **Manual** (skrip luar talian) |
| :--- | :--- | :--- |
| Jumlah baris | < ~50,000 | > ~50,000 |
| Downtime | Boleh ada | Tidak boleh ada |
| Sumber boleh dicapai | Worker boleh reach kedua-dua sisi | Hanya mesin devs boleh reach kedua-dua |
| Kes Transient | Retry dalam worker | Skrip boleh diguna semula |

**Cadangan lasim: Manual** untuk sistem PKS biasa. Transfer dalam Worker bergantung pada masa operasi Worker (had masa CPU ~30s, tetapi ada had wall-clock untuk subrequest), dan satu failure tengah transfer boleh tinggalkan target dalam keadaan separuh.

**Bila Auto:**

- Data kecil (< 50k baris) dan admin benar-benar perlukan Buton "Pindahkan & Tukar" satu klik
- Sistem ada _queue_ atau background job sendiri

Bila guna Auto, **transfer mesti berjalan dalam chunk dengan checkpoint** supaya boleh continue — jangan satu transaksi giant yang timeout.

---

## 2. Pra-Flight Gate (WAJIB Sebelum Data Bergerak)

Semua ini mesti LULUS pada **sasaran** sebelum transfer mula:

| # | Semakan | Cara | Gagal Jika |
| :--- | :--- | :--- | :--- |
| 1 | Sambungan berjaya | `db-target-audit.mjs` | Host/password salah |
| 2 | Postgres 14+ | `serverVersion` | Versi terlalu lama |
| 3 | Skema sudah ada | `tablesFound > 0` | Jalankan `migrate.mjs` dulu |
| 4 | Role aplikasi wujud | `create-db-role.mjs` | Runtime tak boleh sambung |
| 5 | Role **bukan-owner** | `isOwner = false` | RLS tak dikuatkuasakan |
| 6 | RLS pada semua jadual | `missingRlsTables = []` | Data terbuka |
| 7 | Role ada hak | `grant select, insert, update, delete` | Error permission denied semasa transfer |

**Skema perlu ada pada sasaran SEBELUM transfer** — jangan Cuba create jadual sambil transfer data. Pisahkan: migrate dulu (idempotent), sahkan, baru transfer.

---

## 2A. Kaedah Transfer: Mana Yang Perlu Dipilih Dahulu

**`pg_dump` / `pg_restore` (DISYORKAN bila `psql` tersedia)**

```powershell
pg_dump --no-owner --no-privileges -h <host> -U <user> -d <db> -f <file>.dump
pg_restore --no-owner --no-privileges -h <host> -U <user> -d <db> --clean --if-exists <file>.dump
```

Kaedah ini **lebih betul** daripada skrip Node untuk beberapa sebab:

- Ia handle semua tipe Postgres dengan betul — `text[]`, `jsonb`, `bytea`, `timestamptz`, enum, domain.
- Ia handle sequences, ownership, dan grants dengan tepat.
- Ia tidak perlu topologi FK manual.
- Ia menyokong `--schema-only` untuk dapat skema sahaja (uji cepat).

**Bila skrip Node (`db-transfer.mjs`) lebih sesuai:**

- `psql`/pg_dump tidak installed pada mesin devs.
- Butuh progress per jadual atau resumable.
- Transfer perlu dijalankan dari dalam Worker (tanpa shell).

> **Penting:** skrip Node \`db-transfer.mjs\` guna bulk-insert parameterized (postgres.js), jadi `text[]`/`jsonb`/`bytea` dibawa dengan selamat. Jangan stringify array secara manual.

---

## 3. Susunan Transfer (FK-Safe)

Foreign key mengekekalkan susunan. Transfer jadual child sebelum parent akan pecah FK.

**Cara skrip determine susunan:** baca `pg_constraint` (`contype = 'f'`) → bina graf dependency → topological sort. Ini dilakukan automatik oleh `db-transfer.mjs`.

**Isu trigger yang invokes andere jadual:** sesetengah trigger `touch_updated_at` atau trigger auto-calc yang menulis ke jadual lain. Semasa transfer, guna:

```sql
set session_replication_role = replica;   -- matikan FK + trigger semasa transfer
-- ... transfer semua jadual ...
set session_replication_role = default;   -- pulihkan
```

> `session_replication_role = replica` memerlukan **superuser**. Role owner Neon biasanya **bukan** superuser. Jika tak boleh, alternatif: `ALTER TABLE x DISABLE TRIGGER ALL` (perlu pemilik jadual) — jalankan pada setiap jadual, pulihkan selepas.

**Urutan tetap:**

1. `profiles` & `sessions` (tabel auth, tiada FK ke jadual domain)
2. Jadual rujukan / katalog (tiada FK keluar)
3. Jadual domain mengikut susunan topological
4. Jadual transaksi (order, invoice, audit_log)
5. `audit_log` & `notifications` — akhir sekali

---

## 4. Chunking & Conflict Handling

| Parameter | Nilai | Sebab |
| :--- | --- | --- |
| Chunk size | 5000 baris | Seimbang antara memory & banyak round-trip |
| Conflict | `on conflict (id) do nothing` | Transfer boleh diulang dengan selamat |
| Sequence | `setval` selepas transfer | Primary key auto-increment tak akan bertabrakan |
| Urutan baca | `order by` primary key | Chunk stable dan boleh diulang |

**Reset sequence** (WAJIB — kalau lupa, insert seterusnya akan menyebabkan PK conflict):

```sql
select setval(pg_get_serial_sequence('<table>', 'id'),
               coalesce((select max(id) from <table>), 1));
```

---

## 5. Verifikasi

Selepas transfer, **jangan percaya output skrip sahaja** — bandingkan sendiri:

| Semakan | Cara | Lulus |
| :--- | :--- | :--- |
| Bilangan baris per jadual | Count pada sumber vs sasaran | Tepat sama |
| Jumlah keseluruhan | Sum count | Tepat sama |
| Sample baca | `select * from <table> order by id limit 5` pada sasaran | Data masuk akal |
| Hash satu jadual | `md5(string_agg(...))` kedua-dua sisi | Sama (caveat: perlu ORDER BY konsisten) |
| Sequence | `select last_value` | > max(id) |

Skrip `db-transfer.mjs` sudah buat perbandingan count dan laporkan perbezaan. Kalau ada perbezaan, **jangan switch** — semak jadual yang berlainan.

---

## 6. Urutan Cutover (Yang Betul)

```text
1. Audit sumber            → pengesahan keadaan semasa
2. Sediakan sasaran         → migrate + create-role + semak RLS
3. Transfer                → skrip, dengan progress
4. VERIFY                  → bandingkan count setiap jadual
5. [hanya jika verify LULUS] → switch active target
6. Health check            → GET /api/health, baca 1-2 endpoint sebenar
7. Confirm                → semak log + 1 transaksi real (jangan tulis production)
```

**Langkah 4 ialah gate.** Jangan gabungkan 4 & 5 — kalau switch dulu baru transfer, sistem live inadequate akan hilang data.

---

## 7. Rollback — Dan Batasan Sebenar

**Sebelum switch:** rollback mudah — tukar semula `db.active_target`. Tiada data hilang.

**Selepas switch dan ada write:** data baharu (selepas switch) berada di **sasaran**. Menukar semula pointer **kehilangan** write tersebut.

Pilihan rollback selepas write:

| Pilihan | Bila Sesuai | Risiko |
| :--- | --- | --- |
| Reverse transfer | Data baru sedikit | Tulis baharu masih ada di sasaran |
| Dual-write sementara | Sistem ada arkitektur sendiri | Kompleksiti tinggi |
| Terima kehilangan | Data baru insignificant | Kehilangan transaksi sebenar |
| Point to target sahaja | Tak ada write lagi | Tiada risiko |

**Bila tawarkan rollback, nyatakan secara eksplisit** data mana yang hilang. Menulis rollback "tekan butang ini untuk kembali" tanpa memaklumkan write yang hilang akan menyebabkan kehilangan data sebenar.

---

## 8. Audit Trail

Setiap operasi tulis ke `audit_log` (jadual memang wujud dalam corak BZAcademy):

| Operation | Actor | Detail |
| :--- | --- | :--- |
| Test connection | user id, role | target label, host, ok/fail |
| Register target | user id | target label, provider, host |
| Delete target | user id | target label |
| Transfer start | user id | source host, target host, jumlah baris |
| Transfer complete/fail | user id | status, jadual gagal |
| Switch active | user id | from target, to target |
| Rollback | user id | dari target, ke target |

Ini penting terutamanya untuk admin switch — soalan "data saya berada di mana?" mesti boleh dijawab selepas kemudian.
