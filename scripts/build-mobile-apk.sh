#!/usr/bin/env bash
# Release APK com Expo (React Native + TypeScript), sem Flutter.
# Variantes: mainline | paralelo (pacotes Android distintos, mesmo Nest remoto possível).
#
# Uso:
#   ./scripts/build-mobile-apk.sh mainline
#   API_BASE_URL=http://172.21.31.167:3690 APP_CHANNEL=vertente_cursor ./scripts/build-mobile-apk.sh paralelo
#
# Requisitos: Node 20+, JDK 17+, Android SDK (ANDROID_HOME), Expo CLI via npx.
set -euo pipefail

VARIANT="${1:-mainline}"
case "$VARIANT" in
  mainline | paralelo) ;;
  *)
    echo "Variante inválida: $VARIANT (use mainline ou paralelo)" >&2
    exit 1
    ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
cd "$MOBILE"

# Carrega apps/mobile/.env se existir (EXPO_PUBLIC_* vira base para o embed no prebuild).
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

export APP_VARIANT="$VARIANT"
export API_BASE_URL="${API_BASE_URL:-${EXPO_PUBLIC_API_BASE_URL:-http://127.0.0.1:3001}}"
export APP_CHANNEL="${APP_CHANNEL:-${EXPO_PUBLIC_APP_CHANNEL:-$VARIANT}}"

command -v npx >/dev/null 2>&1 || {
  echo "npx não encontrado." >&2
  exit 1
}

npx expo prebuild --platform android --clean

cd android
./gradlew assembleRelease

echo "APK gerado em: $MOBILE/android/app/build/outputs/apk/release/ (app-release.apk ou equivalente)"
