#!/usr/bin/env bash
set -euo pipefail

# Backup script for WSL / Linux / macOS
# - Detects git repo and github remote
# - Optionally stages, commits and pushes changes
# - Writes archive to F: (/mnt/f); never E: on this station
# - Linux/WSL: prefers tar.gz (or tar.xz via BACKUP_FORMAT)

print_install_hint() {
  local tool="$1"
  echo "Required compression tool not found: $tool" >&2
  if command -v apt-get >/dev/null 2>&1; then
    echo "Install suggestion: sudo apt-get update && sudo apt-get install -y $tool" >&2
  elif command -v dnf >/dev/null 2>&1; then
    echo "Install suggestion: sudo dnf install -y $tool" >&2
  elif command -v yum >/dev/null 2>&1; then
    echo "Install suggestion: sudo yum install -y $tool" >&2
  elif command -v pacman >/dev/null 2>&1; then
    echo "Install suggestion: sudo pacman -S --noconfirm $tool" >&2
  elif command -v zypper >/dev/null 2>&1; then
    echo "Install suggestion: sudo zypper install -y $tool" >&2
  elif command -v brew >/dev/null 2>&1; then
    echo "Install suggestion: brew install $tool" >&2
  else
    echo "Install suggestion: install '$tool' with your package manager." >&2
  fi
}

REPO_ROOT=""
if ! REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null); then
  echo "Not inside a git repository. Run from within a repo." >&2
  exit 1
fi

REPO_NAME=$(basename "$REPO_ROOT")

cd "$REPO_ROOT"

# 1) Check GitHub remote
remote_url=$(git remote get-url origin 2>/dev/null || true)
if [[ -n "$remote_url" && "$remote_url" == *"github.com"* ]]; then
  github_linked=true
else
  github_linked=false
fi

if [ "$github_linked" = true ]; then
  status=$(git status --porcelain)
  if [ -n "$status" ]; then
    echo "Uncommitted changes detected:"
    git status --short
    read -p "Stage all changes and commit before backup? [Y/n]: " yn
    yn=${yn:-Y}
    if [[ "$yn" =~ ^[Yy] ]]; then
      # Use interactive commit helper script which prompts for message and push
      if [ -x "$REPO_ROOT/scripts/git_commit_push.sh" ]; then
        echo "Launching interactive commit helper ($REPO_ROOT/scripts/git_commit_push.sh)"
        "$REPO_ROOT/scripts/git_commit_push.sh" . || echo "Commit/push skipped or failed"
      else
        echo "Interactive helper not found; falling back to non-interactive commit"
        git add .
        recent_msg=$(git log -1 --pretty=%B 2>/dev/null || true)
        suggested_msg="backup: snapshot before backup"
        if [ -n "$recent_msg" ]; then
          suggested_msg="backup: ${recent_msg%%$'\n'*}"
        fi
        commit_msg="$suggested_msg"
        git commit -m "$commit_msg" || echo "Nothing to commit or commit failed"
        current_branch=$(git rev-parse --abbrev-ref HEAD)
        git push origin "$current_branch" || echo "Push failed or network unavailable"
      fi
    else
      echo "Skipping commit. Proceeding to backup working tree as-is."
    fi
  else
    echo "Git working tree clean. Continuing.";
  fi
else
  echo "No GitHub remote detected (origin doesn't point to github.com). Skipping auto-commit/push.";
fi

# 2) Detect environment and set backup root (esta maquina: so F:, nunca E:)
detect_backup_root() {
  if [ -n "${BACKUP_ROOT:-}" ]; then
    echo "$BACKUP_ROOT"
    return 0
  fi
  if grep -qi microsoft /proc/version 2>/dev/null || [ -n "${WSL_DISTRO_NAME:-}" ]; then
    if [ -d /mnt/f ]; then
      echo "/mnt/f/VS-WSL-Backup"
      return 0
    fi
    echo "BACKUP_ROOT WSL exige F: montado em /mnt/f (nao usar /mnt/e). Monte o drive F: ou defina BACKUP_ROOT." >&2
    return 1
  fi
  if [[ "$OSTYPE" == msys* || "$OSTYPE" == cygwin* ]]; then
    if [ -d /f ] || [ -d F:/ ]; then
      echo "F:/VS-WSL-Backup"
      return 0
    fi
    echo "BACKUP_ROOT Windows exige F: (nao usar E:)." >&2
    return 1
  fi
  HOSTNAME_SAFE=$(hostname | tr '[:upper:]' '[:lower:]' | tr -cd '[:alnum:]_-')
  if [ -d /mnt/f ]; then
    echo "/mnt/f/VS-${HOSTNAME_SAFE}-Backup"
  else
    echo "$HOME/VS-${HOSTNAME_SAFE}-Backup"
  fi
}

if grep -qi microsoft /proc/version 2>/dev/null || [ -n "${WSL_DISTRO_NAME:-}" ]; then
  ENV_TYPE="wsl"
elif [[ "$OSTYPE" == msys* || "$OSTYPE" == cygwin* ]]; then
  ENV_TYPE="windows"
else
  ENV_TYPE="host"
fi

BACKUP_ROOT="$(detect_backup_root)" || exit 1

