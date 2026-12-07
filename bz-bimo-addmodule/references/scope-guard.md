BEKU SKOP - SENARAI PERATURAN LENGKAP
========================================

Fail ini ialah **rujukan** untuk Fasa 2 & 4 skill `bz-bimo-addmodule`.

Prinsip asas: projek asal dibina dengan satu set keputusan yang **sudah dibayar kosnya**
(waktu, wang, konfigurasi, deployment). Menukar mana-mana keputusan itu bukan "tambah modul" -
ia **projek baharu** yang bermula dari kosong, dan cuma ada sebab teknikal jika pengguna benar-benar
mahu risiko itu.

---

## 1. BEKU LENGKAP - HOSTING

**Nilai baseline:** dari `Stack-Choice.md` ( medan *Hos*) dan/or `wrangler.toml` / `wrangler.jsonc`.

| Permintaan | Status | Sebab |
| :--- | :--- | :--- |
| Tambah modul dalam hos sedia ada | DALAM_SKOP | Tiada infra berubah |
| Tambah subdomain / route baru dalam hos yang sama | DALAM_SKOP | KEPILAHAN: hos tetap sama |
| Tukar Cloudflare Workers -> Vercel | **LUAR_SKOP** | Deploy, Worker API, sesi cookie, binding DB semuanya Cloudflare |
| Tukar Cloudflare -> Netlify | **LUAR_SKOP** | Sama - tiada adapter dalam projek ini |
| Cloudflare -> VPS / self-host | **LUAR_SKOP** | Perlu Node server, reverse proxy, TLS, process manager - semuanya baru |
| Cloudflare Workers -> Cloudflare Pages (frontend sahaja) | **LUAR_SKOP** | Ubah architektur deploy + pemisah origin API |
| Tambah domain / subdomain sendiri | DALAM_SKOP | Konfigurasi DNS, tiada perubahan arkitektur |

**Alternatif dalam skop bila pengguna minta "nak lebih cepat" atau "nak guna host lain":**

- Tambah index pada kolum DB yang kerap disaring.
- Tambah pagination (limit/offset atau cursor) pada senarai besar.
- Cache response Worker dengan TTL pendek untuk data yang jarang berubah.
- Pindahkan kerja berat ke background job (Cloudflare Queues / Cron Trigger) dalam hos yang sama.
- Naikkan had Skor pada Cloudflare, bukan pindah hos.

---

## 2. BEKU LENGKAP - ENJIN PANGKALAN DATA

**Nilai baseline:** dari `Stack-Choice.md` (medan *Pangkalan data*) dan disahkan dengan
`schema.sql`.

### 2.1 Matriks enjin

| Baseline | Enjin sama | Enjin lain |
| :--- | :--- | :--- |
| **D1 (SQLite)** | DALAM_SKOP | LUAR_SKOP |
| **PostgreSQL** | DALAM_SKOP | LUAR_SKOP |
| **Firestore** | DALAM_SKOP | LUAR_SKOP |
| **Google Sheets** | DALAM_SKOP (dengan had) | LUAR_SKOP |

### 2.2 Tukar *instance* dalam enjin sama = DALAM_SKOP

| Baseline | Permintaan | Status | Nota wajib |
| :--- | :--- | :--- | :--- |
| PostgreSQL (Neon) | Pindah ke Railway / RDS / Supabase DB | DALAM_SKOP | Kemas kini `.env.example` + `guide.md`; connection string **direct** untuk migration, **pooled** untuk runtime |
| PostgreSQL | Tambah replica / branch | DALAM_SKOP | Tiada perubahan kod, cuma config |
| D1 | Tambah database kedua untuk data archive | PERLU TINDAKAN | Perlu binding `[[d1_databases]]` baru - bentrok dengan "jangan ubah infra" jadi tanya dulu |
| Firestore | Tambah project kedua | PERLU TINDAKAN | Perlu `firebase.json` project config + rules baharu |

### 2.3 Tukar enjin = LUAR SKOP

