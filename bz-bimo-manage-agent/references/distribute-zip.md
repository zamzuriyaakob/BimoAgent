# Pakej Edaran BZ-Bimo (zip untuk pelajar / pengguna baru)

Gunakan bila pengguna minta "siapkan dist", "zip untuk pelajar", atau "distribute". Skrip: `scripts/build-dist.py`.

## Layout zip (wajib kekal)

```
BZ-Bimo/
  installbimo.md        <- root repo (fail arahan pemasangan untuk AI)
  skills/
    install-bz-bimo.mjs, sync-to-*.ps1/.sh, README.md
    agents/bz-*/agent.md
    docs/...
    bz-bimo-*/ , bz-connect-fb/ , bz-postgres-switcher/
```

Root repo ialah SKILLS_ROOT: semua isi root (kecuali `installbimo.md`) masuk di bawah `BZ-Bimo/skills/`. Jangan letak `installbimo.md` dalam `skills/` (installbimo.md sendiri melarang). Zip tidak membawa `plugins/`, `.claude-plugin/` dan `.agents/` (lapisan plugin hanya untuk repo GitHub); `build-dist.py` melangkaunya.

## Prosedur

1. Pastikan `main` terkini dan bersih: `git status -sb`, kemudian `git pull --ff-only origin main` jika perlu.
2. Jalankan `python skills/bz-bimo-manage-agent/scripts/build-dist.py <root-repo> v<X.Y.Z> <YYYY-MM-DD>`. Skrip ini tak ubah repo; hanya tulis `dist-release/BZ-Bimo-v<X.Y.Z>-<YYYYMMDD>.zip` dan `.sha256`.
3. Skrip **gagal (exit 1)** jika masih ada laluan mutlak folder pengguna Windows (huruf pemacu, folder `Users`, nama pengguna) dalam salinan. Baiki sumber dalam repo (lihat bahagian Sumber di bawah), kemudian ulang. Skrip juga gagal jika nama jenama lama yang dilarang ada; nama produk ialah `BZ-Bimo`, jangan guna nama lain dalam dokumen atau kod.
4. Verify: `python -c` buka zip, `testzip()` mesti `None`; semak senarai fail ada `BZ-Bimo/installbimo.md` dan `BZ-Bimo/skills/install-bz-bimo.mjs`; bandingkan SHA-256 dengan fail `.sha256`.
5. Scan rahsia sebelum edar: token GitHub (awalan `gh` diikuti huruf dan `_`, atau `github` diikuti `_pat_`), `CLOUDFLARE_API_TOKEN=<nilai sebenar>`, `BEGIN ... PRIVATE KEY`, `cfut_`, `sk-...`. Emel dalam contoh ujian (`aa@gmail.com`) ialah fiktif, dibenarkan.
6. **Samakan versi pemasang.** `SUITE_VERSION` dan `SUITE_DATE` dalam `install-bz-bimo.mjs` (root repo) mesti sama dengan `<versi>` dan tarikh build. Skrip hanya kemas kini `installbimo.md` dalam salinan zip, jadi versi sumber mesti ditukar secara manual sebelum build.
7. **Zip dalam `dist-release/` di-commit bersama repo** (pengguna mengedar dari GitHub). Simpan hanya versi terkini: `git rm` zip dan `.sha256` lama dalam commit yang sama dan maklumkan (sejarah git masih menyimpannya; buang sepenuhnya perlukan rewrite + force push, jangan buat tanpa diminta). Naikkan `SUITE_VERSION` bila zip versi itu sudah dipush dengan kandungan berbeza; jika belum dipush, bina semula versi sama.
8. Sahkan dari dalam zip: ekstrak ke folder temp dan jalankan `tests/run-install-tests.mjs` di sana (mesti lulus), serta scan zip untuk laluan peribadi, jenama lama dan rahsia.
9. **Pautan muat turun dalam dokumentasi.** `README.md` dan `installbimo.md` memuatkan nama zip (`dist-release/BZ-Bimo-v<X>-<tarikh>.zip`). Tukar kedua-duanya bila versi atau tarikh bertukar; `run-install-tests.mjs` gagal jika pautan tak menuding ke satu-satunya zip dalam `dist-release/` (dilangkau dalam zip kerana tiada folder itu). README dan `docs/agentbimo.md` berada dalam zip, jadi sebarang edit dokumentasi menuntut zip dibina semula (SHA-256 berubah) sebelum commit; jika belum dipush, bina semula dengan versi sama dan `git commit --amend`.

## Pemasang (install-bz-bimo.mjs)

