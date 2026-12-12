# Semak, Pilih & Tukar Akaun Cloudflare + Pasang Alat

Rujukan untuk `bz-bimo-006-deploy` Langkah 0, 0A dan 3. Semua arahan dijalankan agent **selepas persetujuan pengguna**.

---

## 1. Kenapa perlu semak akaun

`wrangler login` menyimpan token OAuth **satu per pengguna Windows**, bukan per projek. Kalau PC sudah login `aa@gmail.com` dan projek ini mahu ke `bb@gmail.com`, `wrangler deploy` akan deploy ke `aa@gmail.com` tanpa amaran. Sebab itu akaun semasa mesti dipaparkan sebelum infra dicipta atau deploy dibuat.

## 2. Papar akaun semasa

```powershell
wrangler whoami
```

Output menunjukkan emel (`associated with the email ...`), jadual **Account Name / Account ID**, dan lokasi fail kelayakan. Papar emel + nama akaun kepada pengguna. **Jangan** papar token atau senarai permission penuh.

`wrangler-preflight.mjs` menghuraikan output ini dan memulangkan `account`, `accounts[]` dan `status`.

## 3. Tukar akaun

```powershell
wrangler logout
wrangler login
wrangler whoami
```

1. Minta persetujuan sebelum `logout`.
2. `wrangler login` membuka browser. Kalau browser auto-login akaun Cloudflare lama, ia akan memberi kebenaran kepada akaun lama. Nasihatkan pengguna: **log keluar dari dashboard Cloudflare dahulu**, atau salin URL login ke tetingkap incognito.
3. Selepas `login`, **jalankan `whoami` dan bandingkan emel**. Kalau masih akaun lama, ulang langkah 2.

## 4. Kes khas

| Keadaan | Tanda | Tindakan |
| :--- | :--- | :--- |
| **Token dalam env** | `warnings` sebut `CLOUDFLARE_API_TOKEN`, atau `whoami` kata *API Token* | Token ini mengatasi OAuth, jadi `logout` tak menukar akaun. Beritahu pengguna: buang pemboleh ubah itu (PowerShell: `Remove-Item Env:CLOUDFLARE_API_TOKEN`; kekal: Settings → Environment Variables), buka sesi baharu, kemudian `login`. |
| **Banyak akaun dalam satu login** | `accounts[]` lebih daripada 1 | Tanya akaun mana. Tetapkan `CLOUDFLARE_ACCOUNT_ID` (PowerShell: `$env:CLOUDFLARE_ACCOUNT_ID = "<id>"`) sebelum arahan wrangler, dan simpan `accountId` dalam `deploy-target.json`. |
| **`account_id` dalam `wrangler.toml/jsonc`** | Ada medan `account_id` | Pastikan sama dengan akaun sasaran. Kalau berbeza, tanya pengguna sebelum ubah. |
| **Mesin tanpa browser** | `wrangler login` tak boleh buka browser | Minta pengguna jalankan sendiri di mesin lain atau guna API token (`CLOUDFLARE_API_TOKEN`) dengan skop minimum. |

## 5. `deploy-target.json`

Lokasi: `outputPRD/[nama-projek]/deploy-target.json`. Ditulis oleh `bz-bimo-006-deploy` selepas pengguna mengesahkan akaun.

```json
{ "email": "bb@gmail.com", "accountId": "<32 aksara hex, pilihan>", "confirmedAt": "2026-12-12" }
```

- Hanya emel dan `accountId`. **Tiada token atau rahsia.**
- Dibaca oleh pra-flight melalui `--target-file`.
- Kalau pengguna mahu menukar akaun sasaran projek, kemas kini fail ini selepas pengesahan baharu.
- Jangan commit fail ini ke repo awam jika emel itu peribadi.

---

## Pasang Alat

### Node.js tiada (`status = NODE_MISSING`)
```powershell
winget install OpenJS.NodeJS.LTS
```
Alternatif: muat turun LTS dari https://nodejs.org. Selepas pasang, **buka terminal/sesi baharu** supaya PATH dikemas kini, kemudian jalankan pra-flight semula. Panduan bergambar: `panduan_pemasangan_wrangler_di_windows.md` di root repo.

### Wrangler tiada (`status = WRANGLER_MISSING`)

| Pilihan | Arahan | Catatan |
| :--- | :--- | :--- |
| ⭐ **[RECOMMENDED]** Global | `npm install -g wrangler` | Sekali pasang untuk semua projek, versi seragam, lebih laju. |
| Dalam projek | `npm install --save-dev wrangler` (di `app/`) | Versi dikunci per projek, perlu pasang berulang kali. |
| `npx` sahaja | `npx wrangler <arahan>` | Tiada pasang, tapi lambat dan versi boleh berubah. |

Sahkan: `wrangler --version`. Kalau `npm install -g` gagal dengan EACCES/izin, jangan guna `sudo`; cadangkan pilihan "dalam projek" atau `npx`.

Selepas pasang, jalankan pra-flight semula dan teruskan ke Langkah 3 (login / pilih akaun).
