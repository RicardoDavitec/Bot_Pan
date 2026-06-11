#!/usr/bin/env bash
# Gera Android App Bundle (.aab) para publicação na Google Play Store.
# Usage:
#   ./scripts/build-mobile-aab.sh [mainline|paralelo|vitaguard]
#
# Saída:
#   releases/mobile/aab/bot_pan_<variant>_v<version>_vc<code>_<timestamp>.aab
set -euo pipefail

VARIANT="${1:-vitaguard}"
case "$VARIANT" in
  mainline | paralelo | vitaguard) ;;
  *)
    echo "Invalid variant: $VARIANT (use mainline, paralelo or vitaguard)" >&2
    exit 1
    ;;
esac

JAVA_HOME_DEFAULT="/usr/lib/jvm/java-17-openjdk-amd64"
export JAVA_HOME="${JAVA_HOME:-$JAVA_HOME_DEFAULT}"
export APP_VARIANT="$VARIANT"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
AAB_SRC="$MOBILE/android/app/build/outputs/bundle/release/app-release.aab"
DEST_DIR="$ROOT/releases/mobile/aab"
KEYSTORE_PROPS="$MOBILE/android/keystore.properties"
mkdir -p "$DEST_DIR"

echo "=== Build AAB (Play Store) ==="
echo "Variant   : $VARIANT"
echo "JAVA_HOME : $JAVA_HOME"

if [ ! -d "$MOBILE" ]; then
  echo "Mobile app not found at $MOBILE" >&2
  exit 1
fi

cd "$MOBILE"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

if [ ! -f "$KEYSTORE_PROPS" ]; then
  echo ""
  echo "ERRO: $KEYSTORE_PROPS nao encontrado."
  echo "O bundle seria assinado com debug.keystore e o Play Console rejeitaria."
  echo ""
  echo "Para corrigir:"
  echo "  1. Coloque vita-guard-release.keystore em apps/mobile/android/"
  echo "     (SHA1 esperado: F5:A8:B2:C3:48:E0:01:BA:1B:80:64:93:ED:A4:1E:F9:A8:0B:42:B8)"
  echo "  2. Copie: cp apps/mobile/android/keystore.properties.example apps/mobile/android/keystore.properties"
  echo "  3. Preencha storePassword e keyPassword em keystore.properties"
  echo ""
  exit 1
fi

echo "=== expo prebuild (android) ==="
npx expo prebuild --platform android --clean

echo "=== Aplicando configuracao de assinatura release ==="
GRADLE_APP="$MOBILE/android/app/build.gradle"
python3 - "$GRADLE_APP" << 'PYEOF'
import sys, re

path = sys.argv[1]
with open(path) as f:
    content = f.read()

release_block = '''
        release {
            def propsFile = rootProject.file('../keystore.properties')
            if (propsFile.exists()) {
                def props = new Properties()
                props.load(new FileInputStream(propsFile))
                storeFile file(props['storeFile'])
                storePassword props['storePassword']
                keyAlias props['keyAlias']
                keyPassword props['keyPassword']
            } else {
                storeFile file('debug.keystore')
                storePassword 'android'
                keyAlias 'androiddebugkey'
                keyPassword 'android'
            }
        }'''

# Adiciona bloco release apos o bloco debug em signingConfigs
content = re.sub(
    r'(signingConfigs \{(\s+debug \{[^}]*\})\s*\})',
    lambda m: m.group(0).replace(
        '\n    }',
        release_block + '\n    }',
        1
    ),
    content,
    count=1
)

# Troca signingConfig do buildType release para usar release em vez de debug
content = re.sub(
    r'(buildTypes \{.*?release \{.*?)signingConfig signingConfigs\.debug',
    r'\1signingConfig signingConfigs.release',
    content,
    count=1,
    flags=re.DOTALL
)

with open(path, 'w') as f:
    f.write(content)
print("build.gradle: assinatura release configurada via keystore.properties")
PYEOF

cd android
./gradlew bundleRelease

if [ ! -f "$AAB_SRC" ]; then
  echo "AAB nao gerado em $AAB_SRC" >&2
  exit 1
fi

VERSION=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.version ?? '0.0.0')" 2>/dev/null || echo "0.0.0")
VC=$(node -e "const c=require('$MOBILE/app.config.js'); console.log(c.expo?.android?.versionCode ?? 0)" 2>/dev/null || echo "0")
TIMESTAMP=$(date '+%d-%m-%y_%H-%M')

DEST="$DEST_DIR/bot_pan_${VARIANT}_v${VERSION}_vc${VC}_${TIMESTAMP}.aab"
cp "$AAB_SRC" "$DEST"

echo ""
echo "=== AAB pronto para Google Play Store ==="
echo "Arquivo : $DEST"
echo "Tamanho : $(du -sh "$DEST" | cut -f1)"
echo ""
echo "Proximo passo: upload manual no Play Console (Producao ou teste interno)"
echo "  https://play.google.com/console"
echo ""
echo "Ou via EAS (requer eas login):"
echo "  cd apps/mobile && npx eas-cli submit --platform android --path \"$DEST\""