- Sasaran dikawal jadual `LOC` (folder) dan `IDES` (cara kesan + cara panggil) dalam `install-bz-bimo.mjs`; `--list`, `--verify` dan `--uninstall` berkongsi jadual itu, jadi tambah IDE baharu sekali di situ. Rincian mod pintar dan laluan setiap IDE: `references/ide-targets-and-plugins.md`.
- Sasaran Hermes: `%LOCALAPPDATA%\hermes\skills` (Windows) atau `~/.hermes/skills`. Boleh ditimpa dengan `HERMES_HOME`. Ejen `~/.minimax/agents` hanya untuk MiniMax, jangan salin ke sasaran lain.
- **Uji pemasang dalam rumah palsu.** Gunakan `tests/run-install-tests.mjs` (ia menukar `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `HERMES_HOME`, `PATH`). Jangan jalankan pemasang pada rumah sebenar untuk "mencuba"; ia menimpa pemasangan sebenar pengguna dan, dalam sesi Hermes, menulis ke profile aktif.
- Node `path` untuk Windows: skrip Node kadang tulis ke `\tmp\...` manakala bash baca `/tmp/...`. Semak lokasi sebenar dengan `ls "C:/..."` sebelum mengesahkan.

## Sumber laluan peribadi (betulkan di sumber, bukan hanya dalam zip)

Pengajaran: laluan mutlak dalam dokumentasi (contohnya pautan `file:///` yang bermula dengan huruf pemacu dan folder pengguna) bocor ke zip dan tak berguna pada mesin pelajar. Dalam sumber, guna pautan **relatif** (`../skills/...`, `./bz-bimo-...`). Sebelum tulis dokumentasi, grep `file:///` dan nama folder pengguna mesin kau dalam `docs`, `agents` dan `bz-bimo-*`. Jangan tulis corak itu sebagai literal dalam repo; bina daripada serpihan supaya imbasan tidak terpadan dengan dirinya sendiri.

## Panduan pengguna baru (untuk teks yang dihantar kepada pelajar)

Jangan andaikan keadaan pengguna. Sebelum beri langkah pemasangan, tanya dahulu: (1) sudah ada zip atau belum; (2) sudah ada akaun GitHub atau tidak (zip boleh diterima tanpa akaun); (3) Node.js sudah dipasang atau belum. Teks langkah demi langkah untuk pelajar yang rasmi ada dalam `README.md` (bahagian **📥 Belum Ada Pakej?**: A1-A4 dan B); kemas kini di situ, jangan reka versi lain. Tulis langkah ikut apa yang pelajar nampak di skrin: tampal pautan dalam ruang alamat browser lalu Enter, fail masuk folder Downloads, klik kanan → Extract All, File → Open Folder, dan pilih folder yang ada `installbimo.md` (kadang-kadang ada folder dalam folder). Ayat seperti "muat turun zip dari https://..." tanpa tunjuk tempat klik ditegur pengguna sebagai terlalu kabur untuk pelajar baharu. Jangan tulis perincian skrin sebagai fakta diuji; nyatakan ia berdasarkan pengalaman umum. Urutan ringkas:

1. Dapatkan zip (dari pengajar: Drive / R2 / USB). Repo awam, jadi pautan terus tanpa akaun GitHub: `https://github.com/zamzuriyaakob/BimoAgent/raw/main/dist-release/<nama-zip-terkini>.zip`. Sahkan pautan dengan `curl -sL -o t.zip -w "%{http_code} %{size_download}"` dan `unzip -l` (mesti 200 dan ada 16 `SKILL.md`) sebelum diberi kepada pelajar; `curl -I` menunjukkan 302 dengan saiz 0, jangan jadikan itu ukuran.
2. Extract ke `Documents\BZ-Bimo` (jangan buka dari preview zip).
3. Pasang Node LTS jika `node --version` gagal.
4. Buka folder dalam AI IDE, tampal: `Ikut installbimo.md dan pasangkan BZ-Bimo ke komputer saya sekarang.`
5. New Chat, kemudian panggil `bz-bimo-001-start` / `bz-bimo-continue` ikut IDE (`/`, `@` atau `$`; pemasang memaparkan yang tepat). Pengguna Claude desktop app guna plugin, bukan pemasang (lihat `references/ide-targets-and-plugins.md`).

6. **Folder projek berasingan.** Selepas pasang, skill bersifat global; folder `BZ-Bimo` tak perlu dibuka lagi. Cadangkan pelajar buat folder kosong lain (contoh `Documents\Projek-Saya`), buka dalam AI IDE, buka New Chat, kemudian panggil `bz-bimo-001-start`. Hasil dijana dalam `outputPRD/<nama-projek>/` di dalam folder itu, jadi satu folder boleh memuat beberapa sistem. Jangan jadikan folder `BZ-Bimo` sebagai folder projek (skill dan hasil bercampur). Ini cadangan, bukan syarat dokumentasi.

### Laluan `git clone` (dua susunan folder)

Zip meletakkan pemasang di `<SUITE_ROOT>/skills/install-bz-bimo.mjs`; klon repo meletakkannya di akar (`<SUITE_ROOT>/install-bz-bimo.mjs`, tiada folder `skills/`). `installbimo.md` kerana itu menetapkan `SUITE_ROOT` (folder yang ada `installbimo.md`) dan `INSTALLER_DIR` (`<SUITE_ROOT>/skills` jika pemasang wujud di situ, kalau tidak `<SUITE_ROOT>`). Jangan tulis `<SUITE_ROOT>/skills/...` secara tegar dalam `installbimo.md`; ujian dokumentasi dalam `run-install-tests.mjs` menjaganya. Mesej langkah akhir pemasang memilih `skills/` atau tidak ikut `basename(HERE)`, jadi jangan tegarkan laluan dalam mesej cetak juga.

Sahkan laluan klon dengan klon bersih ke folder temp, jalankan pemasang dalam **subshell** rumah palsu (`--ide claude,cursor`, kemudian `--verify`), dan `tests/run-install-tests.mjs` di dalam klon itu. Pelajar tidak boleh menaip "git bimo install"; itu bukan arahan sebenar. Ayat satu baris dari GitHub yang sebenar ialah laluan plugin (`/plugin marketplace add zamzuriyaakob/BimoAgent` di Claude Code; `codex plugin marketplace add ...` di Codex). Semak `README.md` untuk ayat usang (contoh "repo private") apabila status repo berubah.

Untuk Cloudflare (deploy), Wrangler dan akaun yang betul diurus oleh `bz-bimo-006-deploy` (lihat `account-switch.md`).
