#!/usr/bin/env bash
# APK minimo para testar som, vibracao e tela de alarme isoladamente.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT/apps/alarm-test"

if [ ! -d "$APP_DIR" ]; then
  echo "Diretorio nao encontrado: $APP_DIR" >&2
  exit 1
fi

cd "$APP_DIR"

if [ ! -d node_modules ]; then
  echo "Instalando dependencias de apps/alarm-test..."
  npm install
fi

npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease

APK_PATH="$APP_DIR/android/app/build/outputs/apk/release/app-release.apk"
DEST_DIR="$ROOT/releases/mobile/apk"
mkdir -p "$DEST_DIR"
TIMESTAMP="$(TZ=America/Sao_Paulo date '+%Y-%m-%d_%H-%M')"
DEST_FILE="$DEST_DIR/alarm-test_${TIMESTAMP}.apk"
cp -f "$APK_PATH" "$DEST_FILE"

echo "APK gerado em: $APK_PATH"
echo "Copia versionada: $DEST_FILE"
echo "Pacote Android: br.gov.sp.franca.alarmtest"
