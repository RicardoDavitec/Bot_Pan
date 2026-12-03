# Gate F2 — Refinamentos do APK

Plano: `docs/05_progresso/planos_ativos/refinamentos_apk_alerta_pessoas-03_12_26-12_15.md`.

Data: 2026-12-03 12:23.

## Resultado

Pode encerrar a F2. A conferencia no aparelho fica na F3.

## Evidencia

| Item | Situacao | Prova |
|------|----------|--------|
| Plano com P da F2 em `[x]` | atendido | F2.S1.P1, F2.S1.P2, F2.S2.P1, F2.S3.P1 |
| Codigo e plano no mesmo commit | atendido | commits da F2 |
| Registro de manutencao | atendido | `python3 scripts/manutencao/validar_registro.py` e `conferir_colocacao.py apps/mobile` sem erro |
| `tsc` do aplicativo | parcial | erros novos zerados; restam `buscar-cuidador.tsx` e `evento-salas.tsx`, anteriores a este ciclo |
| Teste no aparelho | nao atendido nesta fase | roteiro no anexo; a F3 segura o aceite visual |

`tools/glpi/bin/glpi-progress-rollup` nao foi executado. O percentual da F2 sai das tres sessoes, todas a 100.

## Riscos

- O checkbox de pedidos ativos nasce desmarcado.
- Pedido ativo e o que nao esta `CLOSED`.
- Quem so e contato ve co-contatos na caixa de guardioes, com outro texto explicativo.
- Botoes e formularios do restante do APK continuam sem codigo proprio.
