#!/usr/bin/env bash
# bootstrap-into.sh — aplica o toolkit-agentes-skills em um projeto vigente (vendoriza cópia local)
# Canonico: .cursor/skills + .cursor/agents; .github/skills vira symlink.
set -euo pipefail

KIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET=""
PROFILE="pmf-core"
PRESET="api-vscode-glpi"
KEY=""
TICKET=""
PROJECT=""
FORCE=0

usage() {
  cat <<EOF
Uso: $0 <dir-projeto> [opcoes]

Opcoes:
  --profile=glpi-only|pmf-core|full-skeleton   (default: pmf-core)
  --preset=api-vscode-glpi|generic             (default: api-vscode-glpi)
  --key=NOME                 chave em project.yaml
  --ticket=ID                ticket_id GLPI
  --project=ID               project_id GLPI
  --force                    sobrescreve tools/skills/docs do kit mesmo se existirem
  -h|--help

Exemplos:
  $0 /home/wsl/projetos/meu-app --profile=full-skeleton --key=meu-app
  $0 ../outro-repo --profile=glpi-only --preset=api-vscode-glpi --ticket=10554 --project=72
EOF
}

apply_preset() {
  local preset="$1" target="$2"
  local preset_dir="${KIT_ROOT}/.glpi/presets/${preset}"
  [[ -d "$preset_dir" ]] || { echo "preset invalido: $preset" >&2; exit 1; }
  mkdir -p "${target}/.glpi/presets" "${target}/.glpi/maps"
  rsync -a "${preset_dir}/" "${target}/.glpi/presets/${preset}/"
  if [[ -f "${preset_dir}/maps/states.json" ]]; then
    cp "${preset_dir}/maps/states.json" "${target}/.glpi/maps/states.json"
  fi
  if [[ ! -f "${target}/.glpi/instance.yaml" ]]; then
    if [[ -f "${preset_dir}/instance.yaml.example" ]]; then
      cp "${preset_dir}/instance.yaml.example" "${target}/.glpi/instance.yaml"
    else
      sed "s/^preset:.*/preset: ${preset}/" \
        "${KIT_ROOT}/.glpi/instance.yaml.example" >"${target}/.glpi/instance.yaml"
    fi
    echo "Criado .glpi/instance.yaml (preset=${preset})"
  else
    echo "Mantido .glpi/instance.yaml existente"
  fi
}

for arg in "$@"; do
  case "$arg" in
    --profile=*) PROFILE="${arg#*=}" ;;
    --preset=*) PRESET="${arg#*=}" ;;
    --key=*) KEY="${arg#*=}" ;;
    --ticket=*) TICKET="${arg#*=}" ;;
    --project=*) PROJECT="${arg#*=}" ;;
    --force) FORCE=1 ;;
    -h|--help) usage; exit 0 ;;
    -*)
      echo "flag desconhecida: $arg" >&2
      usage
      exit 1
      ;;
    *)
      if [[ -z "$TARGET" ]]; then
        TARGET="$arg"
      else
        echo "argumento extra: $arg" >&2
        exit 1
      fi
      ;;
  esac
done

[[ -n "$TARGET" ]] || { usage; exit 1; }
TARGET="$(cd "$TARGET" 2>/dev/null && pwd || true)"
[[ -n "$TARGET" && -d "$TARGET" ]] || { echo "diretorio alvo invalido" >&2; exit 1; }

KEY="${KEY:-$(basename "$TARGET")}"

copy_tree() {
  local src="$1" dest="$2"
  mkdir -p "$(dirname "$dest")"
  if [[ -e "$dest" && "$FORCE" -ne 1 ]]; then
    # merge: rsync sem apagar extras do destino
    rsync -a "$src/" "$dest/"
  else
    rsync -a "$src/" "$dest/"
  fi
}

echo "Kit:     $KIT_ROOT"
echo "Alvo:    $TARGET"
echo "Perfil:  $PROFILE"
echo "Preset:  $PRESET"
echo "Key:     $KEY"
echo

# Sempre: tools/glpi
mkdir -p "$TARGET/tools/glpi"
rsync -a --exclude '__pycache__/' --exclude '*.pyc' \
  "$KIT_ROOT/tools/glpi/" "$TARGET/tools/glpi/"
chmod +x "$TARGET/tools/glpi/glpi" "$TARGET/tools/glpi/bin/"* 2>/dev/null || true

