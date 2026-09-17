---
name: backup
description: >-
  Backup COMPLETO do repositorio em foco (inclui .git, .env*, node_modules,
  builds). Destino so drive F:. Nunca E:, nunca disco do VM067. Use em backup,
  copia de seguranca, backup completo. Slim so se o usuario pedir.
argument-hint: "Opcional: commit/push antes do backup."
---

# Skill: backup

Backup **full** no disco — o tar/zip le o filesystem (**nao** respeita `.gitignore`).

## Politica de inclusao (padrao)

Arquiva tudo no diretorio do repo: `.git/`, `.env*`, `node_modules/`, `dist/`, android/APK, `.auth/`, keystores no repo, imagens, dumps.

`~/.secrets` fora do repo **nao** entra. `BACKUP_EXCLUDE` so se o usuario pedir exclusoes.

| Modo | Variavel | Quando |
|------|----------|--------|
| **full** | omitido / `BACKUP_MODE=full` | Padrao |
| **slim** | `BACKUP_MODE=slim` | So pedido explicito (omite node_modules, dist, coverage) |

## Destino (obrigatorio)

Disco **F:** (`/mnt/f` no WSL, `F:\` no Windows). **Nunca** `E:` (`/mnt/e`).

| Ambiente | Acao |
|----------|------|
| Hostname `VM067` | **Nao** rodar `backup.sh` / dump para disco local. Pedir `.\scripts\backup.ps1` no Windows → `F:\VS-WSL-Backup\<repo>\` |
| WSL com F: | `./scripts/backup.sh` → `/mnt/f/VS-WSL-Backup` |
| Windows | `.\scripts\backup.ps1` → `F:\VS-WSL-Backup` |
| F: ausente | **Abortar** (nao cair para E: nem `$HOME`) |

Override: `BACKUP_ROOT` (nao apontar para E: nem disco da intranet).

## Fluxo

1. Hostname `VM067` → recusar local; indicar `backup.ps1`. Parar.
2. Confirmar git root. Se working tree suja: uma pergunta commit/push (com `github` → skill `sincronize`).
3. Rodar o script do **deste** clone.
4. Relatar arquivo, tamanho, checksum, destino, modo.

## Compactacao

Linux/WSL: `tar.gz` (opcional `BACKUP_FORMAT=tar.xz`). Windows: `zip`.

## Referencias

Script: `./scripts/backup.sh` / `./scripts/backup.ps1`. Dicas se existir: `DICAS_USO.md` ao lado deste skill no repo.