echo "Environment: $ENV_TYPE"
echo "Backup root: $BACKUP_ROOT"

# 3) Ensure project subfolder
DEST_DIR="$BACKUP_ROOT/$REPO_NAME"
mkdir -p "$DEST_DIR"

# 4) Compute filename based on commit message or recent commit
if git rev-parse --verify HEAD >/dev/null 2>&1; then
  recent_commit_msg=$(git log -1 --pretty=%B | head -n1 || true)
else
  recent_commit_msg="backup"
fi

# If we created a commit_msg earlier via commit, prefer it
if [ -n "${commit_msg:-}" ]; then label="$commit_msg"; else label="$recent_commit_msg"; fi
label_sanitized=$(echo "$label" | tr ' ' '_' | tr -cd '[:alnum:]_-')

date_str=$(date +%d_%m_%y)
# check if backup with this date exists (any file matching pattern)
shopt -s nullglob || true
existing=(
  "$DEST_DIR/${label_sanitized}_${date_str}"*.zip
  "$DEST_DIR/${label_sanitized}_${date_str}"*.tar.gz
  "$DEST_DIR/${label_sanitized}_${date_str}"*.tar.xz
)
if [ ${#existing[@]} -gt 0 ]; then
  time_str=$(date +%Hh%M)
  filename="${label_sanitized}_${date_str}_${time_str}"
else
  filename="${label_sanitized}_${date_str}"
fi

fullpath="$DEST_DIR/$filename"
echo "Creating archive base path: $fullpath"

# handle excludes
EXCLUDE_ARGS=()
if [ -n "${BACKUP_EXCLUDE:-}" ]; then
  IFS=',' read -ra excl <<< "$BACKUP_EXCLUDE"
  for e in "${excl[@]}"; do
    e_trim=$(echo "$e" | xargs)
    EXCLUDE_ARGS+=("-x" "$e_trim")
  done
fi

PARENT_DIR=$(dirname "$REPO_ROOT")
BASE_NAME=$(basename "$REPO_ROOT")
cd "$PARENT_DIR"

for ((i=0;i<${#EXCLUDE_ARGS[@]};i++)); do
  if [ "${EXCLUDE_ARGS[i]}" = "-x" ]; then
    EXCLUDE_ARGS[i+1]="$BASE_NAME/${EXCLUDE_ARGS[i+1]}"
    i=$((i+1))
  fi
done

# Convert to --exclude= format for tar (tar uses --exclude=, zip uses -x)
TAR_EXCLUDE_ARGS=()
for ((i=0;i<${#EXCLUDE_ARGS[@]};i++)); do
  if [ "${EXCLUDE_ARGS[i]}" = "-x" ]; then
    TAR_EXCLUDE_ARGS+=("--exclude=${EXCLUDE_ARGS[i+1]}")
    i=$((i+1))
  fi
done

ARCHIVE_FORMAT="${BACKUP_FORMAT:-auto}"
if [ "$ARCHIVE_FORMAT" = "auto" ]; then
  if [ "$ENV_TYPE" = "windows" ]; then
    ARCHIVE_FORMAT="zip"
  else
    ARCHIVE_FORMAT="tar.gz"
  fi
fi

case "$ARCHIVE_FORMAT" in
  tar.gz)
    fullpath="$fullpath.tar.gz"
    echo "Using format: tar.gz"
    if command -v tar >/dev/null 2>&1; then
      if command -v pigz >/dev/null 2>&1; then
        tar --use-compress-program=pigz -cf "$fullpath" "${TAR_EXCLUDE_ARGS[@]}" "$BASE_NAME"
      else
        tar -czf "$fullpath" "${TAR_EXCLUDE_ARGS[@]}" "$BASE_NAME"
      fi
    else
      print_install_hint tar
      exit 1
    fi
    ;;
  tar.xz)
    fullpath="$fullpath.tar.xz"
    echo "Using format: tar.xz"
    if command -v tar >/dev/null 2>&1; then
      if command -v xz >/dev/null 2>&1; then
        tar -cJf "$fullpath" "${TAR_EXCLUDE_ARGS[@]}" "$BASE_NAME"
      else
        print_install_hint xz-utils
        exit 1
      fi
    else
      print_install_hint tar
      exit 1
    fi
    ;;
  zip)
    fullpath="$fullpath.zip"
    echo "Using format: zip"
    if command -v zip >/dev/null 2>&1; then
      zip_excludes=()
      for ((i=0;i<${#EXCLUDE_ARGS[@]};i++)); do
        if [ "${EXCLUDE_ARGS[i]}" = "-x" ]; then
          zip_excludes+=("${EXCLUDE_ARGS[i+1]}")
          i=$((i+1))
        fi
      done
      zip -r "$fullpath" "$BASE_NAME" "${zip_excludes[@]}"
    else
      print_install_hint zip
      exit 1
    fi
    ;;
  *)
    echo "Invalid BACKUP_FORMAT='$ARCHIVE_FORMAT'. Use: auto, tar.gz, tar.xz, zip" >&2
    exit 1
    ;;
esac

sha256sum "$fullpath" > "$fullpath.sha256" || true
echo "Backup completed: $fullpath"
echo "Checksum: $fullpath.sha256"

exit 0
