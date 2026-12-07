# Rujukan 2: seni Bina Modul Switcher

---

## 1. Titik Suntikan — Di Mana `getSql` Berubah

Dalam `app/worker/src/db.js`, `getSql(env)` kini:

```js
const url = env?.HYPERDRIVE?.connectionString || env?.DATABASE_URL || '';
```

Switcher mengubahnya jadi: **resolve target aktif ➔ dapat connection string ➔ sambung**.

```js
// db-switcher.js
export async function resolveTarget(env) {
  const registry = await readRegistry(env);   // dari app_settings, dengan cache
  const active = registry.targets.find(t => t.id === registry.activeId);
  if (!active) throw new ApiError('NO_ACTIVE_TARGET', 'Tiada sasaran pangkalan data aktif.', 500);
  const secretKey = env[active.secretBinding];  // rahsia datang dari Worker env
  if (!secretKey) throw new ApiError('NO_TARGET_SECRET', 'Rahsia sasaran tidak dikonfigurasi.', 500);
  return { ...active, connectionString: secretKey };
}
```

**Cache dan sumber registry:** `readRegistry` tidak boleh querying DB pada setiap request — dan DB itu sendiri yang sedang ditukar, jadi ia akan hilang apabila switch berlaku. **Baca registry daripada Worker KV** (atau D1 control DB), bukan daripada pangkalan data aktif. Registry di-refresh dalam cache memory bila admin menukar target.

---

## 2. Di Mana Target Disimpan (Penting)

> [!IMPORTANT]
> **Registry dan pointer target aktif MESTI berada di luar pangkalan data yang sedang ditukar.**
>
> Kalau registry disimpan dalam DB yang sama (contoh jadual `app_settings`), menukar ke DB lain menjadikan registry itu **tidak boleh dicapai** — sistem tak lagi tahu DB mana yang aktif, dan butiran target hilang bersama data lama. Ini chicken-and-egg yang senyap: switch berjaya secara teknikal, kemudian sistem tidak tahu ke mana nak pergi.
>
> **Di mana registry yang betul:**
>
> | Lokasi | Kapan Sesuai |
> | :--- | :--- |
> | **Worker KV** (`DB_TARGETS`) | Pilihan **default**. Hidup dalam akaun Cloudflare, bebas daripada DB yang ditukar, survive deploy. |
> | **D1 control database** | Kalau mahu audit yang lebih kuat atau ada banyak environment. |
> | **Env / `.dev.vars`** | Konfigurasi statik, admin jarang tukar. Mudah, tetapi perlu deploy semula. |
> | `app_settings` dalam DB | **Hanya sebagai mirror** — bukan sumber kebenaran. |

### Pilihan A — Registry dalam `app_settings` (Hanya sebagai Mirror — BUKAN Sumber Kebenaran)

Butiran **tanpa rahsia** disimpan dalam jadual `app_settings`:

| key | value |
| :--- | :--- |
| `db.targets` | JSON senarai target: id, label, provider, host, port, database, user, mode (pooled/direct), ssl, hyperdriveId |
| `db.active_target` | id target yang sedang aktif |

**Kelebihan:** admin boleh tambah/ubah target dari UI; audit trail mudah; bertahan selepas deploy.

**Kekurangan:** skrip Node di luar Worker (audit, transfer) tidak boleh baca registry secara automatik — perlu baca `app_settings` terus atau menerima URL terus.

### Pilihan B — Registry dalam fail konfigurasi

Sesuai kalau admin switching jarang dan mahu mudah. **Kelemahannya:** perlu redeploy setiap kali konfigurasi berubah — menunjukkan model suis yang kurang sesuai untuk UI admin.

### Kemasukan: **Rahsia TIDAK disimpan dalam DB**

Connection string mengandungi password. menyimpannya dalam `app_settings` bermaksud:

