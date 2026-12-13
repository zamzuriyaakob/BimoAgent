# Aliran Kemas Kini BZ-Bimo (rujukan terperinci)

## Enjin semakan
`node install-bz-bimo.mjs --check-update` membaca `version.json` di
`https://raw.githubusercontent.com/zamzuriyaakob/BimoAgent/main/version.json`
dan membandingkan `version` dengan `SUITE_VERSION` dalam pemasang. Kod keluar: `0` jaya (terkini / baharu tersedia / lebih baharu), `2` gagal (rangkaian, HTTP bukan 200, JSON rosak). Untuk ujian, pembolehubah `BZ_BIMO_UPDATE_URL` boleh menuding ke URL lain atau fail setempat.

Format `version.json`:
```json
{ "version": "v3.4.0", "date": "2026-12-13", "zip": "dist-release/BZ-Bimo-v3.4.0-20261213.zip", "notes": "ringkasan" }
```

## Klon Git
1. `git -C <root> status -s` mesti kosong. Jika ada perubahan tempatan, berhenti dan tanya pengguna (stash atau batal).
2. `git -C <root> pull --ff-only`.
   - Jika gagal kerana credential helper lalai di Windows dan `gh` sudah login:
     `git -c credential.helper= -c "credential.helper=!gh auth git-credential" pull --ff-only`.
   - Repo awam, jadi `git pull` biasa tanpa login biasanya cukup.
3. Jalankan `node install-bz-bimo.mjs` dari root klon.

## Pakej zip
1. Muat turun dari pautan `Muat turun` dalam output `--check-update`:
   `https://github.com/zamzuriyaakob/BimoAgent/raw/main/<zip>`.
2. Sahkan SHA-256 jika fail `<zip>.sha256` ada di sebelahnya (`Get-FileHash <zip> -Algorithm SHA256`).
3. Nyahzip ke folder baharu (jangan timpa folder lama dahulu). Folder projek pengguna (`outputPRD/`) bukan sebahagian daripada zip, jadi tak terjejas, tetapi jika ia berada di dalam folder lama, **salin ke tempat baharu atau kekalkan folder lama sebagai folder kerja** sebelum memadam apa-apa.
4. Jalankan `node skills/install-bz-bimo.mjs` dari folder baharu.

## Selepas pasang
- Pemasang membuang salinan lama `bz-*` secara automatik dan memasang yang baharu.
- `node install-bz-bimo.mjs --verify` mesti `[BERJAYA]`.
- Buka sesi chat baharu dalam IDE.

## Mod Plugin (Claude Code / Codex)
Jika BZ-Bimo dipasang melalui marketplace plugin, kemas kini diuruskan oleh tool itu sendiri (contoh Claude Code: `/plugin marketplace update` kemudian `/plugin update`). Ejen ini tidak mengubah pemasangan plugin; cuma beritahu pengguna arahan di atas dan bahawa nama arahan boleh berbeza antara versi tool. Sahkan dengan dokumentasi tool jika ragu.

## Penyelesaian masalah
| Gejala | Punca biasa | Tindakan |
| :--- | :--- | :--- |
| `[GAGAL] ... HTTP 404` | `version.json` belum diterbitkan di cawangan `main` | Laporkan, tiada tindakan pengguna |
| `[GAGAL] ... fetch failed` | Tiada internet / firewall | Cuba semula, atau semak pautan repo di browser |
| `git pull --ff-only` ditolak | Ada commit/perubahan tempatan | Berhenti dan tanya pengguna, jangan `reset --hard` |
| Antivirus halang zip | Fail `.mjs` dari internet | Sahkan SHA-256 dan muat turun hanya dari repo rasmi |
