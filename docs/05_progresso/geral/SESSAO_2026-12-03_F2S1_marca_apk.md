# Sessao 2026-12-03 — F2.S1 Marca de manutencao

Fechamento da sessao **F2.S1** da linha 13. O registro saiu em 2026-12-03 13:18. No ciclo original a sessao terminou no commit `723ee83` (12:23) sem este arquivo.

## Sumario executivo

O kit de manutencao entrou no repositorio e os paineis da barra do APK passaram a ter `data-maint-id` literal. A sessao F2.S1 fica fechada.

## Commits da sessao

- `d4c9c75` F2.S1.P1 kit de manutencao
- `723ee83` F2.S1.P2 paineis do APK

## Problemas

- Nenhum bloqueio nesta sessao. O `span` do modelo nao existe no runtime do APK; o Babel reescreve para `Text`.

## Decisoes

- A etiqueta de painel continua no canto inferior esquerdo.
- As caixas novas recebem codigo proprio, listado no anexo F2.S1.

## Proximas acoes

- F2.S2: titulos e filtros da janela Alerta. Ja executada no commit `b77307c`.
