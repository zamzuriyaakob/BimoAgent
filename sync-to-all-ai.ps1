# sync-to-all-ai.ps1
# Salin skill suite BZ-Bimo dari project (SSOT) ke SEMUA tool AI yang ada
# pada mesin ini, supaya skill yang sama boleh diguna di mana-mana AI.
#
# Kenapa perlu: MiniMax Code hanya scan 3 lokasi tetap:
#   - {{DATA_DIR}}\.builtin-skills\<n>\
#   - {{DATA_DIR}}\skills\<n>\            <-- MCode
#   - {{DATA_DIR}}\agents\<agent>\skills\<n>\
# Folder skills\ dalam project TIDAK di-scan.
#
# Tool lain guna standard "Agent Skills" yang sama (SKILL.md + YAML frontmatter
# name/description), jadi format skill BZ terus compatible:
#   - Claude Code : ~\.claude\skills\
#   - Cursor      : ~\.cursor\skills\
#   - Gemini CLI  : ~\.gemini\skills\
#   - Antigravity : ~\.gemini\config\skills\
#   - OpenCode    : ~\.config\opencode\skills\
#   - Hermes      : %LOCALAPPDATA%\hermes\skills\ (atau $env:HERMES_HOME\skills)
#
# NOTA: skrip ini ialah mod lama (satu folder setiap IDE). Disyorkan: node skills/install-bz-bimo.mjs
#       (mod pintar: kesan IDE, tiada skill berganda; guna --list untuk semak pelan).
#
# Guna:  powershell -ExecutionPolicy Bypass -File .\sync-to-all-ai.ps1
# Jalankan SELEPAS setiap edit pada skill di folder ini.

$ErrorActionPreference = 'Stop'

$Source = Join-Path $PSScriptRoot ''
$Home2 = $env:USERPROFILE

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

# Hermes: ikut HERMES_HOME jika ditetapkan, jika tidak %LOCALAPPDATA%\hermes
$HermesHome = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }

# Nama paparan + lokasi skills root setiap tool AI
$Targets = @(
    @{ Name = 'MiniMax Code'; Path = (Join-Path $Home2 '.minimax\skills') },
    @{ Name = 'Claude Code';  Path = (Join-Path $Home2 '.claude\skills') },
    @{ Name = 'Cursor';       Path = (Join-Path $Home2 '.cursor\skills') },
    @{ Name = 'Gemini CLI';   Path = (Join-Path $Home2 '.gemini\skills') },
    @{ Name = 'Antigravity';  Path = (Join-Path $Home2 '.gemini\config\skills') },
    @{ Name = 'OpenCode';     Path = (Join-Path $Home2 '.config\opencode\skills') },
    @{ Name = 'Hermes';       Path = (Join-Path $HermesHome 'skills') }
)

$failed = $false

foreach ($t in $Targets) {
    $root = $t.Path
    if (-not (Test-Path $root)) {
        New-Item -ItemType Directory -Path $root -Force | Out-Null
    }

    Write-Host ''
    Write-Host ("=== {0} -> {1}" -f $t.Name, $root) -ForegroundColor Cyan

    foreach ($name in $SkillNames) {
        $src = Join-Path $Source $name
        $dst = Join-Path $root $name

        if (-not (Test-Path (Join-Path $src 'SKILL.md'))) {
            Write-Host ("  LEWATI  {0} - SKILL.md tiada dalam source" -f $name) -ForegroundColor Red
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
        Write-Host ("  SALIN   {0} ({1} fail)" -f $name, $fileCount) -ForegroundColor Green
    }

    # Buang folder skill usang yang tak ada dalam senarai (cth selepas rename)
    # - elak duplicate lama+baharu dalam slash menu platform
    Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like 'bz-*' -and ($SkillNames -notcontains $_.Name) } |
        ForEach-Object {
            Write-Host ("  BUANG   {0} (skill usang - tak ada dalam senarai)" -f $_.Name) -ForegroundColor Yellow
            Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
}

Write-Host ''

# --- Patch ejen global supaya PORTABLE --------------------------------------
# 1) tulis fail penunjuk: folder root suite (ikut lokasi skill semasa)
# 2) patch defaultWorkspaceDir hanya pada salinan destinasi (~/.minimax/agents/)
#    supaya fail sumber skills/agents/*/agent.md kekal bersih tanpa path mesin tempatan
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

Write-Host '[BERJAYA] Sync BZ-Bimo selesai (v3.1.0 | 2026-11-26).' -ForegroundColor Green
Write-Host 'Siap. Sesi MCode yang sedang terbuka masih guna senarai lama.' -ForegroundColor Cyan
Write-Host 'Buka chat/sesi BARU untuk slash menu tunjuk skill baharu.' -ForegroundColor Cyan

if ($failed) {
    exit 1
}
exit 0
