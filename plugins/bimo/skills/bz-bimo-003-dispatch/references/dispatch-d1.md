# Modul Dispatcher - Pangkalan Data D1

Modul ini khusus untuk D1 (SQLite di Cloudflare). Berasingan dari modul hos supaya pair D1 dengan hosting lain tak bercampur.

---

## D1 Tu Apa

- SQLite yang-di-host Cloudflare. SQL standard, syntax SQLite (`INSERT OR IGNORE`, `TEXT`, `datetime('now')`).
- Sengaja **bukan** Postgres. Kalau audit guna parser Postgres, `INSERT OR IGNORE` akan ditolak palsu - ini bukan bug.
- Sesuai untuk data sederhana: pengguna, tempahan, katalog, inventori, tetapan.
- Storan penuh dalam Cloudflare - jangan simpan data peribadi sensitif tanpa sebab perniagaan yang jelas.

---

## Bila D1 Cukup

- Bentuk data simple,hubungan tidak dalam (foreign key paling satu atau dua level).
- Tiada laporan analitik berat atau agregasi lintas banyak jadual.
- Traffic PKS, write/read tidak serentak tinggi.

## Bila Perlu PostgreSQL (D1 Tak Cukup)

- Banyak jadual dengan relasi banyak-ke-banyak.
- Query join berat, laporan berulang, atau data geospatial.
- Audit trail dengan beberapa juta baris.

Bila kes ini: rujuk `dispatch-postgres.md`.

---

## Prasyarat & Persediaan

```powershell
# 1. Cipta database (sekali sahaja)
npx wrangler d1 create homestay-hub

# 2. Salin database_id yang keluar ke wrangler.toml
#    [[d1_databases]]
#    binding = "DB"
#    database_name = "homestay-hub"
#    database_id = "<id dari command>"

# 3. Terapkan skema + seed
npx wrangler d1 execute homestay-hub --remote --file=../schema.sql

# 4. Semak data masuk
npx wrangler d1 execute homestay-hub --remote --command "SELECT COUNT(*) FROM users"
```

Untuk development lokal, guna flag `--local` - data berasingan daripada produksi.

---

## Peringatan Penting

- `--remote` menunjuk database produksi. Jangan jalankan `DROP` atau `DELETE` tanpa pengesahan pengguna.
- `wrangler d1 execute` dengan `--file` bersifat **idempotent** kalau schema guna `INSERT OR IGNORE` - jadi selamat dijalankan berulang kali.
- Backup sebelum skema besar:
  ```powershell
  npx wrangler d1 export homestay-hub --remote --output=backup-YYYYMMDD.sql
  ```
- D1 tiada sokongan penuh untuk `ALTER TABLE` yang kompleks - ubah schema dengan cara tulis semula jadual.

---

## Bundle D1 Dengan Hos CF

Pasangan `Cloudflare Workers + D1` = builder `bz-bimo-004-cf`. Semua dalam satu projek, satu deploy.
Pasangan `Cloudflare Workers + PostgreSQL` = builder `bz-bimo-004-post` (Hyperdrive + RLS session GUC).

Jangan guna modul D1 bila DB pengguna ialah PostgreSQL - mapping ikut `dispatch-postgres.md`.
