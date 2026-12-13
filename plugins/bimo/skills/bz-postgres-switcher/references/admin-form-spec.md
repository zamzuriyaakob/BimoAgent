# Rujukan 3: Spec Borang Admin

Dua set medan: **sasaran cloud** dan **sasaran local**. Borang mengumpul konfigurasi, mengesahkan sambungan, kemudian mendaftarkan target.

---

## 1. Set Medan: Sasaran Cloud

| Medan | Jenis | Default | Validasi |
| :--- | :--- | :--- | :--- |
| `label` | teks | — | Wajib, unik. Contoh: "Neon Production" |
| `provider` | select | — | Neon / Supabase / RDS / Railway / Azure / Self-hosted |
| `host` | teks | — | Wajib jika tiada connection string. Nilai mesti unik. |
| `port` | nombor | `5432` | 1–65535 |
| `database` | teks | — | Wajib |
| `user` | teks | — | Wajib, role **bukan-owner** |
| `password` | password | — | Wajib, tidak pernah dipaparkan semula |
| `sslMode` | select | `require` | require / disable / verify-full |
| `connectionMode` | select | `pooled` | pooled / direct |
| `hyperdriveId` | teks | kosong | Pilihan. Kosong = sambung terus |
| `applySchema` | checkbox | true | Jalankan `migrate.mjs` pada sasaran |
| `createAppRole` | checkbox | true | Jalankan `create-db-role.mjs` pada sasaran |
| `testOnly` | checkbox | false | Uji sambungan tanpa daftar target |

**Bina connection string daripada medan** (jangan tanya admin tentang connection string penuh) — mintalah host/port/user/password supaya sistem yang bina):

```
postgresql://<user>:<password>@<host>:<port>/<database>?sslmode=<sslMode>
```

- Password yang mengandung `@` `:` `/` mesti **URL-encode** sebelum digabung.
- Mode `pooled` → tambah sufiks `-pooler` pada host (Neon sahaja; provider lain tiada).
- connection string yang diberi terus (paste) → **terima**, tapi parse dan isi medan individu supaya borang sentiasa konsisten.

---

## 2. Set Medan: Sasaran Local

| Medan | Jenis | Default | Validasi |
| :--- | :--- | :--- | :--- |
| `label` | teks | — | Wajib |
| `host` | teks | `127.0.0.1` | Wajib. Nilai lain bermakna "self-hosted awam" |
| `port` | nombor | `5432` | 1–65535 |
| `database` | teks | — | Wajib |
| `user` | teks | — | Wajib, role bukan-owner |
| `password` | password | — | Wajib |
| `sslMode` | select | `disable` | Local selalunya tanpa TLS |
| `runMode` | select | `wrangler-dev` | `wrangler-dev` / `tunnel` / `public-host` |
| `tunnelUrl` | teks | kosong | Wajib jika `runMode = tunnel` |
| `applySchema` | checkbox | true | Jalankan migrate |
| `createAppRole` | checkbox | true | Jalankan create-role |
| `testOnly` | checkbox | false | — |

**Medan `runMode` adalah wajib dan kritikal** — ia menentukan bagaimana Worker runtime boleh sampai ke host itu:

| `runMode` | Maksud | connection string guna |
| :--- | :--- | :--- |
| `wrangler-dev` | Worker berjalan lokal (`npx wrangler dev`). Local Postgres di mesin yang sama. | `127.0.0.1:5432` |
| `tunnel` | Cloudflare Tunnel mendedahkan Postgres tempatan. | host = hostname tunnel, port = 5432 |
| `public-host` | Postgres di VPS awam, bukan localhost. | host sebenar |

Paparkan nota ini dalam UI: bila `runMode = wrangler-dev`, sistem mesti maklumkan bahawa **sasaran ini tidak boleh digunakan oleh Worker yang telah deploy**.

---

## 3. Butang "Test Connection"

Setiap butang test connection memanggil endpoint `POST /api/admin/db/test` dengan set medan di atas. Endpoint **tidak** menyimpan apa-apa — ia hanya mengesahkan.

**Apa yang endpoint wajib laporkan:**

| Field | Contoh | Günanya |
| :--- | :--- | :--- |
| `ok` | `true` | Sambungan berjaya |
| `serverVersion` | "PostgreSQL 16.2" | Sahkan Postgres (bukan SQLite/MySQL) |
| `provider` | "neon" | Cap jari dari host |
| `currentUser` | "aph_app" | Sahkan role bukan-owner |
| `isOwner` | `false` | **BLOCKER jika true** |
| `database` | "neondb" | Sahkan DB betul |
| `ssl` | `true` | Sahkan TLS |
| `latencyMs` | 42 | Maklum kestabilan |
| `tablesFound` | 19 | Adakah skema sudah ada? |
| `missingRlsTables` | `[]` | Jadual tanpa RLS |
| `rowCount` | 8430 | Jumlah baris |
| `message` | "Sambungan berjaya" | Mesej Bahasa Melayu untuk UI |

**Test connection GAGAL →** pulangkan `ok: false` + `message` yang boleh dibaca + `hint` (contoh: "Periksa username/password", "SSL mode perlu disable untuk local Postgres"). Jangan pulangkan stack trace.

---

## 4. Aliran UI

```text
[Skrin Tetapan DB]
  ├─ Panel "Sasaran Aktif"
  │    host, database, provider, status connection, jumlah baris
  │    [Test] [Tukar ke Sasaran Ini]
  │
  ├─ Senarai Sasaran Terdaftar
  │    label, provider, host, badge AKTIF, [Uji] [Padam]
  │
  └─ [Tambah Sasaran Cloud] [Tambah Sasaran Local]
       → borang dengan medan di atas
       → [Uji Sambungan] → [Daftar Target] (aktifkan terus atau simpan sahaja)
```

**Perubahan UI yang wajib ada:**

1. **Peringatan sebelum switch** — Paparkan: sasaran mana, berapa baris yang akan dipindahkan, sama ada ada data di sasaran, dan **amaran** bahawa write selepas switch tidak automatik ikut ke DB lama.
2. **Kebenaran** — butang switch hanya untuk role `owner`. Jangan sembunyikan sahaja — paparkan "Kebenaran-owner diperlukan".
3. **Status selepas transfer** — Carta kemajuan (baris dipindahkan / jumlah), boleh continue dari mana ia berhenti (resumable).

---

## 5. Sambungan dengan Modul Switcher

| Tindakan UI | Endpoint | Method |
| :--- | :--- | :--- |
| Senarai target | `GET /api/admin/db/targets` | GET |
| Test connection | `POST /api/admin/db/test` | POST |
| Daftar target | `POST /api/admin/db/targets` | POST |
| Padam target | `DELETE /api/admin/db/targets/:id` | DELETE |
| Switch aktif | `POST /api/admin/db/switch` | POST |
| Mula transfer | `POST /api/admin/db/transfer` | POST |
| Status transfer | `GET /api/admin/db/transfer/:jobId` | GET |
| Sejarah | `GET /api/admin/db/audit` | GET |

Semua endpoint memerlukan sesi **role owner**. Jawapan guna kontrak JSON seragam projek: `{ ok: true, data: ... }` atau `{ ok: false, error: { code, message } }`.
