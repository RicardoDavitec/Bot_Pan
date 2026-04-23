#!/usr/bin/env bash
set -euo pipefail

# Roteiro de corte do Bot_Pan no servidor 172.21.31.167
# Executar dentro da pasta do projeto no servidor após copiar os arquivos.

COMPOSE_CMD=${COMPOSE_CMD:-docker-compose}
BACKUP_ROOT=${BACKUP_ROOT:-"$PWD/backups/cutover"}
STAMP=$(date +%Y%m%d_%H%M%S)
SNAPSHOT_DIR="$BACKUP_ROOT/$STAMP"

mkdir -p "$SNAPSHOT_DIR"

echo "[1/7] Salvando snapshot local do estado atual..."
cp -f .env "$SNAPSHOT_DIR/.env" 2>/dev/null || true
cp -f docker-compose.yml "$SNAPSHOT_DIR/docker-compose.yml" 2>/dev/null || true
cp -f .env.server.example "$SNAPSHOT_DIR/.env.server.example" 2>/dev/null || true

echo "[2/7] Validando compose..."
$COMPOSE_CMD config >/dev/null

echo "[3/7] Subindo PostgreSQL..."
$COMPOSE_CMD up -d db
for i in {1..30}; do
  if $COMPOSE_CMD exec -T db pg_isready -U "${POSTGRES_USER:-botpan}" -d "${POSTGRES_DB:-botpan}" >/dev/null 2>&1; then
    echo "PostgreSQL pronto"
    break
  fi
  sleep 2
done

echo "[4/7] Subindo backend..."
$COMPOSE_CMD up -d backend
for i in {1..30}; do
  if curl -fsS http://localhost:3690/health >/dev/null 2>&1; then
    echo "Backend pronto"
    break
  fi
  sleep 2
done

echo "[5/7] Subindo frontend..."
$COMPOSE_CMD up -d frontend
for i in {1..30}; do
  if curl -fsS http://localhost:3691 >/dev/null 2>&1; then
    echo "Frontend pronto"
    break
  fi
  sleep 2
done

echo "[6/7] Status final..."
$COMPOSE_CMD ps

echo "[7/7] Logs resumidos..."
$COMPOSE_CMD logs --no-color --tail=30 backend frontend db

echo ""
echo "Snapshot salvo em: $SNAPSHOT_DIR"
echo "Rollback rápido:"
echo "  $COMPOSE_CMD down"
echo "  restaurar arquivos de $SNAPSHOT_DIR"
echo "  $COMPOSE_CMD up -d --build"
