#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APK_PATH="$ROOT_DIR/apps/mobile/android/app/build/outputs/apk/release/app-release.apk"

echo "Building release APK from apps/mobile"
"$ROOT_DIR/scripts/build-mobile-apk.sh" mainline

if [ ! -f "$APK_PATH" ]; then
  echo "ERROR: APK not found at $APK_PATH"
  exit 1
fi

echo "Built APK: $APK_PATH"

if [ -n "${ADB_SERVER_SOCKET:-}" ]; then
  echo "Using ADB_SERVER_SOCKET=$ADB_SERVER_SOCKET"
fi

echo "Installing APK to device (adb install -r)"
adb install -r "$APK_PATH"

echo "Install finished."
