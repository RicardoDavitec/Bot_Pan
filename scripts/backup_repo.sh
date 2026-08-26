#!/usr/bin/env bash
set -euo pipefail

# Backup Bot_Pan repository to Windows drive F: (WSL mount /mnt/f)
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
# Windows target: F:\VS-WSL-Backup\Bot_Pan -> WSL: /mnt/f/VS-WSL-Backup/Bot_Pan
if [ -d /mnt/f ]; then
  WIN_BACKUP_DIR="/mnt/f/VS-WSL-Backup/Bot_Pan"
elif [ -d /mnt/e ]; then
  WIN_BACKUP_DIR="/mnt/e/VS-WSL-Backup/Bot_Pan"
else
  WIN_BACKUP_DIR=""
fi

if [ -z "$WIN_BACKUP_DIR" ] || [ ! -d "$WIN_BACKUP_DIR" ]; then
  if [ -n "$WIN_BACKUP_DIR" ]; then
    mkdir -p "$WIN_BACKUP_DIR" 2>/dev/null || true
  fi
fi
if [ -z "$WIN_BACKUP_DIR" ] || [ ! -d "$WIN_BACKUP_DIR" ]; then
  echo "Warning: Windows backup path not found. Falling back to repo backups/"
  BACKUP_DIR="$ROOT_DIR/backups"
else
  BACKUP_DIR="$WIN_BACKUP_DIR"
fi

mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d_%H%M%S)
# Timestamp in pt-BR format: DD_MM_YY-hh_mm
TS_PT=$(date +"%d_%m_%y-%H_%M")

# Last commit subject (sanitized) or short hash
LAST_COMMIT_SUBJECT=$(git -C "$ROOT_DIR" log -1 --pretty=%s 2>/dev/null || true)
if [ -z "$LAST_COMMIT_SUBJECT" ]; then
  GIT_HASH=$(git -C "$ROOT_DIR" rev-parse --short HEAD 2>/dev/null || echo "no-git")
  IDENT="$GIT_HASH"
else
  # sanitize: replace spaces with '_' and remove unsafe chars
  IDENT=$(echo "$LAST_COMMIT_SUBJECT" | tr ' ' '_' | tr -cd 'A-Za-z0-9_-')
  if [ -z "$IDENT" ]; then
    IDENT=$(git -C "$ROOT_DIR" rev-parse --short HEAD 2>/dev/null || echo "no-git")
  fi
fi

OUT="$BACKUP_DIR/Bot_Pan_${IDENT}_${TS_PT}.tar.gz"

echo "Creating backup at $OUT (excluding node_modules, .git)"
tar --exclude='./node_modules' --exclude='./backups' --exclude='./.git' -czf "$OUT" -C "$ROOT_DIR" .

# Create sha256 checksum file next to archive
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$OUT" | awk '{print $1}' > "$OUT.sha256"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "$OUT" | awk '{print $1}' > "$OUT.sha256"
else
  echo "Warning: no sha256 utility found; skipping checksum generation"
fi

echo "Backup created: $OUT"
echo "Checksum saved: $OUT.sha256"