# Checklist Audit BZ

Setiap semakan ada ID tetap supaya bolehrujukan dalam perbualan dan dalam `audit-report.json`.

---

## Semakan Per-Fail

### `fence` — Code fence genap
**Skop:** fail `.md`
**Tangkap:** fence `\`\`\`` yang tidak genap — fail `.md` jadi rosak rendering.
**Baiki:** tambah/buang fence tepi.

### `unicode` — Tiada aksara CJK / placeholder
**Skop:** semua fail teks
**Tangkap:**
- Aksara CJK/Cyrillic yang bocor (kelas aksara Unicode U+4E00 ke atas, atau Cyrillic U+0400 ke atas) — tanda output salah encoding atau campur bahasa.
- Token placeholder: `PLACEHOLDER`, `Lorem ipsum`, `TODO`, `FIXME`, `[Nama Syarikat]`, `[Company Name]`, `example.com`, `{{placeholder}}`, `tukar_kepada`, `changeme`.
**Baiki:** ganti dengan data sebenar daripada `Branding.md` / `AppFeatures.md`, atau tanya pengguna.

### `mojibake` — Tiada aksara rosak
**Skop:** semua fail teks
**Tangkap:** UTF-8 dibaca sebagai Latin-1 — `Ã¼`, `Â§`, `â€™`, `ï¿½`, `ðŸ`.
**Baiki:** tulis semula ayat tu dalam bentuk ASCII/UTF-8 yang betul.

### `secret` — Tiada rahsia bocor dalam workspace
**Skop:** `.dev.vars`, `.env`, `.env.local`, `.env.production`, `.env.development`
**Tangkap:** nilai bukan kosong pada fail rahsia sebenar (bukan `.example`).
**Nota:** report hanya nama **kunci**, tidak pernah nilai. Fail ini sah ada dalam workspace dev — yang bahaya ialah ia ikut dibekalkan/zip, atau masuk `.gitignore` yang salah.
**Baiki:** relocate ke `wrangler secret put` / deployment secret, dan pastikan `.gitignore` cover.

### `sql` — Kesahihan SQL asas
**Skop:** fail `.sql`
**Tangkap:** kurungan parentheses tidak genap, tanda petik tidak genap, statement tanpa `;`, tiada `CREATE TABLE` langsung.
**Baiki:** semak `schema.sql`; untuk projek PostgreSQL, semakan `pg-schema-syntax` guna enjin Postgres sebenar (PGlite) dan tunjuk baris tepat.

---

## Semakan Projek

### `outputs` — 5 output wajib ada
**Tangkap:** ikut builder yang dikesan:

| Builder | Output wajib |
| :--- | :--- |
| `bz-bimo-004-gas` | `PRD.md`, `Code.gs`, `struktur.gs`, `index.html`, `guide.md` |
| `bz-bimo-004-fb` | `PRD.md`, `firestore.rules`, `app/`, `app/.env.example` (atau `.env.example`), `guide.md` |
| `bz-bimo-004-cf` | `PRD.md`, `schema.sql`, `app/`, `app/.dev.vars.example`, `guide.md` |
| `bz-bimo-004-post` | `PRD.md`, `schema.sql`, `app/`, `app/worker/.dev.vars.example` (atau `app/.dev.vars.example`), `app/worker/wrangler.jsonc` (atau `app/wrangler.jsonc`), `app/worker/wrangler.local.jsonc` (atau `app/wrangler.local.jsonc`), `guide.md` |

`AppFeatures.md`, `Branding.md`, `SystemFlow.html` = **AMARAN** jika tiada (output Step 1, teruskan builder).

### `guide-format` — `guide.md` ikut piawaian
**Skop:** `guide.md` (jika wujud).
**Tangkap:** (1) tiada checklist progress `- [ ] **Step N**`; (2) tiada blok ` ```powershell ` (dikecualikan untuk `bz-bimo-004-gas`); (3) placeholder builder `[ROOT]`, `[slug]`, `[nama-db]`, `[nama-projek]` belum diganti.
**Status:** AMARAN sahaja (projek lama dengan format guide lama tidak digagalkan).
**Baiki:** jana/kemas kini `guide.md` ikut `bz-bimo-004-*/references/guide-standard.md`.

### `build` — `npm run build` exit 0
**Tangkap:** npm build gagal, atau `package.json` takde script `build`.
**DILEWATI** kalau `node_modules` belum ada (tanda `npm install` belum dibuat).

### `gitignore` — `.gitignore` cover
**Tangkap:** `.gitignore` takde, atau tak cover `node_modules`, `.wrangler`, `.dev.vars`, `.env`.
**Status:** AMARAN.

### `db-config` — Konfigurasi DB deploy/dev

**Skop:** projek `bz-bimo-004-post`
**Tangkap:**
- `app/worker/wrangler.local.jsonc` tiada — dev tempatan tak boleh sambung terus ke Postgres.
- `wrangler.local.jsonc` ada blok `hyperdrive` — dev tempatan tak boleh reach Hyperdrive (ia diikat statik pada DB awan).
- Connection string `postgres://user:password@host` dan ada dalam mana-mana fail `wrangler*.jsonc` — rahsia hanya boleh dalam `.dev.vars` atau `wrangler secret put`.
**Baiki:** salin `wrangler.jsonc` ke `wrangler.local.jsonc`, buang blok `hyperdrive`, dan pindahkan `DATABASE_URL` ke `.dev.vars`.

### `pg-schema-syntax` — Sintaks schema.sql PostgreSQL

**Skop:** projek `bz-bimo-004-post` (projek D1 SQLite tak terpakai - guna `sql` sahaja)
**Tangkap:** skema PostgreSQL yang tidak sah pada enjin Postgres sebenar - contoh `CREATE POLICY ... for selec` (ejaan salah), jenis kolum salah, `ALTER TABLE ... ADD CONSTRAINT` yang rujuk jadual tak wujud.
**Cara:** enjin PostgreSQL sebenar melalui PGlite (WASM, offline, tiada server). Statement `CREATE EXTENSION` dilangkau semasa pengesahan - PGlite tak boleh install extension.
**Status AMARAN** (bukan GAGAL) bila ralat sebab extension: `extension "pgcrypto" is not available` atau jenis daripada extension (`citext`, `hstore`, `ltree`, `vector`, `postgis`). Extension tu memang perlu dibuka manual dalam provider - jangan tandakan LULUS, tapi jangan juga blok deploy.
**DILEWATI** bila PGlite tak dipasang: `npm install --prefix skills/bz-bimo-005-audit`.
**Baiki:** betulkan baris yang ditunjuk dalam `schema.sql`.

### `secrets-example` — Fail `.example` wujud
**Tangkap:** ada rahsia sebenar (`.dev.vars`) tapi tiada fail `.example` — pelajar tak boleh tahu apa nak isi.
**Baiki:** jana `.example` dengan nilai placeholder.

---

## Semakan Manual (skill, bukan skrip)

Semakan ini perlu browser atau akaun — jalankan sendiri selepas skrip:

1. **0 console error** — buka app (`npm run dev` atau `npx wrangler dev`), semak console browser. Guna `mcp_browser` kalau ada.
2. **Akaun demo berfungsi** — log masuk dengan akaun demo yang dipaparkan, confirm landing page bukan skrin kosong.
3. **Aliran utama berfungsi** — satu round-trip: create → read → update → delete (atau create → list untuk sistem tempahan).
4. **Mobile 360px** — kolum table tak overflow, CTA reachable thumb-zone.
