#!/usr/bin/env bash
# Gera Android App Bundle (.aab) para publicação na Google Play Store.
# Usage:
#   ./scripts/build-mobile-aab.sh [mainline|paralelo|vitaguard]
#
# Saída:
#   releases/mobile/aab/bot_pan_<variant>_v<version>_vc<code>_<timestamp>.aab
set -euo pipefail

VARIANT="${1:-vitaguard}"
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

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
ANDROID="$MOBILE/android"
SIGNING="$MOBILE/signing"
AAB_SRC="$MOBILE/android/app/build/outputs/bundle/release/app-release.aab"
DEST_DIR="$ROOT/releases/mobile/aab"
KEYSTORE_PROPS="$SIGNING/keystore.properties"
KEYSTORE_FILE="$SIGNING/Chave_Vitaguard.keystore"
mkdir -p "$DEST_DIR"

echo "=== Build AAB (Play Store) ==="
echo "Variant   : $VARIANT"
echo "JAVA_HOME : $JAVA_HOME"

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
  echo ""
  echo "ERRO: $KEYSTORE_PROPS nao encontrado."
  echo ""
  echo "Para corrigir:"
  echo "  1. Coloque Chave_Vitaguard.keystore em apps/mobile/signing/"
  echo "  2. cp apps/mobile/signing/keystore.properties.example apps/mobile/signing/keystore.properties"
  echo "  3. Preencha storePassword e keyPassword (alias: vitaguard)"
  echo ""
  exit 1
fi

if [ ! -f "$KEYSTORE_FILE" ]; then
  if [ -f "$ROOT/Chave_vitaguard.keystore" ]; then
    mkdir -p "$SIGNING"
    cp "$ROOT/Chave_vitaguard.keystore" "$KEYSTORE_FILE"
    echo "Keystore copiada para $KEYSTORE_FILE"
  else
    echo "ERRO: $KEYSTORE_FILE nao encontrado." >&2
    exit 1
  fi
fi

restore_signing_to_android() {
  cp "$KEYSTORE_FILE" "$ANDROID/Chave_Vitaguard.keystore"
  cp "$KEYSTORE_PROPS" "$ANDROID/keystore.properties"
}

"$ROOT/scripts/verify-fcm-setup.sh"

echo "=== expo prebuild (android) ==="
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

cd android
./gradlew bundleRelease

if [ ! -f "$AAB_SRC" ]; then
  echo "AAB nao gerado em $AAB_SRC" >&2
  exit 1
fi

VERSION=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.version ?? '0.0.0')" 2>/dev/null || echo "0.0.0")
VC=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.android?.versionCode ?? 0)" 2>/dev/null || echo "0")
TIMESTAMP=$(date '+%d-%m-%y_%H-%M')

DEST="$DEST_DIR/bot_pan_${VARIANT}_v${VERSION}_vc${VC}_${TIMESTAMP}.aab"
cp "$AAB_SRC" "$DEST"
sha256sum "$DEST" > "${DEST}.sha256"

echo ""
echo "=== AAB pronto para Google Play Store ==="
echo "Arquivo : $DEST"
echo "SHA256  : ${DEST}.sha256"
echo "Tamanho : $(du -sh "$DEST" | cut -f1)"
echo ""
echo "Upload: Play Console > Teste > Teste interno > Criar nova versao"
echo "  https://play.google.com/console"
echo ""
echo "SHA1 upload key (Chave_Vitaguard / alias vitaguard):"
echo "  71:F3:7F:38:F9:53:91:22:DA:AF:6C:5F:98:96:8D:49:C5:AB:E4:99"
