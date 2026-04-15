#!/usr/bin/env bash
set -e

echo "== Environment check for simp_bot_pan =="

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

echo "Prisma (local):"
if [ -x "./node_modules/.bin/prisma" ]; then
  ./node_modules/.bin/prisma --version
else
  echo "  ./node_modules/.bin/prisma not found (run npm install)"
fi

echo "ADB:" 
if command -v adb >/dev/null 2>&1; then
  adb version
else
  echo "  adb not found"
fi

echo "Android NDK (ANDROID_NDK_HOME):"
if [ -n "$ANDROID_NDK_HOME" ]; then
  echo "  ANDROID_NDK_HOME=$ANDROID_NDK_HOME"
else
  echo "  ANDROID_NDK_HOME not set"
fi

echo "Gradle wrapper (mobile-test/android/gradlew):"
if [ -f "mobile-test/android/gradlew" ]; then
  echo "  gradlew exists"
else
  echo "  gradlew missing: check mobile-test/android folder"
fi

echo "Git:" 
if command -v git >/dev/null 2>&1; then
  git --version
else
  echo "  git not found"
fi

echo "== Env check complete =="
#!/usr/bin/env bash
set -e

echo "Checking Java..."
java -version || echo "java not found"

echo "Checking node..."
node -v || echo "node not found"

echo "Checking npm..."
npm -v || echo "npm not found"

echo "Checking adb..."
adb version || echo "adb not found"

echo "Checking gradle wrapper..."
if [ -f "mobile-test/android/gradlew" ]; then
  echo "gradlew found"
else
  echo "gradlew missing in mobile-test/android"
fi

echo "Checking Prisma local binary..."
if [ -f "./node_modules/.bin/prisma" ]; then
  ./node_modules/.bin/prisma --version
else
  echo "local prisma not found (install deps)"
fi

echo "Checking Android NDK presence (common env vars)..."
if [ -n "$ANDROID_NDK_ROOT" ] || [ -n "$ANDROID_NDK_HOME" ]; then
  echo "NDK env var set"
else
  echo "NDK env var not set; verify NDK installed (expected 27.0.12077973)"
fi

echo "Finished checks (non-fatal)."