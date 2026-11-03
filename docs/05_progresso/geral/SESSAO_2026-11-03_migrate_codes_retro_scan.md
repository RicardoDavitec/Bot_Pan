# Sessao 2026-11-03 — migrate codes v1→v2 + retro-scan arvore

## Sumario executivo

Migracao dos codes dos planos ativos de v1 (`S#` / `RF|CO|SL|PF`) para v2 (`F#.S#.P#`), com binario `glpi-migrate-codes` (docs). Em seguida, retro-scan pos-migracao: leitura de `planos_ativos`, arvore hierarquica no `.md`, truncamento a 111 caracteres, e espelho no template `toolkit-agentes-skills`. GLPI remoto **nao** aplicado.

## Commits da sessao

### Bot_Pan

| SHA | Mensagem |
|-----|----------|
| `d0aab98` | docs(glpi): migrar codes v1 para F/S/P nos planos ativos |
| `babf6a3` | feat(glpi): arvore F/S/P no retro-scan e leitura planos_ativos |

### toolkit-agentes-skills

| SHA | Mensagem |
|-----|----------|
| `7798480` | feat(glpi): adicionar binario glpi-migrate-codes v1 para v2 |
| `0c5944b` | feat(glpi): arvore F/S/P no retro-scan e leitura planos_ativos |

## Problemas

- Binario `glpi-migrate-codes` nao existia (so skill): implementado (`tools/glpi/lib/migrate_codes.py`).
- `retro-scan` lia so `PLANO*.md` e regex `S#` casava miolo de `F2.S1` → so F1–F5; corrigido.
- Colunas Modulo/Atomos/Min vazias com pack off (esperado); MD passou a arvore + tabela de modulo apos `--pack`.
- Colisao semantica vs paliativo 1003: `F4.S1` e faixas `F2.S31–35` mudam de significado apos offsets do migrate.

## Decisoes

- Escopo migrate: **docs** nos `planos_ativos` (+ anexos renomeados); alias `glpi-legacy: was=`.
- Offsets por linha: Auditoria F2.S1+ / manuais F1.S1; RF 31+; CO 40+; SL 50+; PF 60+; PWA F1.S2 + F2.S101+ + F4.S1; OEM 120+; demos F4.S10/20+.
- Apresentacao do retro-scan.md: arvore F→S→P (max 111 chars) + resumo modulo quando `--pack`.
- Sem `--apply` no GLPI; validacao comparativa com `1302` (fases) e `1003` paliativo (F/S/P).

## Proximas acoes

1. **F4.S1.P1** — homologacao PWA (Linha 9).
2. **F2.S3.P8** — vida do contato / Guia Xiaomi (Linha 1).
3. Revisar colisoes de code no mapa migrate se for espelhar no GLPI.
4. `glpi-tree-validate --from=…` antes de qualquer `retro-apply --apply`.
5. Opcional: prefixo do nome da linha nos titulos S (paridade estetico com paliativo 1003).

## Artefatos locais (gitignored)

- Mapa: `docs/06_glpi/retro-scans/migrate-codes-20261103-1309.json`
- Comparativo: `docs/06_glpi/retro-scans/2026-11-03_1321_botpan_COMPARATIVO.md`
- Scans: `2026-11-03_1418_botpan.md` (arvore), `2026-11-03_1405_botpan_pack.md`
- Backup migrate: `.glpi/.backups/migrate-20261103-130938`
