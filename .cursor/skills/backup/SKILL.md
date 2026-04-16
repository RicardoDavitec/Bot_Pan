---
name: backup
description: >-
  Gera backup compactado do repositorio com scripts nativos e reporta checksum
  e destino. Usar quando o usuario pedir backup, copia de seguranca, salvar
  projeto, exportar repo antes de mudanca grande, ou arquivar estado atual.
---

# Backup

## Objetivo

Gerar backup completo com versionamento opcional, usando o formato de compactacao mais eficiente por sistema operacional.

## Fluxo padrao

1. Confirmar repositorio git e detectar `origin` com `github.com` quando relevante.
2. Se houver alteracoes nao commitadas, perguntar uma unica vez sobre `git add` / `commit` / `push` (opcional).
3. Executar o script do ambiente:
   - Linux / WSL / macOS: `./scripts/backup.sh`
   - Windows: `./scripts/backup.ps1`
4. Reportar apenas resultado final: arquivo gerado, checksum e destino.

## Politica de compactacao

- Linux / WSL / macOS: `tar.gz` por padrao. Opcional `tar.xz` (`BACKUP_FORMAT=tar.xz`).
- Windows: `zip` por padrao.

## Fallback de ferramentas

- Linux / WSL / macOS: se faltar `tar`, `xz` ou `zip`, sugerir instalacao via gerenciador (`apt`, `dnf`, `yum`, `pacman`, `zypper`, `brew`).
- Windows: `Compress-Archive`; fallback `7z` ou `winget install 7zip.7zip`.

## Paths de destino (padrao do script)

- Windows: `E:/VS-Win-Backup`
- WSL: `/mnt/e/VS-WSL-Backup`
- Override: variavel `BACKUP_ROOT`

## Variaveis

- `BACKUP_ROOT`: raiz do backup.
- `BACKUP_EXCLUDE`: paths separados por virgula.
- `BACKUP_FORMAT`: `auto`, `tar.gz`, `tar.xz`, `zip`.

## Boas praticas

- Nao ler documentacao extensa durante o backup.
- Resumo curto apos execucao (sem logs longos).
- Excluir artefatos volumosos (`node_modules`, `build`, `coverage`) quando o script permitir.

## Referencia cruzada

Para registro em git apos backup, usar o skill [commit](../commit/SKILL.md).
