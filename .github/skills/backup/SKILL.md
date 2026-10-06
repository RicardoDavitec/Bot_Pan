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
description: "Use para backup/copia de seguranca do repositorio (backup completo, gerar backup, salvar backup). Nao use para documentar, auditar docs ou encerrar sessao."
argument-hint: "Opcional: commit/push antes do backup."
---

# Backup Skill

Objetivo: gerar backup completo com versionamento opcional, usando formato de compactacao mais eficiente por sistema operacional.

## Fluxo padrao (baixo custo de tokens)

1. Confirmar repositorio git e detectar origin com git remoto
2. Se houver alteracoes, perguntar uma unica vez sobre git add/commit/push.
3. Executar script nativo do ambiente:
   - Linux/WSL/macOS: `./scripts/backup.sh`
   - Windows: `./scripts/backup.ps1`
4. Reportar apenas resultado final: arquivo gerado + checksum + destino.

## Politica de compactacao

- Linux/WSL/macOS: usar `tar.gz` por padrao (mais rapido). Opcional `tar.xz` para maior compressao (`BACKUP_FORMAT=tar.xz`).
- Windows: usar `zip` por padrao.

## Fallback e instalacao de compactadores

- Linux/WSL/macOS: se faltar `tar`, `xz` ou `zip`, sugerir comando de instalacao do gerenciador detectado (apt, dnf, yum, pacman, zypper, brew).
- Windows: se faltar `Compress-Archive`, tentar `7z`; se ambos ausentes, sugerir `winget install 7zip.7zip`.

## Paths de destino

- Windows: `E:/VS-Win-Backup`
- WSL: `/mnt/e/VS-WSL-Backup`
- Outros hosts: `E:/VS-<host>-Backup`
- Override suportado: `BACKUP_ROOT`

## Variaveis suportadas

- `BACKUP_ROOT`: altera raiz do backup.
- `BACKUP_EXCLUDE`: lista separada por virgula de paths para excluir.
- `BACKUP_FORMAT`: `auto`|`tar.gz`|`tar.xz`|`zip` (principalmente para Linux/WSL).

## Comandos de uso

```bash
./scripts/backup.sh
BACKUP_FORMAT=tar.xz ./scripts/backup.sh
BACKUP_ROOT=/mnt/e/CustomBackup BACKUP_EXCLUDE=node_modules,.next ./scripts/backup.sh
```

```powershell
.\scripts\backup.ps1
$env:BACKUP_ROOT='E:\CustomBackup'; .\scripts\backup.ps1
```

## Boas praticas para eficiencia

- Evitar varreduras desnecessarias: nao ler docs extensos durante o backup.
- Responder com resumo curto (sem logs longos) apos execucao.
- Excluir artefatos volumosos (`node_modules`, `build`, `coverage`) quando nao forem necessarios para restauracao.

## Referencias

- Dicas: [DICAS_USO.md](DICAS_USO.md)
