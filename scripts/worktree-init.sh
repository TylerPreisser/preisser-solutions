#!/usr/bin/env bash
# Fast worktree bootstrap for preisser-solutions:
# 1. Warns if HEAD is >5 commits behind origin/main (never mutates git state).
# 2. Links matching node_modules entries from another checkout with the exact same
#    package-lock.json (keeping a real node_modules/ dir so caches stay local), or
#    falls back to `npm ci --no-audit --no-fund --prefer-offline`.
# 3. Runs `next typegen` so next-env.d.ts and .next/types are ready immediately.
#
# Usage: bash scripts/worktree-init.sh
set -euo pipefail

WT="$(git rev-parse --show-toplevel)"
cd "$WT"

# 1. Stale-base warning (read-only; never mutates git state).
if git rev-parse -q --verify origin/main >/dev/null 2>&1; then
  behind="$(git rev-list --count HEAD..origin/main 2>/dev/null || echo 0)"
  if [ "$behind" -gt 5 ]; then
    echo "worktree-init: WARNING HEAD is $behind commits behind origin/main" >&2
  fi
fi

# 2. Ensure node_modules matches this worktree's package-lock.json.
real_home="${RIG_HOME:-$HOME}"
canonical_root="$real_home/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current"

ensure_node_modules() {
  if [ -d "$WT/node_modules" ] && [ ! -L "$WT/node_modules" ] && [ -x "$WT/node_modules/.bin/next" ]; then
    echo "worktree-init: node_modules already present"
    return 0
  fi

  local src="" cand=""
  while IFS= read -r cand; do
    [ -n "$cand" ] || continue
    [ "$cand" != "$WT" ] || continue
    [ -d "$cand/node_modules/.bin" ] && [ ! -L "$cand/node_modules" ] || continue
    [ -f "$cand/package-lock.json" ] && cmp -s "$cand/package-lock.json" "$WT/package-lock.json" || continue
    src="$cand/node_modules"
    break
  done < <(
    git worktree list --porcelain | sed -n 's/^worktree //p'
    printf '%s\n' "$canonical_root"
  )

  if [ -n "$src" ]; then
    [ -L "$WT/node_modules" ] && rm -f "$WT/node_modules"
    mkdir -p "$WT/node_modules"
    local e name
    shopt -s dotglob nullglob
    for e in "$src"/*; do
      name="${e##*/}"
      [ "$name" = ".cache" ] && continue
      if [ ! -e "$WT/node_modules/$name" ] && [ ! -L "$WT/node_modules/$name" ]; then
        ln -s "$e" "$WT/node_modules/$name"
      fi
    done
    shopt -u dotglob nullglob
    echo "worktree-init: node_modules linked from $src"
  else
    [ -L "$WT/node_modules" ] && rm -f "$WT/node_modules"
    echo "worktree-init: no matching node_modules found; running npm ci --no-audit --no-fund --prefer-offline" >&2
    npm ci --no-audit --no-fund --prefer-offline
  fi
}

ensure_node_modules

# 3. Generate next-env.d.ts and .next/types without a full build.
if [ -x "$WT/node_modules/.bin/next" ]; then
  "$WT/node_modules/.bin/next" typegen
else
  npx next typegen
fi

echo "worktree-init: ready ($WT)"