- sesiapa yang boleh baca jadual itu boleh mencuri semua credential DB
- tidak ada cara untuk rotate password tanpa sentuh registry

**Corak yang betul:** DB menyimpan **metadata + nama rahsia**, Worker env menyimpan **nilai sebenar**.

```jsonc
// wrangler.jsonc / .dev.vars — rahsia, bukan dalam git
DB_TARGET_NEON="postgresql://aph_app:xxx@ep-xxx.neon.tech/neondb?sslmode=require"
DB_TARGET_LOCAL="postgresql://aph_app:xxx@127.0.0.1:5432/postgres"
```

Registry rujukan `secretBinding: "DB_TARGET_NEON"`. Form admin **tidak** pernah menerima connection string penuh daripada admin — admin pilih target sedia ada, atau taip host/port/user dan sistem **bina** connection string, kemudian admin masukkan password melalui API yang menyimpannya sebagai Worker secret (bukan ke DB).

---

## 2B. Corak Suntikan Yang Mengubah Diff Paling Kecil

Kalau `ctx.env` sudah di-resolve sebelum routing (contoh `resolveUser()` dipanggil di `src/index.js` sebelum router), suntikan target aktif ke situ dan **sifar route sedia ada perlu diubah**:

```js
// src/index.js — sebelum routing
const target = await resolveActiveTarget(ctx.env);   // dari KV
const scopedEnv = { ...ctx.env, DATABASE_URL: target.connectionString };
const ctx = { ...baseCtx, env: scopedEnv, controlEnv: ctx.env };
```

`getSql(env)` tidak perlu diubah langsung — ia tetap baca `env.DATABASE_URL`. Hanya ada satu baris suntikan.

**Kelebihan:** diff minimum, sifar risiko pada route sedia ada, dan `controlEnv` mengekalkan akses kepada env sebenar (untuk admin endpoint yang perlu baca rahsia asal).

**Perhatikan:** `getSql` mungkin mendahului `DATABASE_URL` dengan `HYPERDRIVE.connectionString`. Kalau Hyperdrive binding wujud, suntikan `HYPERDRIVE` juga — atau buang Hyperdrive dan guna `DATABASE_URL` sahaja.

---
## 3. Keselamatan

| Perkara | Keputusan |
| :--- | :--- |
| Siapa boleh switch? | Role `owner` sahaja (sama seperti delete). Manager tak cukup. |
| Boleh connect ke DB luar? | **Tidak** — admin taip host arbitrary = SSRF ke intranet. Hadkan kepada senarai target yang telah didaftarkan, atau tanya secara eksplisit. |
| connection string dalam log? | Tidak. Mask password bila dipaparkan: `postgresql://user:****@host/db`. |
| Audit trail | Setiap switch & transfer tulis ke `audit_log` (jadual memang wujud dalam corak BZAcademy). |
| Rahsia dipaparkan di UI? | Tidak. Paparkan host, database, provider, dan status connection sahaja. |

---

## 4. Can Local Postgres Dicapai? (Soalan Paling Penting)

Ini menentukan sama ada keseluruhan reka bentuk **boleh berfungsi**.

| Cara Runtime Berjalan | Local Postgres (127.0.0.1) | Nota |
| :--- | :--- | :--- |
| `npx wrangler dev` di mesin devs | ✅ **Boleh** | Worker berjalan lokal, localhost berfungsi. Cara paling mudah. |
| Worker **deployed** di Cloudflare edge | ❌ **Tidak boleh** | Edge berada di pusat data lain — tiada laluan ke LAN devs. |
| Worker deployed + **Cloudflare Tunnel** | ✅ Boleh | Tunnel mendedahkan local Postgres secara awam (perlu auth pada tunnel). |
| Worker deployed + DB di **VPS/laptop awam** | ✅ Boleh | Ia kelihatan "local" dari segi pengguna, tetapi secara teknikal bukan localhost. |

