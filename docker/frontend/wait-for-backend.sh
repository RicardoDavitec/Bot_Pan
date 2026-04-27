#!/bin/sh

# Wait for backend health endpoint before starting nginx
# Usage: container will call http://backend:3690/health

BACKEND_URL="http://backend:3690/health"
MAX_RETRIES=60
SLEEP_SECONDS=2

i=0
while [ $i -lt $MAX_RETRIES ]; do
  if curl -fsS "$BACKEND_URL" > /dev/null 2>&1; then
    echo "[wait-for-backend] backend healthy"
    break
  fi
  i=$((i+1))
  echo "[wait-for-backend] waiting for backend... attempt $i/$MAX_RETRIES"
  sleep $SLEEP_SECONDS
done

if [ $i -ge $MAX_RETRIES ]; then
  echo "[wait-for-backend] timeout waiting for backend; continuing to start nginx"
fi

# exec nginx in foreground
exec nginx -g 'daemon off;'
