# Panduan Pemasangan & Penggunaan Cloudflare Wrangler di Windows

Panduan ini disediakan untuk pengguna Windows yang belum pernah memasang **Wrangler** (alat baris perintah rasmi Cloudflare) dari peringkat permulaan sehingga sedia digunakan.

---

## Langkah 1: Pasang Node.js (Prasyarat Utama)

Wrangler memerlukan persekitaran **Node.js** untuk berfungsi.

1. Layari laman web rasmi [nodejs.org](https://nodejs.org/).
2. Muat turun pemasang bagi versi **LTS (Long Term Support)**.
3. Jalankan fail pemasang (`.msi`) yang dimuat turun dan klik **Next** sehingga selesai (kekalkan semua tetapan lalai supaya pengurus pakej `npm` dipasang sekali).

### Pengesahan Node.js
1. Buka aplikasi **Command Prompt** atau **PowerShell** (cari melalui menu *Start* Windows).
2. Taip arahan berikut dan tekan **Enter**:
   ```bash
   node -v
   ```
3. Pastikan nombor versi dipaparkan (contoh: `v22.x.x`). Jika berjaya, teruskan ke langkah seterusnya.

---

## Langkah 2: Pasang Wrangler

Pasang Wrangler secara global supaya arahan `wrangler` boleh diakses dari mana-mana folder di dalam komputer anda.

1. Di dalam tetingkap **Command Prompt** atau **PowerShell**, jalankan arahan berikut:
   ```bash
   npm install -g wrangler
   ```
2. Tunggu sehingga proses muat turun dan pemasangan selesai sepenuhnya.

### Pengesahan Wrangler
Taip arahan berikut dan tekan **Enter**:
```bash
wrangler --version
```
Nombor versi Wrangler akan dipaparkan menandakan pemasangan telah berjaya.

---

## Langkah 3: Log Masuk ke Akaun Cloudflare

Sebelum memuat naik projek, anda perlu memautkan Wrangler dengan akaun Cloudflare anda.

1. Jalankan arahan berikut di terminal:
   ```bash
   wrangler login
   ```
2. Pelayar web (*browser*) akan terbuka secara automatik. Log masuk ke akaun Cloudflare anda (jika belum) dan klik butang **Allow** untuk memberi kebenaran akses.
3. Kembali ke terminal dan pastikan mesej `Successfully logged in.` dipaparkan.

---

## Penyelesaian Masalah Lazim di Windows (Troubleshooting)

### 1. Ralat `running scripts is disabled on this system` di PowerShell
Jika anda menggunakan **PowerShell** dan mendapat ralat teks berwarna merah apabila menjalankan arahan `wrangler`, polisi keselamatan Windows mungkin menyekat pelaksanaan skrip tempatan.

**Penyelesaian:** Jalankan arahan ini **sekali sahaja** di dalam PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
Selepas itu, cuba jalankan semula arahan `wrangler --version`.

### 2. Ralat `'npm' is not recognized as an internal or external command`
Ini berlaku jika terminal dibuka *sebelum* proses pemasangan Node.js selesai, menyebabkan sistem belum mengemas kini laluan (*PATH*) baharu.

**Penyelesaian:** Tutup semua tetingkap **Command Prompt** atau **PowerShell** yang sedang terbuka, buka semula tetingkap baharu, dan uji arahan `node -v` sekali lagi.