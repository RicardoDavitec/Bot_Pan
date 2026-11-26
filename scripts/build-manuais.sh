#!/usr/bin/env bash
# F1.S1.P7 — Markdown dos manuais -> HTML, PDF A4/A5 e index.json.
# Zero custo: pandoc + weasyprint, ambos locais. Sem servico pago.
# Saida: docs/07_doc_academica/manuais/_saida/ (gitignored).
#   scripts/build-manuais.sh           gera tudo
#   scripts/build-manuais.sh --check   falha se faltar CHANGELOG com a versao
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
exec python3 "$ROOT/scripts/build_manuais.py" --root "$ROOT" "$@"
