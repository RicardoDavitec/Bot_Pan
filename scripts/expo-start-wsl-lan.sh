#!/usr/bin/env bash
# Start Expo in LAN mode from WSL using Windows host IPv4.
set -euo pipefail

if [ -z "${REACT_NATIVE_PACKAGER_HOSTNAME:-}" ]; then
  echo "Set REACT_NATIVE_PACKAGER_HOSTNAME to your Windows IPv4 first." >&2
  echo "Example: export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.0.42" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/apps/mobile"
exec npx expo start --lan
