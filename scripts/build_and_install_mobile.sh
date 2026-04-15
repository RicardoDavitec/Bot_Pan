#!/usr/bin/env bash
set -euo pipefail

# Orchestrator: build + install mobile app from simp_bot_pan project and run smoke tests
# Usage: ./build_and_install_mobile.sh [--api-base <url>] [--no-install] [--no-smoke]

API_BASE="https://panico.franca.sp.gov.br"
INSTALL=1
SMOKE=1

while [[ $# -gt 0 ]]; do
  case "$1" in
    --api-base)
      API_BASE="$2"; shift 2;;
    --no-install)
      INSTALL=0; shift;;
    --no-smoke)
      SMOKE=0; shift;;
    *) echo "Unknown arg: $1"; exit 1;;
  esac
done

SIMP_ROOT="/home/wsl/projetos/simp_bot_pan"
if [ ! -d "$SIMP_ROOT" ]; then
  echo "simp_bot_pan project not found at $SIMP_ROOT" >&2
  exit 1
fi

echo "Using API_BASE=$API_BASE"

# Run environment checks in simp project if present
if [ -x "$SIMP_ROOT/scripts/check_env.sh" ]; then
  echo "Running environment checks in simp_bot_pan"
  "$SIMP_ROOT/scripts/check_env.sh"
fi

# Install deps (optional)
if [ -f "$SIMP_ROOT/package.json" ]; then
  echo "Installing npm dependencies in simp_bot_pan (this may take a while)"
  (cd "$SIMP_ROOT" && npm ci)
fi

# Set API_BASE env for smoke test and optional build-time use
export API_BASE

# Build and install using the simp project's script
if [ -x "$SIMP_ROOT/scripts/build_and_install.sh" ]; then
  if [ "$INSTALL" -eq 1 ]; then
    echo "Building and installing app via simp_bot_pan/scripts/build_and_install.sh"
    (cd "$SIMP_ROOT" && ./scripts/build_and_install.sh)
  else
    echo "Building only (no install) via gradle"
    (cd "$SIMP_ROOT/mobile-test/android" && ./gradlew :app:assembleRelease)
    echo "APK built at mobile-test/android/app/build/outputs/apk/release/app-release.apk"
  fi
else
  echo "simp_bot_pan build script not found. Expected: $SIMP_ROOT/scripts/build_and_install.sh" >&2
  exit 1
fi

# Run smoke tests if requested
if [ "$SMOKE" -eq 1 ]; then
  if [ -x "$SIMP_ROOT/scripts/smoke_test.sh" ]; then
    echo "Running smoke tests against $API_BASE"
    API_BASE="$API_BASE" "$SIMP_ROOT/scripts/smoke_test.sh"
  else
    echo "No smoke_test.sh found in simp_bot_pan/scripts"
  fi
fi

echo "Build & install orchestrator finished."