# Presets + instance
apply_preset "$PRESET" "$TARGET"
mkdir -p "$TARGET/.glpi/presets"
rsync -a "$KIT_ROOT/.glpi/presets/" "$TARGET/.glpi/presets/" 2>/dev/null || true

# .glpi maps + templates (não sobrescreve project.yaml existente)
mkdir -p "$TARGET/.glpi/maps" "$TARGET/.glpi/templates"
rsync -a "$KIT_ROOT/.glpi/maps/" "$TARGET/.glpi/maps/"
rsync -a "$KIT_ROOT/.glpi/templates/" "$TARGET/.glpi/templates/"

if [[ ! -f "$TARGET/.glpi/project.yaml" ]]; then
  sed -e "s/meu-produto/${KEY}/g" \
      -e "s/ticket_id: 0/ticket_id: ${TICKET:-0}/g" \
      -e "s/project_id: 0/project_id: ${PROJECT:-0}/g" \
      "$KIT_ROOT/.glpi/project.yaml.example" >"$TARGET/.glpi/project.yaml"
  echo "Criado .glpi/project.yaml"
else
  echo "Mantido .glpi/project.yaml existente"
fi

if [[ ! -f "$TARGET/.glpi/workspace.yaml" ]]; then
  sed -e "s/meu-produto/${KEY}/g" \
      -e "s|/caminho/absoluto/do/clone|${TARGET}|g" \
      -e "s/ticket_id: 0/ticket_id: ${TICKET:-0}/g" \
      -e "s/project_id: 0/project_id: ${PROJECT:-0}/g" \
      "$KIT_ROOT/.glpi/workspace.yaml.example" >"$TARGET/.glpi/workspace.yaml"
  echo "Criado .glpi/workspace.yaml"
else
  echo "Mantido .glpi/workspace.yaml existente"
fi

# docs/06_glpi sempre nos perfis com glpi
mkdir -p "$TARGET/docs/06_glpi/retro-scans"
rsync -a --exclude 'retro-scans/*.json' --exclude 'retro-scans/*.md' \
  "$KIT_ROOT/docs/06_glpi/" "$TARGET/docs/06_glpi/"
[[ -f "$TARGET/docs/06_glpi/retro-scans/README.md" ]] || \
  cp "$KIT_ROOT/docs/06_glpi/retro-scans/README.md" "$TARGET/docs/06_glpi/retro-scans/"

install_skill() {
  local name="$1"
  copy_tree "$KIT_ROOT/.cursor/skills/$name" "$TARGET/.cursor/skills/$name"
}

install_agents() {
  mkdir -p "$TARGET/.cursor/agents"
  rsync -a "$KIT_ROOT/.cursor/agents/" "$TARGET/.cursor/agents/"
}

ensure_skills_link() {
  local link="$TARGET/.github/skills"
  mkdir -p "$TARGET/.github"
  if [[ -d "$link" && ! -L "$link" ]]; then
    echo "Aviso: .github/skills existe como diretorio; movendo itens ausentes para .cursor/skills"
    local item name
    for item in "$link"/*; do
      [[ -e "$item" ]] || continue
      name="$(basename "$item")"
      [[ -e "$TARGET/.cursor/skills/$name" ]] || cp -a "$item" "$TARGET/.cursor/skills/$name"
    done
    rm -rf "$link"
  fi
  [[ -L "$link" ]] || ln -s ../.cursor/skills "$link"
  echo ".github/skills -> ../.cursor/skills (symlink)"
}

case "$PROFILE" in
  glpi-only)
    for s in acompanhar-chamado glpi-followup glpi-task-upsert glpi-project-create glpi-retro-scan \
             glpi-tree-validate glpi-document-attach glpi-node-upsert glpi-phase-ensure \
             documente-o-plano atualizar-kit; do
      install_skill "$s"
    done
    install_agents
    ensure_skills_link
    ;;
  pmf-core|full-skeleton)
    mkdir -p "$TARGET/.cursor/skills"
    rsync -a --exclude 'config/' "$KIT_ROOT/.cursor/skills/" "$TARGET/.cursor/skills/"
    copy_tree "$KIT_ROOT/.cursor/skills/config" "$TARGET/.cursor/skills/config"
    install_agents
    ensure_skills_link
    mkdir -p "$TARGET/docs/05_progresso/geral" "$TARGET/docs/05_progresso/planos_ativos/anexos" \
             "$TARGET/docs/05_progresso/legados" "$TARGET/docs/05_progresso/pendencias" \
             "$TARGET/docs/05_progresso/historico"
    rsync -a --include='*/' --include='*.example' --include='README.md' --include='FLUXO_COMMIT_CHECKLIST.md' --exclude='*' \
      "$KIT_ROOT/docs/05_progresso/" "$TARGET/docs/05_progresso/"
    if [[ ! -f "$TARGET/docs/05_progresso/geral/PLANO_IMPLEMENTACAO.md" ]]; then
      cp "$KIT_ROOT/docs/05_progresso/geral/PLANO_IMPLEMENTACAO.md.example" \
         "$TARGET/docs/05_progresso/geral/PLANO_IMPLEMENTACAO.md.example"
    fi
    ;;
  *)
    echo "perfil invalido: $PROFILE" >&2
    exit 1
    ;;