**Kesimpulan praktikal:** bila admin mahu "tukar ke local", salah satu mesti benar:

1. **Development mode** — dokumentasikan bahawa switch hanya aktif bila `wrangler dev` berjalan (sistem dev), bukan untuk production.
2. **Tunnel** — `cloudflared tunnel` mendedahkan `localhost:5432`; connection string guna host tunnel, bukan 127.0.0.1.
3. **Self-hosted as "local"** — Postgres di VPS sendiri; dari segi admin ia "local" (bukan managed cloud), dari segi network ia awam.

Kalau pengguna hanya meminta "tukar ke local" tanpa menyebut sebarang satu daripada tiga ini, **nyatakan ketiga-tiga pilihan** dan biarkan dia pilih. Jangan diam-diam andalkan localhost dari edge.

---

## 4A. Config Dev Local Yang Sudah Ada — Periksa Dahulu

Sebelum cadang apa-apa, semak sama ada projek **sudah** ada config dev berasingan:

```
app/worker/wrangler.jsonc        <- deploy (ada binding hyperdrive, kecuali dbBinding=direct)
app/worker/wrangler.local.jsonc  <- dev (TIADA hyperdrive)
```

Kalau `wrangler.local.jsonc` wujud dan **tiada** hyperdrive, laluan local **sudah separuh siap** — switcher cuma perlu menyambungkan registry ke situ, bukannya membina semula Hyperdrive.

Kedua-dua fail itu diwujudkan oleh `bz-bimo-004-post` untuk semua projek PostgreSQL. Kalau `wrangler.local.jsonc` tiada, minta pengguna tambah dahulu — jangan sambung switcher ke laluan yang tak wujud.

Dev config biasanya sengaja buang `sslmode` dan tiada Hyperdrive, sebab `wrangler dev` simulate Hyperdrive secara lokal.

> **Periksa juga:** `create-db-role.mjs` produce connection string yang **hardcode `sslmode=require`**. Untuk Postgres local tanpa TLS ini pecah. Perlu varian `APH_SSL_MODE` sebelum diguna untuk sasaran local.

---
## 5. Kesan pada `withTx` dan RLS

Semua policy RLS bergantung pada GUC sesi yang di-set dalam transaksi:

```js
await tx`select set_config('app.user_id', ..., true)`;
await tx`select set_config('app.user_role', ..., true)`;
```

Bila target bertukar, **`withTx` tidak berubah** — ia tetap perlu men-set GUC pada setiap transaksi. Yang berubah hanya **ke mana** `getSql` menyambung.

Konsekuensi penting: **semua jadual mesti ada RLS pada kedua-dua sisi**. Kalau sisi sasaran belum ada RLS, `current_user_id()` tidak bermakna di sana dan query akan berfungsi berbeza.

---

## 6. Hyperdrive vs Direct — Bila Nak Yang Mana

| Connection | Guna Untuk | Nota |
| :--- | :--- | :--- |
| `HYPERDRIVE.connectionString` | Runtime Worker | Hyperdrive menahan connection di edge |
| `DATABASE_URL` (pooled) | Runtime tanpa Hyperdrive | `-pooler` suffix untuk Neon |
| `DATABASE_URL` (direct) | **Migration, transfer, audit** | Session-level operations |
| `OWNER_DATABASE_URL` | create-role, migrate | Perlu hak owner |

Dalam registry, satu target boleh ada **satu** runtime connection string. Skrip audit/transfer/migrasi pula menggunakan direct URL.

**Jika Hyperdrive digunakan:** Hyperdrive binding ialah **satu** connection yang tetap. Untuk menyokong banyak target, **skala** Hyperdrive — atau buang Hyperdrive dan guna `postgres` terus dengan connection string per target. Untuk sistem PKS sederhana dengan 1-2 target, **buang Hyperdrive** lebih mudah untuk deploy. Nyatakan ini sebagai pilihan dalam design, dengan sebab.
