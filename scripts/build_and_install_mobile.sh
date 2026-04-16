#!/usr/bin/env bash
set -euo pipefail

# Orchestrator: build release APK in Bot_Pan/apps/mobile and install via ADB.
# Usage: ./build_and_install_mobile.sh [--variant mainline|paralelo] [--no-install]

VARIANT="mainline"
INSTALL=1
JAVA_HOME_DEFAULT="/usr/lib/jvm/java-17-openjdk-amd64"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE_DIR="$ROOT_DIR/apps/mobile"
APK_PATH="$MOBILE_DIR/android/app/build/outputs/apk/release/app-release.apk"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --variant)
      VARIANT="$2"; shift 2;;
    --no-install)
      INSTALL=0; shift;;
    *) echo "Unknown arg: $1"; exit 1;;
  esac
done

if [[ "$VARIANT" != "mainline" && "$VARIANT" != "paralelo" ]]; then
  echo "Invalid --variant value: $VARIANT (use mainline or paralelo)" >&2
  exit 1
fi

if [ ! -d "$MOBILE_DIR" ]; then
  echo "mobile app folder not found at $MOBILE_DIR" >&2
  exit 1
fi

export JAVA_HOME="${JAVA_HOME:-$JAVA_HOME_DEFAULT}"
export APP_VARIANT="$VARIANT"

echo "Using JAVA_HOME=$JAVA_HOME"
echo "Using APP_VARIANT=$APP_VARIANT"

echo "Building release APK in Bot_Pan/apps/mobile"
"$ROOT_DIR/scripts/build-mobile-apk.sh" "$VARIANT"

if [ ! -f "$APK_PATH" ]; then
  echo "APK not found at $APK_PATH" >&2
  exit 1
fi

echo "Built APK: $APK_PATH"

if [ "$INSTALL" -eq 1 ]; then
  echo "Installing APK on connected device(s)"
  adb devices
  adb install -r "$APK_PATH"
fi

echo "Build/install flow finished."