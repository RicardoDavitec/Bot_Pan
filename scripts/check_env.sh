#!/usr/bin/env bash
set -euo pipefail

echo "== Environment check for Bot_Pan =="

echo "Java:"
if command -v java >/dev/null 2>&1; then
  java -version 2>&1 | head -n 1
else
  echo "  java not found"
fi

echo "Node:"
if command -v node >/dev/null 2>&1; then
  node -v
else
  echo "  node not found"
fi

echo "npm:"
if command -v npm >/dev/null 2>&1; then
  npm -v
else
  echo "  npm not found"
fi

echo "ADB:"
if command -v adb >/dev/null 2>&1; then
  adb version
else
  echo "  adb not found"
fi

echo "Expo mobile package:"
if [ -f "apps/mobile/package.json" ]; then
  echo "  apps/mobile/package.json found"
else
  echo "  apps/mobile/package.json missing"
fi

echo "Android gradle wrapper (apps/mobile/android/gradlew):"
if [ -f "apps/mobile/android/gradlew" ]; then
  echo "  gradlew exists"
else
  echo "  gradlew missing (run: npm run build:mobile:apk:mainline)"
fi

echo "ANDROID_HOME:"
if [ -n "${ANDROID_HOME:-}" ]; then
  echo "  ANDROID_HOME=$ANDROID_HOME"
else
  echo "  ANDROID_HOME not set"
fi

echo "JAVA_HOME:"
if [ -n "${JAVA_HOME:-}" ]; then
  echo "  JAVA_HOME=$JAVA_HOME"
else
  echo "  JAVA_HOME not set"
fi

echo "== Env check complete =="
