CHECKLIST KAJI SEMULA PROJEK
=====================

Diguna dalam **Fasa 1** skill `bz-bimo-addmodule`. Ikut mengikut fail. Tandai setiap item
dengan **DIJUMPAI / TIADA / TIDAK DISAHKAN** - jangan biarkan kosong.

---

## A. FAIL WAJIB - ADA / TIADA?

| Fail | Wajib? | Jika tiada |
| :--- | :--- | :--- |
| `Stack-Choice.md` | Ya | Baseline hanya dari scan + fail kod. Tanda "tidak disahkan" untuk hos/DB/auth |
| `PRD.md` | Ya | Tanda "tidak disahkan" untuk skop MoSCoW dan matriks RBAC |
| `AppFeatures.md` | Tidak (alternatif PRD) | Guna PRD sahaja |
| `SystemFlow.html` | Tidak | Kaji carta dalam PRD jika ada |
| `schema.sql` | Ya (untuk stack SQL) | Tanda "tidak disahkan" untuk struktur data |
| `guide.md` | Tidak | Tanda "tidak disahkan" untuk langkah manual |
| `audit-report.md` | Tidak | Jalankan `bz-bimo-005-audit` dulu untuk dapat status terkini |
| `app/` | Ya | Tanda "tidak disahkan" untuk lapisan kod |

---

## B. `Stack-Choice.md` - BEKU

Kutip **verbatim** nilai ini, jangan parafrasa:

- Hos
- Pangkalan data
- Mode binding DB (`hyperdrive` / `direct` / `n/a`)
- Perlu DB switcher (`true` / `false`)
- Auth
- Storan fail
- Payment
- Builder

**Periksa konsistensi:** nilai dalam `Stack-Choice.md` mesti sama dengan reality dalam kod
(`wrangler.toml`, `wrangler.jsonc`, `package.json`). Kalau bezanya, **baseline ikut reality
(kod)**, dan catat percanggahan itu dalam `AddModule-Plan.md`.

---

## C. `PRD.md` - SKOP & PERATURAN

Kaji dan catat:

1. **MoSCoW** - modul baharu ini `Must-Have`, `Should-Have`, atau `Could-Have`? Kalau
   pengguna minta modul yang dalam PRD asal ditanda `Won't-Have`, itu **red flag** - tanya
   sebab perubahan minda.
2. **Senarai endpoint** - corak penamaan (`/api/orders`, `/api/orders/:id`, ...). Modul
   baru ikut corak yang sama.
3. **Matriks RBAC** - peranan sedia ada dan operasi yang dibenarkan bagi setiap peranan.
   Modul baru **guna peranan sedia ada**; jangan cipta peranan tanpa sebab.
4. **Peraturan perniagaan** - soft delete, recycle bin, audit trail, pengiraan harga.
   Modul baru ikut peraturan yang sama.
5. **Senarai semak milestone** - di mana modul ini perlu masuk.

---

## D. `SystemFlow.html` - CARTA ALIRAN

Baca kod HTML (fail ini biasanya ada mermaid dalam `<script>` atau `<pre>`):

1. Fasa apa yang ada sekarang (Input, Pemprosesan, Pangkalan Data, Output).
2. Aliran data sebenar - node mana bersambung ke node mana.
3. Adakah modul baharu menambah **fasa** baharu, atau menambah node dalam fasa sedia ada?
   - Node dalam fasa sedia ada = lebih mudah, kemas kini carta.
   - Fasa baharu = lebih besar, kemas kini carta dengan teliti.
4. Nama fail carta untuk rujukan dalam `AddModule-Plan.md`.

---

## E. `schema.sql` - STRUKTUR DATA

Kaji:

1. **Senarai jadual** + primary key + kolum utama.
2. **Foreign key** - jadual mana related, dan bagaimana modul baru boleh join.
3. **Kolum soft-delete** - nama sebenar (`is_deleted` vs `deleted_at`). Modul baru **wajib**
   ikut nama yang sama.
4. **Policy RLS** (Postgres) - pola `USING` dan `WITH CHECK`. Modul baru ikut pola yang sama.
5. **Seed data** - adakah `INSERT OR IGNORE` / `ON CONFLICT DO NOTHING`? Modul baru wajib ada
   seed data juga (audit akan periksa).
6. **Index** - kolum mana yang ada index. Kalau modul baru kerap tapis pada kolum lain, cadang
   index baharu.

---

## F. FOLDER APLIKASI - SUSUNAN LAPISAN

Cari dan catat **nombor fail sebenar** untuk setiap lapisan:

| Lapisan | Cari di | Catat |
| :--- | :--- | :--- |
| Root frontend | `app/src/App.jsx`, `app/src/main.jsx` | Nama dan cara route didaftar |
| Halaman | `app/src/pages/` | Senarai fail, satu per halaman? |
| Komponen | `app/src/components/` | Ada library komponen (contoh `ui.jsx`)? |
| API client | `app/src/lib/api.js` | Fungsi helper ada? (contoh `api.get/post`) |
| Auth context | `app/src/context.jsx` atau `app/src/contexts/` | |
| Worker | `app/worker/index.js` atau `app/worker/src/index.js` | |
| Route handler | dalam worker, atau `app/worker/src/routes/` | **Corak penamaan route** |
| Guard auth | fungsi nama `requireAuth` / `requireOwner` / `verifyToken` | Nama sebenar - modul baru guna yang sama |
| Akses data | `app/worker/src/db.js` (Postgres) atau `env.DB.prepare` (D1) | Cara transaksi dibuka |
| Config | `app/wrangler.toml` / `app/worker/wrangler.jsonc` | Hyperdrive binding ada? |
| Config dev | `app/worker/wrangler.local.jsonc` (Postgres) | Wajib wujud |

**Perhatikan:** adakah modul baharu perlu fail **baru** (contoh `app/src/pages/Reports.jsx`)
atau hanya tambahan dalam fail sedia ada? Kedua-duanya boleh - tapi ikut corak yang sedia ada.

---

## G. `audit-report.md` - ISU TERBUKA

Baca status sebelum:

- `GAGAL` yang masih ada = **penghalang**. Nyatakan dulu; jangan tambah modul atas fondasi retak.
- `AMARAN` yang kena modul baharu (contoh guard auth pattern) = ikut baik dalam modul baru.
- Bandingkan audit sebelum & selepas - status **tak boleh turun**.

---

## H. RUMUSAN KAJI SEMULA

Isi paragraph ini dalam `AddModule-Plan.md`:

```
Projek: [nama] | Builder asal: [builder]
Hos: [nilai] | DB: [nilai] | Auth: [nilai] | Storan: [nilai]
Lapisan: UI [path] -> API client [path] -> Route [path] -> Guard [nama fungsi] -> Data [cara]
Jadual sedia ada: [senarai] | Route sedia ada: [bilangan] | Peranan: [senarai]
Isu audit terbuka: [GAGAL x, AMARAN y]
```