| Permintaan | Sebab teknikal |
| :--- | :--- |
| D1 -> PostgreSQL | Aksara SQL berbeza (`AUTOINCREMENT` vs `uuid`/`serial`), RLS tiada dalam SQLite, cara transaksi berbeza total |
| PostgreSQL -> D1 | SQL Postgres, RLS, session GUC, `withTx` tiada dalam SQLite |
| PostgreSQL -> Firestore | SQL relational -> dokumen; semua query perlu tulis semula |
| Firestore -> D1 / Postgres | Sama - dua struktur berbeza (dokumen vs relasi) |
| Sheets -> D1 | Apps Script + Sheets API vs Worker + SQL - dua model execution berbeza |

**Alternatif dalam skop:**

- Perlukan laporan relasi complex? -> guna **join dalam query** pada enjin semasa, atau tambah **view/tab** (Sheets) atau **collection baharu** (Firestore).
- Perlukan full-text search? -> guna **FTS5 virtual table** (D1), atau **tsvector + GIN index** (Postgres), atau **Algolia/Typesense** sebagai servis luar (tidak tukar enjin DB).

### 2.4 Mod binding DB

Nilai dari `Stack-Choice.md` (medan *Mode binding DB*).

| Baseline | Permintaan | Status | Laluan betul |
| :--- | :--- | :--- | :--- |
| `hyperdrive` | Tukar ke `direct` | LUAR_SKOP untuk skill ini | Guna `bz-postgres-switcher` |
| `direct` | Tukar ke `hyperdrive` | LUAR_SKOP untuk skill ini | Guna `bz-postgres-switcher` |
| `hyperdrive` | Tambah skema/tabel je | DALAM_SKOP | Hyperdrive tidak berubah |
| `n/a` (D1/Firestore/Sheets) | Tanya mod binding | **Jangan tanya** | Tidak relevan - jangan ganggu pengguna |

---

## 3. BEKU - KAEDAH AUTH

| Permintaan | Status | Sebab |
| :--- | :--- | :--- |
| Tambah route baru guna session sedia ada | DALAM_SKOP | Guard auth pattern yang sama |
| Tambah peranan baharu | PERLU TINDAKAN | Kena kemas kini matriks RBAC + policy DB; guna peranan sedia ada kalau mungkin |
| Tambah login Google OAuth | LUAR_SKOP | Perlu client secret + callback route + session strategy berbeza |
| Tukar hashing algorithm | LUAR_SKOP | Hash lama jadi tak boleh verify - semua akaun kena reset |
| Tambah reset password / lupa kata laluan | PERLU TINDAKAN | Boleh, tapi perlu token table + expiry - ikut standard auth sedia ada |
| Tambah 2FA | LUAR_SKOP | Perlu secret store + recovery flow - bina semula lapisan auth |

---

## 4. BEKU - STORAN FAIL

| Baseline | Permintaan | Status |
| :--- | :--- | :--- |
| Tiada bucket (URL luar) | Simpan URL luar sahaja | DALAM_SKOP |
| Tiada bucket | Tambah R2 untuk muat naik | PERLU TINDAKAN - infrastruktur baru, tapi **dalam** Cloudflare; tanya pengguna dahulu |
| R2 | Tambah bucket kedua (avatar berasingan) | DALAM_SKOP |
| R2 | Pindah ke Firebase Storage | LUAR_SKOP |
| Firebase Storage | Pindah ke R2 | LUAR_SKOP |

---

## 5. BEKU - PAYMENT

| Baseline | Permintaan | Status | Laluan |
| :--- | :--- | :--- | :--- |
| Tiada payment | Tambah FPX / kad | PERLU TINDAKAN | Guna `bz-bimo-chipasia` - jangan implement sendiri |
| CHIP sedia ada | Tambah kaedah bayaran lain dalam CHIP | DALAM_SKOP | Still gateway CHIP |
| CHIP sedia ada | Tukar ke Stripe / PayMongo | LUAR_SKOP | Webhook signature, currency, settlement - sistem lain |
| Tiada payment | Set lengkap COD / bank transfer (tanpa gateway) | DALAM_SKOP | Tiada infra payment, cuma kolum + paparan |

