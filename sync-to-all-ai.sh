#!/usr/bin/env bash
# NOTA: skrip ini ialah mod lama (satu folder setiap IDE). Disyorkan: node skills/install-bz-bimo.mjs
#       (mod pintar: kesan IDE, tiada skill berganda; guna --list untuk semak pelan).
set -euo pipefail

# sync-to-all-ai.sh — Pemasang fallback untuk macOS & Linux apabila Node.js belum dipasang.
# Salin semua skill bz-* ke 5 lokasi AI IDE + ejen ke ~/.minimax/agents/

SKILLS_DIR="$(cd "$(dirname "$0")" && pwd)"
SUITE_ROOT="$(dirname "$SKILLS_DIR")"

SKILL_NAMES=()
for dir in "$SKILLS_DIR"/bz-*; do
  if [ -d "$dir" ] && [ -f "$dir/SKILL.md" ]; then
    SKILL_NAMES+=("$(basename "$dir")")
  fi
done

if [ "${#SKILL_NAMES[@]}" -eq 0 ]; then
  echo "[GAGAL] Tiada folder kemahiran bz-* yang mempunyai SKILL.md di dalam: $SKILLS_DIR" >&2
  exit 1
fi

TARGETS=(
  "MiniMax Code|$HOME/.minimax/skills"
  "Claude Code|$HOME/.claude/skills"
  "Cursor|$HOME/.cursor/skills"
  "Gemini CLI|$HOME/.gemini/skills"
  "Antigravity|$HOME/.gemini/config/skills"
  "OpenCode|$HOME/.config/opencode/skills"
  "Hermes|${HERMES_HOME:-$HOME/.hermes}/skills"
)

is_valid_skill() {
  local needle="$1"
  local s
  for s in "${SKILL_NAMES[@]}"; do
    if [ "$s" = "$needle" ]; then
      return 0
    fi
  done
  return 1
}

echo "=== PEMASANGAN EKOSISTEM BZ-BIMO (macOS / Linux) ==="
echo "Folder Root: $SUITE_ROOT"
echo ""

for entry in "${TARGETS[@]}"; do
  name="${entry%%|*}"
  root="${entry#*|}"
  mkdir -p "$root"

  for skill in "${SKILL_NAMES[@]}"; do
    src="$SKILLS_DIR/$skill"
    dst="$root/$skill"
    rm -rf "$dst"
    mkdir -p "$dst"
    (cd "$src" && tar --exclude='node_modules' --exclude='.git' --exclude='.DS_Store' --exclude='Thumbs.db' --exclude='package-lock.json' -cf - .) | (cd "$dst" && tar -xf -)
  done

  # Buang folder bz-* usang yang tiada dalam senarai
  for old in "$root"/bz-*; do
    [ -d "$old" ] || continue
    base="$(basename "$old")"
    if ! is_valid_skill "$base"; then
      rm -rf "$old"
    fi
  done

  echo "  [SALIN] $name -> $root (${#SKILL_NAMES[@]} skill)"
done

mkdir -p "$HOME/.minimax"
printf '%s' "$SUITE_ROOT" > "$HOME/.minimax/bz-bimo-root.txt"

AGENTS_SRC="$SKILLS_DIR/agents"
AGENTS_DST="$HOME/.minimax/agents"
AGENT_COUNT=0
VALID_AGENTS=()

if [ -d "$AGENTS_SRC" ]; then
  mkdir -p "$AGENTS_DST"
  for adir in "$AGENTS_SRC"/bz-*; do
    [ -d "$adir" ] || continue
    aname="$(basename "$adir")"
    tpl="$adir/agent.md"
    [ -f "$tpl" ] || continue
    VALID_AGENTS+=("$aname")
    rm -rf "$AGENTS_DST/$aname"
    mkdir -p "$AGENTS_DST/$aname"
    awk -v root="$SUITE_ROOT" '
      /^[ \t]*defaultWorkspaceDir:[ \t]*/ {
        match($0, /^[ \t]*defaultWorkspaceDir:[ \t]*/)
        print substr($0, 1, RLENGTH) root
        next
      }
      { print }
    ' "$tpl" > "$AGENTS_DST/$aname/agent.md"
    AGENT_COUNT=$((AGENT_COUNT + 1))
  done

  for old_agent in "$AGENTS_DST"/bz-*; do
    [ -d "$old_agent" ] || continue
    abase="$(basename "$old_agent")"
    found=0
    for va in "${VALID_AGENTS[@]}"; do
      if [ "$va" = "$abase" ]; then
        found=1
        break
      fi
    done
    if [ "$found" -eq 0 ]; then
      rm -rf "$old_agent"
    fi
  done
fi

echo ""
if command -v node >/dev/null 2>&1; then
  echo "  Node.js dikesan: $(node --version)"
else
  echo "  [NOTA] Node.js belum dipasang. Pasang Node.js LTS dari https://nodejs.org untuk fungsi audit & documenter penuh."
fi

echo ""
echo "=============================================================="
echo "[BERJAYA] PEMASANGAN BZ-BIMO SELESAI!"
echo "  - Versi & Tarikh     : v3.1.0 (2026-11-26)"
echo "  - Kemahiran dipasang : ${#SKILL_NAMES[@]} skill x 5 platform"
echo "  - Ejen dipasang      : $AGENT_COUNT ejen -> $AGENTS_DST"
echo "  - Penunjuk Root      : $HOME/.minimax/bz-bimo-root.txt"
echo ""
echo "LANGKAH SETERUSNYA:"
echo "  1. Buka SESI CHAT BAHARU (New Chat) dalam AI IDE anda."
echo "  2. Projek baharu : taip /bz-bimo-001-start  (atau @bz-001-start)"
echo "  3. Sambung kerja : taip /bz-bimo-continue   (atau @bz-continue)"
echo "=============================================================="
