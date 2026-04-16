#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APK_PATH="$ROOT_DIR/apps/mobile/android/app/build/outputs/apk/release/app-release.apk"

# Usage: ./scripts/build_and_install.sh [apk-output-path]

echo "Building release APK from apps/mobile"
"$ROOT_DIR/scripts/build-mobile-apk.sh" mainline

if [ $# -gt 0 ]; then
  APK_PATH="$1"
fi

if [ ! -f "$APK_PATH" ]; then
  echo "APK not found at $APK_PATH"
  exit 1
fi

echo "Installing APK to connected device(s)..."
adb devices
adb install -r "$APK_PATH"

echo "Done."