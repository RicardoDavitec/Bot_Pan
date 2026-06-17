#!/usr/bin/env bash
# Release APK build for Expo mobile app in Bot_Pan/apps/mobile.
# Usage:
#   ./scripts/build-mobile-apk.sh mainline
#   APP_VARIANT=paralelo ./scripts/build-mobile-apk.sh paralelo
set -euo pipefail

VARIANT="${1:-mainline}"
case "$VARIANT" in
  mainline | paralelo | vitaguard) ;;
  *)
    echo "Invalid variant: $VARIANT (use mainline, paralelo or vitaguard)" >&2
    exit 1
    ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"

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

export APP_VARIANT="$VARIANT"

"$ROOT/scripts/verify-fcm-setup.sh"

command -v npx >/dev/null 2>&1 || {
  echo "npx not found" >&2
  exit 1
}

npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease

echo "APK generated at: $MOBILE/android/app/build/outputs/apk/release/app-release.apk"

APK_SRC="$MOBILE/android/app/build/outputs/apk/release/app-release.apk"
DEST_DIR="$ROOT/releases/mobile/apk"
mkdir -p "$DEST_DIR"

VERSION=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.version ?? '0.0.0')" 2>/dev/null || echo "0.0.0")
VC=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.android?.versionCode ?? 0)" 2>/dev/null || echo "0")
TIMESTAMP=$(date '+%d-%m-%y_%H-%M')
DEST="$DEST_DIR/bot_pan_${VARIANT}_v${VERSION}_vc${VC}_${TIMESTAMP}.apk"
cp -f "$APK_SRC" "$DEST"
echo "Copia versionada em: $DEST"
