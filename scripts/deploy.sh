#!/usr/bin/env bash
set -euo pipefail

# deploy.sh - minimal deploy helper to run on the remote server
# Usage: ./scripts/deploy.sh --tag <sha> [--backup-dir /tmp/backups]

TAG=""
BACKUP_DIR="/tmp/botpan_backups"

while [[ $# -gt 0 ]]; do
  case $1 in
    --tag) TAG="$2"; shift 2;;
    --backup-dir) BACKUP_DIR="$2"; shift 2;;
    *) echo "Unknown arg: $1"; exit 2;;
  esac
done

if [ -z "$TAG" ]; then
  echo "No tag provided. Use --tag <sha>" >&2
  exit 2
fi

echo "Starting deploy for tag: $TAG"
mkdir -p "$BACKUP_DIR"

# Basic file snapshot
echo "Archiving current deploy directory to $BACKUP_DIR/deploy-$(date +%Y%m%d%H%M).tar.gz"
tar -czf "$BACKUP_DIR/deploy-$(date +%Y%m%d%H%M).tar.gz" . || true

# Optional DB dump if pg_dump available and env DATABASE_URL set
if command -v pg_dump >/dev/null 2>&1 && [ -n "${DATABASE_URL:-}" ]; then
  echo "Dumping database to $BACKUP_DIR/db-$(date +%Y%m%d%H%M).sql.gz"
  pg_dump --dbname="$DATABASE_URL" | gzip > "$BACKUP_DIR/db-$(date +%Y%m%d%H%M).sql.gz" || true
fi

echo "Pulling images..."
docker compose pull || true

echo "Bringing up DB (if defined)..."
docker compose up -d db || true

echo "Bringing up backend with tag: $TAG"
# If compose references images by name, you can override via image env or use docker run
docker compose up -d --no-deps --build backend || true

echo "Waiting for backend health..."
for i in {1..20}; do
  if curl -fsS http://localhost:3690/health >/dev/null 2>&1; then
    echo "Backend healthy"
    break
  fi
  echo "Waiting... ($i)"
  sleep 3
done

echo "Bringing up frontend"
docker compose up -d --no-deps --build frontend || true

echo "Deploy finished. Keep backups at $BACKUP_DIR"

exit 0
