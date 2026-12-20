# sync-to-global.ps1
# Salin skill suite BZ-Bimo dari project (SSOT) ke lokasi global MiniMax Code
# supaya ia muncul dalam slash menu (/bz-bimo-001-start, /bz-bimo-002-analysis, ...).
#
# Kenapa perlu: MiniMax Code hanya scan 3 lokasi tetap:
#   - {{DATA_DIR}}\.builtin-skills\<n>\
#   - {{DATA_DIR}}\skills\<n>\            <-- lokasi ini
#   - {{DATA_DIR}}\agents\<agent>\skills\<n>\
# Folder skills\ dalam project TIDAK di-scan.
#
# Guna:  powershell -ExecutionPolicy Bypass -File .\sync-to-global.ps1
# Jalankan SELEPAS setiap edit pada skill di folder ini.

$ErrorActionPreference = 'Stop'

$Source = Join-Path $PSScriptRoot ''
$Target = Join-Path $env:USERPROFILE '.minimax\skills'

$SkillNames = @(
    'bz-bimo-001-start',
    'bz-bimo-002-analysis',
    'bz-bimo-003-dispatch',
    'bz-bimo-004-cf',
    'bz-bimo-004-fb',
    'bz-bimo-004-gas',
    'bz-bimo-004-post',
    'bz-bimo-005-audit',
    'bz-bimo-006-deploy',
    'bz-bimo-addmodule',
    'bz-bimo-chipasia',
    'bz-bimo-continue',
    'bz-bimo-documenter',
    'bz-bimo-manage-agent',
    'bz-connect-fb',
    'bz-postgres-switcher',
    'bz-bimo-updater',
    'bz-bimo-ask'
)

if (-not (Test-Path $Target)) {
    New-Item -ItemType Directory -Path $Target -Force | Out-Null
}

$failed = $false

foreach ($name in $SkillNames) {
    $src = Join-Path $Source $name
    $dst = Join-Path $Target $name

    if (-not (Test-Path (Join-Path $src 'SKILL.md'))) {
        Write-Host "LEWATI  $name - SKILL.md tiada dalam source" -ForegroundColor Red
        $failed = $true
        continue
    }

    # Buang dest lama supaya fail yang dihapus dalam source tidak tertinggal (avoid drift)
    if (Test-Path $dst) {
        Remove-Item $dst -Recurse -Force
    }

    Copy-Item -Path $src -Destination $dst -Recurse -Force

    # Buang node_modules - dependency tempalan skill (cth PGlite) tak perlu merebak ke platform lain
    $nmDirs = Get-ChildItem -LiteralPath $dst -Directory -Recurse -Force -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -eq 'node_modules' }
    foreach ($d in ($nmDirs | Sort-Object { $_.FullName.Length } -Descending)) {
        Remove-Item -LiteralPath $d.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }

    $fileCount = (Get-ChildItem $dst -Recurse -File).Count
    Write-Host ("SALIN   {0} -> {1} ({2} fail)" -f $name, $dst, $fileCount) -ForegroundColor Green
}

# Buang folder skill usang yang tak ada dalam senarai (cth selepas rename)
# - elak duplicate lama+baharu dalam slash menu
Get-ChildItem -LiteralPath $Target -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -like 'bz-*' -and ($SkillNames -notcontains $_.Name) } |
    ForEach-Object {
        Write-Host ("BUANG   {0} (skill usang - tak ada dalam senarai)" -f $_.Name) -ForegroundColor Yellow
        Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
    }

Write-Host ''

# --- Patch ejen global supaya PORTABLE --------------------------------------
# 1) tulis fail penunjuk: folder root suite (ikut lokasi skill semasa)
# 2) patch defaultWorkspaceDir dalam 16 agent.md supaya ikut root yang sama
#    (agent.md kini guna PATH RESOLUTION - path sebenar datang dari workspace)
$SuiteRoot = Split-Path $PSScriptRoot -Parent
$PointerFile = Join-Path $env:USERPROFILE (Join-Path .minimax bz-bimo-root.txt)
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

try {
    [System.IO.File]::WriteAllText($PointerFile, $SuiteRoot, $Utf8NoBom)
    Write-Host ("  PENUNUK {0} -> {1}" -f $PointerFile, $SuiteRoot) -ForegroundColor Cyan
} catch {
    Write-Host ("  PENUNUK GAGAL: {0}" -f $_.Exception.Message) -ForegroundColor Yellow
}

$AgentsSrc = Join-Path $PSScriptRoot 'agents'
$AgentsDir = Join-Path $env:USERPROFILE (Join-Path .minimax agents)
$ValidAgentNames = @()
if (Test-Path $AgentsSrc) {
    Get-ChildItem $AgentsSrc -Directory | Where-Object { $_.Name -like 'bz-*' } | ForEach-Object {
        $ValidAgentNames += $_.Name
        $tpl = Join-Path $_.FullName 'agent.md'
        if (-not (Test-Path $tpl)) { return }
        $c = [System.IO.File]::ReadAllText($tpl)
        $n = [regex]::Replace($c, '(?m)^([ \t]*defaultWorkspaceDir:[ \t]*).*$', ('${1}' + $SuiteRoot))
        $dstDir = Join-Path $AgentsDir $_.Name
        if (Test-Path $dstDir) { Remove-Item $dstDir -Recurse -Force }
        New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
        $dst = Join-Path $dstDir 'agent.md'
        [System.IO.File]::WriteAllText($dst, $n, $Utf8NoBom)
        Write-Host ("  EJEN    {0} -> {1}" -f $_.Name, $SuiteRoot) -ForegroundColor Green
    }

    # Buang folder ejen usang (cth selepas rename) supaya tidak bertindih di slash menu
    Get-ChildItem -LiteralPath $AgentsDir -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like 'bz-*' -and ($ValidAgentNames -notcontains $_.Name) } |
        ForEach-Object {
            Write-Host ("  BUANG_EJEN {0} (ejen usang - tak ada dalam senarai)" -f $_.Name) -ForegroundColor Yellow
            Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
}

Write-Host 'Siap. Sesi MCode yang sedang terbuka masih guna senarai lama.' -ForegroundColor Cyan
Write-Host 'Buka chat/sesi BARU untuk slash menu tunjuk skill baharu.' -ForegroundColor Cyan

if ($failed) {
    exit 1
}
exit 0
