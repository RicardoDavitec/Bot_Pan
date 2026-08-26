#!/usr/bin/env bash
# Gera APK release assinado (Chave_Vitaguard) para instalacao via USB/adb.
# Usage:
#   ./scripts/build-mobile-apk.sh [mainline|paralelo|vitaguard]
set -euo pipefail

VARIANT="${1:-mainline}"
case "$VARIANT" in
  mainline | paralelo | vitaguard) ;;
  *)
    echo "Invalid variant: $VARIANT (use mainline, paralelo or vitaguard)" >&2
    exit 1
    ;;
esac

JAVA_HOME_DEFAULT="/usr/lib/jvm/java-17-openjdk-amd64"
export JAVA_HOME="${JAVA_HOME:-$JAVA_HOME_DEFAULT}"
export APP_VARIANT="$VARIANT"

# SDK Linux no WSL (evita cmake/.exe do SDK Windows em /mnt/c)
if [ -z "${ANDROID_HOME:-}" ] && [ -d "$HOME/Android/Sdk/build-tools" ]; then
  export ANDROID_HOME="$HOME/Android/Sdk"
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
ANDROID="$MOBILE/android"
SIGNING="$MOBILE/signing"
APK_SRC="$MOBILE/android/app/build/outputs/apk/release/app-release.apk"
DEST_DIR="$ROOT/releases/mobile/apk"
KEYSTORE_PROPS="$SIGNING/keystore.properties"
KEYSTORE_FILE="$SIGNING/Chave_Vitaguard.keystore"

if [ ! -d "$MOBILE" ]; then
  echo "Mobile app not found at $MOBILE" >&2
  exit 1
fi

cd "$MOBILE"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

if [ ! -f "$KEYSTORE_PROPS" ]; then
  echo "AVISO: $KEYSTORE_PROPS ausente — APK release usara assinatura debug." >&2
  echo "Para APK assinado (mesma chave do Play): configure apps/mobile/signing/" >&2
fi

restore_signing_to_android() {
  if [ -f "$KEYSTORE_FILE" ] && [ -f "$KEYSTORE_PROPS" ]; then
    cp "$KEYSTORE_FILE" "$ANDROID/Chave_Vitaguard.keystore"
    cp "$KEYSTORE_PROPS" "$ANDROID/keystore.properties"
  fi
}

"$ROOT/scripts/verify-fcm-setup.sh"

command -v npx >/dev/null 2>&1 || {
  echo "npx not found" >&2
  exit 1
}

npx expo prebuild --platform android --clean
restore_signing_to_android

if [ -z "${ANDROID_HOME:-}" ]; then
  if [ -d "$HOME/Android/Sdk" ]; then
    SDK_DIR="$HOME/Android/Sdk"
  else
    SDK_DIR=""
  fi
else
  SDK_DIR="$ANDROID_HOME"
fi
if [ -n "$SDK_DIR" ] && [ -d "$SDK_DIR" ]; then
  printf 'sdk.dir=%s\n' "$SDK_DIR" >"$ANDROID/local.properties"
  echo "==> local.properties → $SDK_DIR"
fi
if [ -f "$ANDROID/gradle.properties" ] && ! grep -q '^android.buildToolsVersion=' "$ANDROID/gradle.properties"; then
  echo 'android.buildToolsVersion=35.0.0' >>"$ANDROID/gradle.properties"
fi

cd android
./gradlew assembleRelease

echo "APK generated at: $APK_SRC"

mkdir -p "$DEST_DIR"

VERSION=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.version ?? '0.0.0')" 2>/dev/null || echo "0.0.0")
VC=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.android?.versionCode ?? 0)" 2>/dev/null || echo "0")
TIMESTAMP=$(date '+%d-%m-%y_%H-%M')
DEST="$DEST_DIR/bot_pan_${VARIANT}_v${VERSION}_vc${VC}_${TIMESTAMP}.apk"
cp -f "$APK_SRC" "$DEST"
sha256sum "$DEST" > "${DEST}.sha256"
echo "Copia versionada em: $DEST"
echo "SHA256 em: ${DEST}.sha256"

WIN_PATH="$(wslpath -w "$APK_SRC" 2>/dev/null || true)"
if [ -z "$WIN_PATH" ]; then
  WIN_PATH="\\\\wsl.localhost\\Ubuntu\\home\\wsl\\projetos\\Bot_Pan\\apps\\mobile\\android\\app\\build\\outputs\\apk\\release\\app-release.apk"
fi

echo ""
echo "=== Instalacao (PowerShell Windows) ==="
echo "adb devices"
echo "adb install -r \"$WIN_PATH\""
echo ""
echo "Variante: $VARIANT (ver android.package em apps/mobile/app.config.js)"
echo "Nao instalar via adb no WSL."
