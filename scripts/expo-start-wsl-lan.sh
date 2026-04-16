#!/usr/bin/env bash
# Metro em modo LAN com hostname explícito (obrigatório no WSL para o Expo Go no celular).
# Desenvolvimento por cabo USB sem Expo Go: depois de `ADB_SERVER_SOCKET` + `adb reverse tcp:8081 tcp:8081`,
# use `npx expo run:android` em apps/mobile (ou `npm run dev:mobile:android:usb` na raiz); ver guia
# docs/03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md — este script não substitui o reverse.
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
