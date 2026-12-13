# Modul Dispatcher - Hos Cloudflare

Modul ini khusus untuk hosting Cloudflare. Berasingan dari modul DB supaya pairing (Cloudflare + D1, Cloudflare + PostgreSQL) tak bercampur.

---

## Pages atau Workers - Mana Nak Pilih?

| Keperluan | Pilihan |
| :--- | :--- |
| Frontend + API dalam satu deploy | **Workers + Static Assets** (default) |
| API sahaja, frontend di tempat lain | Workers sahaja |
| Frontend statik dengan preview setiap commit | **Pages** |
| Buat demo/presentasi sahaja, API kemudian | Pages |

**Default projek BZ:** Workers + Static Assets. Sebab: satu `wrangler deploy`, tiada CORS, tiada dua akaun.

---

## Prasyarat Wajib (Check Sebelum Berangkai Builder)

1. **Node.js** - `node --version`. Perlu v18 ke atas.
2. **Wrangler** - `wrangler --version` (disyorkan dipasang global: `npm install -g wrangler`; `npx` hanya fallback).
3. **Akaun Cloudflare** - `wrangler whoami` papar emel akaun semasa. Login semasa PC mungkin bukan akaun yang projek ini mahu; `bz-bimo-006-deploy` akan papar akaun semasa dan tanya pengguna sama ada guna akaun itu atau tukar (logout, login semula), dan bantu pasang Node/Wrangler jika tiada.
4. **Nama Worker/Pages** - guna slug projek, huruf kecil, tiada ruang. Contoh: `homestay-hub`.

Skrip pra-flight: `node skills/bz-bimo-006-deploy/scripts/wrangler-preflight.mjs`

---

## Struktur Deploy CF

- `wrangler.toml` -`main = "worker/index.js"`, `[assets]` ke `./dist`, `not_found_handling = "single-page-application"`.
- `[[d1_databases]]` -`database_id` dari `wrangler d1 create`.
- `wrangler secret put JWT_SECRET` - rahsia produksi, jangan tulis dalam fail.
- `.dev.vars` - rahsia untuk build lokal sahaja, mesti ada `.dev.vars.example` bersebelahan.

---

## Bila Cloudflare BUKAN Pilihan Tepat

- Backend perlu proses lama (>~30 saat) - guna Cloudflare Queues.
- Butuh Apache/PHP atau server tradition.
- Streaming video continuous - guna R2 + CDN.
- Regulator tertentu prohibit data di luar negara - semak lokasi data.

---

## Nota Kos

- Free tier mencukupi untuk traffic PKS. Semak had terkini di dashboard Cloudflare sebelum janji sesuatu pada pengguna.
- Domain custom: ada caj DNS yearly. Cloudflare RegistrarPJ vendor lain often cheaper - beritahu pengguna, jangan pilih automatically.
