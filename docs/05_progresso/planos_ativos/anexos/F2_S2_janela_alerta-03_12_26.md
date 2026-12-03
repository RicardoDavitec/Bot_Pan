# Anexo F2.S2 — Janela Alerta

Plano: [refinamentos_apk_alerta_pessoas-03_12_26-12_15.md](../refinamentos_apk_alerta_pessoas-03_12_26-12_15.md).

| Antes | Depois |
|-------|--------|
| Alertas / De contatos que confiam em voce | Pedidos de ajuda p/ voce / De amigos sob sua guarda |
| Historico / Seus pedidos de socorro enviados | Seus pedidos de ajuda / Pedidos de socorro que voce enviou |

- O checkbox "Exibir apenas pedidos ativos" nasce desmarcado.
- Pedido ativo = `status` diferente de `CLOSED`.
- "Mostrar ultimos" nasce em `05`. Texto invalido ou menor que 1 volta a 5. Teto 99. Ordem: `capturedAt` decrescente.

Commit: `b77307c` (F2.S2.P1).
