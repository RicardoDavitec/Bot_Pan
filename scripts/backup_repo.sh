#!/usr/bin/env bash
set -euo pipefail

# Backup Bot_Pan repository to Windows drive E: (WSL mount /mnt/e)
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
# Windows target path: E:\VS-WSL-Backup\Bot_Pan -> WSL mount: /mnt/e/VS-WSL-Backup/Bot_Pan
WIN_BACKUP_DIR="/mnt/e/VS-WSL-Backup/Bot_Pan"

if [ ! -d "$WIN_BACKUP_DIR" ]; then
  echo "Warning: Windows backup path $WIN_BACKUP_DIR not found. Creating local backups/ instead."
  BACKUP_DIR="$ROOT_DIR/backups"
else
  BACKUP_DIR="$WIN_BACKUP_DIR"
fi

mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d_%H%M%S)
GIT_HASH=$(git -C "$ROOT_DIR" rev-parse --short HEAD 2>/dev/null || echo "no-git")
OUT="$BACKUP_DIR/Bot_Pan_backup_${TS}_${GIT_HASH}.tar.gz"

echo "Creating backup at $OUT (excluding node_modules, .git)"
tar --exclude='./node_modules' --exclude='./backups' --exclude='./.git' -czf "$OUT" -C "$ROOT_DIR" .

echo "Backup created: $OUT"