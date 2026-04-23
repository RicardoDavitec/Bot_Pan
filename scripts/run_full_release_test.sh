#!/usr/bin/env bash
set -euo pipefail

SCRIPTS_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Running env checks (if script exists)"
if [ -x "$SCRIPTS_DIR/check_env.sh" ]; then
  "$SCRIPTS_DIR/check_env.sh"
else
  echo "No local check_env.sh in Bot_Pan/scripts — skipping environment checks."
fi

echo "Creating backup to Windows E: (or local backups/)"
"$SCRIPTS_DIR/backup_repo.sh"

echo "Building mobile app is project-specific; ensure mobile sources exist in workspace and run appropriate build script from there."

# If there is a known mobile build script in sibling projects, call it here (optional)
# Example (disabled):
# ../simp_bot_pan/scripts/build_and_install.sh

echo "Run smoke tests: ensure API_BASE env if needed"
if [ -x "$SCRIPTS_DIR/smoke_test.sh" ]; then
  API_BASE=${API_BASE:-"https://api-panico.franca.sp.gov.br"}
  API_BASE="$API_BASE" "$SCRIPTS_DIR/smoke_test.sh"
else
  echo "No smoke_test.sh present in Bot_Pan/scripts — create or run tests manually against https://api-panico.franca.sp.gov.br"
fi

echo "Run full release test finished."