#!/usr/bin/env bash
set -e

# Usage: ./scripts/build_and_install.sh [apk-output-path]
# Default apk path
APK_PATH="mobile-test/android/app/build/outputs/apk/release/app-release.apk"

echo "Building Release APK..."
cd mobile-test/android
./gradlew :app:assembleRelease
cd -

if [ -n "$1" ]; then
  APK_PATH="$1"
fi

if [ ! -f "$APK_PATH" ]; then
  echo "APK not found at $APK_PATH"
  exit 1
fi

echo "Installing APK to connected device(s)..."
adb devices
adb install -r "$APK_PATH"

echo "Done. Monitor logs with: adb logcat | grep -E 'SimpleBotPan|ApiClient|Network'"