esac

# Wrapper atualizar-kit em todos os perfis (delega ao clone fonte)
mkdir -p "$TARGET/scripts"
cat >"$TARGET/scripts/atualizar-kit" <<WRAP
#!/usr/bin/env bash
# Wrapper local — delega ao toolkit-agentes-skills.
set -euo pipefail
KIT="${KIT_ROOT}"
TARGET="\$(cd "\$(dirname "\${BASH_SOURCE[0]}")/.." && pwd)"
exec python3 "\$KIT/scripts/atualizar_kit.py" --kit="\$KIT" --target="\$TARGET" "\$@"
WRAP
chmod +x "$TARGET/scripts/atualizar-kit"
mkdir -p "$TARGET/.glpi"
if [[ ! -f "$TARGET/.glpi/kit.yaml" ]]; then
  printf '# Caminho do repositorio fonte toolkit-agentes-skills\npath: %s\n' "$KIT_ROOT" \
    >"$TARGET/.glpi/kit.yaml"
fi

if [[ "$PROFILE" == "full-skeleton" ]]; then
  for d in 00_visao_geral 01_requisitos 02_arquitetura 03_implementacao 04_operacao \
           07_doc_academica 08_imagens 09_dados_e_tabelas 10_setup 11_ia \
           12_padrao_documentacao; do
    mkdir -p "$TARGET/docs/$d"
    if [[ "$d" == "07_doc_academica" ]]; then
      rsync -a --exclude 'manuais/' "$KIT_ROOT/docs/$d/" "$TARGET/docs/$d/"
    else
      rsync -a "$KIT_ROOT/docs/$d/" "$TARGET/docs/$d/"
    fi
  done
  cp "$KIT_ROOT/docs/README.md" "$TARGET/docs/README.md"
  mkdir -p "$TARGET/.github/workflows"
  if [[ ! -f "$TARGET/.github/workflows/ci.yml" ]]; then
    cp "$KIT_ROOT/.github/workflows/ci.yml.example" "$TARGET/.github/workflows/ci.yml.example"
  fi
  if [[ ! -f "$TARGET/AGENTS.md" ]]; then
    sed "s/{{NOME_PRODUTO}}/${KEY}/g" "$KIT_ROOT/AGENTS.md.example" >"$TARGET/AGENTS.md.example"
  fi
fi

# Padrao de documentacao (skills doc-*, scripts/docs, 12_padrao): cp -n, nao sobrescreve
run_instalar_docs() {
  local instalador="${KIT_ROOT}/scripts/docs/instalar_docs.sh"
  if [[ ! -f "$instalador" ]]; then
    echo "aviso: instalador ausente: scripts/docs/instalar_docs.sh" >&2
    return 0
  fi
  if [[ "$KIT_ROOT" == "$TARGET" ]]; then
    echo "instalar_docs: alvo = kit fonte — nada a copiar"
    return 0
  fi
  echo "Instalando padrao de documentacao (cp -n)..."
  bash "$instalador" "$TARGET"
}

run_instalar_docs

cat <<EOF

Bootstrap concluido.

Proximos passos:
  1. Editar $TARGET/.glpi/project.yaml (ticket_id / project_id)
  2. cd $TARGET && ./tools/glpi/glpi auth
  3. ./tools/glpi/glpi states discover --apply
  4. ./tools/glpi/bin/glpi-seed-phases --template=corporate-phases
  5. ./tools/glpi/bin/glpi-retro-scan
  6. python3 scripts/docs/lint_docs.py

Ou use o assistente: $KIT_ROOT/scripts/install-glpi.sh --target=$TARGET

Docs GLPI: docs/06_glpi/
Padrao docs: docs/12_padrao_documentacao/
Plano:     docs/05_progresso/geral/
EOF