---

## 6. BEKU - CORAK LAPISAN FAIL

Baseline: struktur yang dijumpai dalam `app/`.

| Permintaan | Status | Nota |
| :--- | :--- | :--- |
| Tambah route dalam worker/router yang sama | DALAM_SKOP | Ikut pattern sedia ada |
| Tambah modul frontend dalam `src/pages/` | DALAM_SKOP | |
| Tambah service/helper baharu dalam `src/lib/` | DALAM_SKOP | |
| Tambah folder `app/services/` atau `app/domain/` (arkitektur baharu) | LUAR_SKOP | Pattern baharu - refactor seluruh projek, bukan tambah modul |
| Tambah pustaka luar baharu (npm dependency) | PERLU TINDAKAN | Tanya pengguna; kalau ada library standard (PDF: `pdfkit`/`jspdf`; CSV: manual) lebih baik guna yang sedia ada |
| Tambah API key provider luar (Twilio, SendGrid) | PERLU TINDAKAN | Perlu secret + akaun + kos - tanya dahulu |

---

## 7. BEKU - STANDARD DATA (ikut enjin)

### 7.1 PostgreSQL

Setiap jadual baru **WAJIB**:

- `uuid` primary key (bukan `serial`)
- `timestamptz` untuk masa (bukan `timestamp`)
- Kolum soft-delete: `is_deleted` BOOLEAN DEFAULT false` ATAU `deleted_at timestamptz`
- `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- Policy `CREATE POLICY` ikut session GUC (`app.user_id`, `app.user_role`) - **bukan** `auth.uid()` (itu Supabase sahaja)
- Foreign key dengan `ON DELETE` yang sesuai

### 7.2 D1 (SQLite)

- `CREATE TABLE` dengan `INTEGER PRIMARY KEY` (atau `TEXT` untuk UUID)
- Foreign key dengan `PRAGMA foreign_keys = ON;`
- Seed data (`INSERT OR IGNORE`)
- Index pada kolum yang kerap disaring / disusun

### 7.3 Firestore

- Guna `collection` + `document`, bukan dokumen gergasi tunggal.
- Tiada `schema.sql` - jangan cipta fail SQL untuk stack ini.
- Rules (`firestore.rules`) mesti dikemas kini untuk collection baharu.

### 7.4 Google Sheets

- **Tiada jadual.** Modul yang perlukan relasi = LUAR SKOP untuk stack ini.
- Struktur = **satu sheet = satu tab**, dengan baris tajuk di `A1`.
- Simpan ID dalam kolom bukan `Sheet1`; jangan hardcode `Sheet1`.
- Formula wajib guna `IFERROR` supaya satu ralat tidak menjalani keseluruhan sheet.

---

## 8. KEPILAHAN YANG SELALU DALAM SKOP

Senarai ini untuk menunjukkan ciri yang sentiasa kekal dalam skop asal:

- Menambah skrin / halaman baharu
- Menambah route API baharu
- Menambah jadual / collection baharu dalam enjin sama
- Menambah kolum baru pada jadual sedia ada
- Menambah role baru **jika** pengguna sahkan dan matriks RBAC dikemas kini
- Menambah export CSV / PDF (guna library standard atau tulis CSV manual)
- Menambah carian / filter / sort pada data sedia ada
- Menambah soft delete pada modul baharu (ikut standard asal)
- Menambah seed data demo untuk modul baharu
- Menambah medan pada borang yang sedia ada
- Menambah pagination pada senarai yang dah ada

---

## 9. CARA LAPORKAN KEPILAHAN

Format tetap:

```
**[STATUS] [nama komponen]**

- *Sebab teknikal:* [fakta konkrit - fail, config, atau seni bina yang relevan]
- *Alternatif dalam skop:* [1-3 pilihan yang tidak tinggalkan beku]
- *Jika pengguna masih mahu:* [apa maksud keputusan itu dan langkah seterusnya - biasanya projek baharu]
```

Jangan guna kata "tidak dibenarkan" tanpa sebab. Selalu ada sebab teknikal dan hampir selalu ada alternatif.
