#!/usr/bin/env bash
set -euo pipefail
REPO_ROOT="$(pwd)"
CHECKLIST_DIA="docs/CHECKLIST_DIA_A_DIA.md"
CHECKLIST="docs/CHECKLIST.md"
DOCS_DIR="docs"

echo "=== ONCOTO_ONCOVO REPORT ==="

echo -e "\n-- Últimas tarefas (checadas) do Checklist dia-a-dia --"
if [ -f "$CHECKLIST_DIA" ]; then
  grep -n '^- \[x\]' "$CHECKLIST_DIA" | tail -n 5 | awk -F: '{print "- " $2}' | tail -n 2 || true
else
  echo "Arquivo $CHECKLIST_DIA não encontrado."
fi

echo -e "\n-- Entradas recentes com 'Próxim' em docs/ --"
if [ -d "$DOCS_DIR" ]; then
  # lista matches com contexto usando awk de forma segura
  matches=$(grep -RIn "Próxim" "$DOCS_DIR" || true)
  if [ -n "$matches" ]; then
    echo "$matches"
    while IFS= read -r line; do
      file="$(echo "$line" | cut -d: -f1)"
      ln="$(echo "$line" | cut -d: -f2)"
      echo -e "\nFrom: $file (line $ln)"
      start=$ln
      end=$((ln+12))
      awk -v s="$start" -v e="$end" 'NR>=s && NR<=e {print NR ":" $0}' "$file" | sed -n '1,12p'
    done <<< "$matches"
  else
    echo "Nenhuma entrada encontrada com 'Próxim' em $DOCS_DIR."
  fi
else
  echo "Pasta $DOCS_DIR não encontrada."
fi

echo -e "\n-- Checklists e resumo executivo (evidências) --"
[ -f "$CHECKLIST" ] && echo "Encontrado: $CHECKLIST" || echo "$CHECKLIST ausente"
[ -f "docs/RESUMO_EXECUTIVO.md" ] && echo "Encontrado: docs/RESUMO_EXECUTIVO.md" || true

echo -e "\n-- Últimos commits (git) --"
if git rev-parse --git-dir > /dev/null 2>&1; then
  git fetch --all --prune --quiet || true
  default_ref=$(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null || true)
  if [ -n "$default_ref" ]; then
    branch="${default_ref##refs/remotes/origin/}"
  else
    branch=""
    for b in main master develop; do
      if git show-ref --verify --quiet "refs/remotes/origin/$b"; then
        branch="$b"
        break
      fi
    done
  fi
  branch="${branch:-main}"
  echo "Usando branch remoto: origin/$branch"
  git --no-pager log "origin/$branch" -n 5 --pretty=format:"%h %ad %s" --date=short || git --no-pager log -n 5 --pretty=format:"%h %ad %s" --date=short
else
  echo "Não é um repositório git ou git não disponível neste diretório."
fi

echo -e "\n-- Interpretação sugerida pelo agente --"
echo "1) Verificar se o checklist de produção está atualizado e se há itens bloqueados por Infra."
echo "2) Priorizar tarefas que não dependem de Infra (seguir Plano Paralelo)."
echo "3) (SUGESTÃO) Executar validação rápida: rodar testes unitários críticos e gerar evidências de build para anexar ao checklist."

echo -e "\nRelatório gerado em: $(date -u +'%Y-%m-%d %H:%M:%SZ')"
