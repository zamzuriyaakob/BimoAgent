#!/usr/bin/env python3
"""Bina pakej edaran BZ-Bimo (zip) dari root repo BimoAgent.

Layout zip (sama seperti v3.1.0):
  BZ-Bimo/installbimo.md
  BZ-Bimo/skills/...          <- semua isi root repo (kecuali installbimo.md)

Dikecualikan: .git, dist-release, node_modules, plugins/, .claude-plugin/, .agents/ (lapisan plugin hanya untuk GitHub), *.zip, .gitignore, package*.json

Langkah:
  1. Salin ke folder staging sementara (repo TAK diubah).
  2. Buang laluan mutlak peribadi (folder pengguna Windows) dalam salinan.
  3. Gagal (exit 1) jika laluan peribadi masih tertinggal, supaya tak diedar.
  4. Kemas kini versi/tarikh dalam salinan installbimo.md.
  5. Zip + SHA-256 (.sha256) dalam dist-release/.

Usage: python build-dist.py <root-repo> <versi e.g. v3.2.0> <tarikh YYYY-MM-DD>
"""
import os, re, sys, shutil, zipfile, hashlib, tempfile, json

if len(sys.argv) != 4:
    print(__doc__); sys.exit(2)
REPO, VERSION, DATE_ISO = sys.argv[1], sys.argv[2], sys.argv[3]
STAGE = os.path.join(tempfile.gettempdir(), 'bzbimo-stage')
OUT_DIR = os.path.join(REPO, 'dist-release')
OUT = os.path.join(OUT_DIR, f'BZ-Bimo-{VERSION}-{DATE_ISO.replace("-", "")}.zip')

SKIP_DIRS = {'.git', 'dist-release', 'node_modules', 'plugins', '.claude-plugin', '.agents'}
SKIP_FILES = {'.gitignore', 'package.json', 'package-lock.json'}
TEXT_EXT = ('.md', '.mjs', '.js', '.json', '.ps1', '.sh', '.txt', '.html')

# 1. Salin
if os.path.exists(STAGE):
    shutil.rmtree(STAGE)
root_out = os.path.join(STAGE, 'BZ-Bimo')
os.makedirs(os.path.join(root_out, 'skills'))
for dirpath, dirnames, filenames in os.walk(REPO):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    for fn in filenames:
        if fn.endswith('.zip') or fn in SKIP_FILES:
            continue
        src = os.path.join(dirpath, fn)
        rel = os.path.relpath(src, REPO)
        if os.path.dirname(rel) == '' and fn == 'installbimo.md':
            dst = os.path.join(root_out, 'installbimo.md')
        else:
            dst = os.path.join(root_out, 'skills', rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)

# 2. Buang laluan peribadi (hanya salinan).
# Tangkap laluan mutlak folder pengguna Windows (juga bentuk file:///) sehingga marker pertama
# (skills/ docs/ agents/ bz-bimo-*), supaya pautan kekal relatif.
ABS = re.compile(r'(?:file:///?)?C:[\\/]+Users[\\/]+[^\\/\s`)\]"\']+[\\/]+[^\s`)\]"\']*?(?=(?:skills|docs|agents|bz-bimo-[\w-]+)[\\/])')
for dp, _, fns in os.walk(root_out):
    for fn in fns:
        if not fn.endswith(TEXT_EXT):
            continue
        fp = os.path.join(dp, fn)
        raw = open(fp, 'rb').read().decode('utf-8')
        new = ABS.sub('', raw)
        if new != raw:
            open(fp, 'wb').write(new.encode('utf-8'))

# 3. Pastikan tiada laluan peribadi tertinggal
LEFT = re.compile(r'C:[\\/]+Users[\\/]+(?!Public)[^\\/\s]+[\\/]', re.I)
BRAND = re.compile('BZ' + 'Academy', re.I)  # dibina daripada serpihan: sumber tidak boleh memuatkan nama lama
left = []
for dp, _, fns in os.walk(root_out):
    for fn in fns:
        if fn.endswith(TEXT_EXT):
            fp = os.path.join(dp, fn)
            for i, line in enumerate(open(fp, 'rb').read().decode('utf-8').splitlines(), 1):
                if LEFT.search(line) or BRAND.search(line):
                    left.append(f'{os.path.relpath(fp, STAGE)}:{i}')
if left:
    print(json.dumps({'ok': False, 'error': 'laluan peribadi tertinggal', 'lines': left[:50]}, indent=2, ensure_ascii=False))
    sys.exit(1)

# 4. Versi dalam salinan installbimo.md
ib = os.path.join(root_out, 'installbimo.md')
txt = open(ib, 'rb').read().decode('utf-8')
txt = re.sub(r'\*\*Versi Pakej:\*\* `v[\d.]+`', f'**Versi Pakej:** `{VERSION}`', txt, count=1)
txt = re.sub(r'\*\*Tarikh Keluaran:\*\* `[\d-]+`', f'**Tarikh Keluaran:** `{DATE_ISO}`', txt, count=1)
open(ib, 'wb').write(txt.encode('utf-8'))

# 5. Zip + SHA-256
os.makedirs(OUT_DIR, exist_ok=True)
if os.path.exists(OUT):
    os.remove(OUT)
count = 0
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for dp, _, fns in os.walk(STAGE):
        for fn in sorted(fns):
            full = os.path.join(dp, fn)
            z.write(full, os.path.relpath(full, STAGE).replace(os.sep, '/'))
            count += 1
h = hashlib.sha256(open(OUT, 'rb').read()).hexdigest()
open(OUT + '.sha256', 'w', encoding='utf-8').write(f'{h}  {os.path.basename(OUT)}\n')
print(json.dumps({'ok': True, 'zip': OUT, 'files': count, 'sha256': h, 'size': os.path.getsize(OUT)}, indent=2, ensure_ascii=False))
