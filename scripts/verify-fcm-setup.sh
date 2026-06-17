#!/usr/bin/env bash
# Valida configuracao H1 (FCM) antes do build Android release.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
GS_JSON="$MOBILE/google-services.json"
VARIANT="${APP_VARIANT:-vitaguard}"

case "$VARIANT" in
  vitaguard) EXPECTED_PACKAGE="br.gov.sp.franca.vitaguard" ;;
  paralelo) EXPECTED_PACKAGE="com.botaodopanico.app.qa" ;;
  mainline) EXPECTED_PACKAGE="com.botaodopanico.app" ;;
  *)
    echo "Variante invalida: $VARIANT" >&2
    exit 1
    ;;
esac

if [ ! -f "$GS_JSON" ]; then
  echo "ERRO H1: google-services.json nao encontrado em $GS_JSON" >&2
  echo "Copie google-services.json.example ou baixe do Firebase Console." >&2
  echo "Guia: docs/03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md" >&2
  exit 1
fi

node -e "
const fs = require('fs');
const json = JSON.parse(fs.readFileSync('$GS_JSON', 'utf8'));
const pkg = json?.client?.[0]?.client_info?.android_client_info?.package_name;
const projectId = json?.project_info?.project_id;
if (!projectId || projectId.includes('SEU-PROJETO')) {
  console.error('ERRO H1: project_id invalido ou placeholder em google-services.json');
  process.exit(1);
}
if (pkg !== '$EXPECTED_PACKAGE') {
  console.error('ERRO H1: package_name no JSON (' + pkg + ') difere da variante $VARIANT ($EXPECTED_PACKAGE)');
  process.exit(1);
}
console.log('OK H1: google-services.json valido para', pkg, '(project:', projectId + ')');
"
