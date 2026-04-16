#!/usr/bin/env bash
# Metro em modo LAN com hostname explícito (obrigatório no WSL para o Expo Go no telefone).
# 1) No Windows: ipconfig → IPv4 do adaptador Wi‑Fi ou Ethernet da MESMA rede do celular.
# 2) export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.x.x   (exemplo)
# 3) ./scripts/expo-start-wsl-lan.sh
set -euo pipefail
if [ -z "${REACT_NATIVE_PACKAGER_HOSTNAME:-}" ]; then
  echo "Defina o IPv4 do Windows acessível pelo celular na Wi‑Fi, por exemplo:" >&2
  echo "  export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.0.42" >&2
  echo "(Use o valor de 'ipconfig' no Windows, não 172.21.x.x do WSL.)" >&2
  exit 1
fi
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/apps/mobile"
exec npx expo start --lan
