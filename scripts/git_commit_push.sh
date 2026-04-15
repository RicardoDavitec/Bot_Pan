#!/usr/bin/env bash
set -euo pipefail

# Interactive commit + push helper
# Usage: ./git_commit_push.sh [files...]

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

FILES=${@:-.}

# Suggest default message: emoji + conventional prefix + short hash
SHORT_HASH=$(git rev-parse --short HEAD 2>/dev/null || echo "no-git")
DEFAULT_MSG="✨ feat: changes ($SHORT_HASH)"

TMPMSG=$(mktemp /tmp/commitmsg.XXXXXX)
echo "$DEFAULT_MSG" > "$TMPMSG"

${EDITOR:-nano} "$TMPMSG"

MSG=$(sed -e 's/[[:space:]]*$//' "$TMPMSG")
rm -f "$TMPMSG"

if [ -z "$MSG" ]; then
  echo "Aborting: empty commit message." >&2
  exit 1
fi

echo "Proposed commit message:"
echo "---"
echo "$MSG"
echo "---"

read -p "Proceed with commit? [y/N]: " yn
case "$yn" in
  [Yy]* ) ;;
  * ) echo "Commit cancelled."; exit 0;;
esac

git add -- "$FILES"
git commit -m "$MSG"

read -p "Push to remote? [y/N]: " yp
case "$yp" in
  [Yy]* )
    BRANCH=$(git rev-parse --abbrev-ref HEAD)
    git push origin "$BRANCH"
    ;;
  * ) echo "Skipping push.";;
esac

echo "Done."
