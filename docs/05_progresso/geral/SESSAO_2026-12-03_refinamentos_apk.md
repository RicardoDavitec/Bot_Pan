# Sessao 2026-12-03 — Refinamentos do APK

## Sumario executivo

Linha 13 concorrente: plano dos refinamentos do APK, kit de manutencao no repositorio e telas Alerta e Pessoas. A F2 fechou. A F3 ficou em teste: `tsc` dos arquivos novos passou; a instalacao no aparelho ainda nao rodou.

## Commits da sessao

- `a91e4bb` F1.S1.P1 plano
- `d4c9c75` F2.S1.P1 kit de manutencao
- `723ee83` F2.S1.P2 paineis
- `b77307c` F2.S2.P1 janela Alerta
- `29f6c90` F2.S3.P1 Pessoas e gate da F2

## Problemas

- `tsc` do aplicativo ainda acusa `buscar-cuidador.tsx` e `evento-salas.tsx`. Nao vieram deste ciclo.
- O APK nao foi gerado nem instalado nesta estacao.

## Decisoes

- Pedido ativo = status diferente de CLOSED.
- Checkbox de ativos nasce desmarcado. Limite inicial dos pedidos enviados: 05.
- Aba Apoio sai da barra e o conteudo vai para a caixa Seus Tutelados.
- No APK, `span.maint-tag` e reescrito para `Text` na compilacao.

## Proximas acoes

- Gerar o APK e instalar pelo PowerShell (`adb`). Roteiro no anexo F2.
- Conferir no aparelho os titulos, os dois filtros e as tres caixas de Pessoas.
- L1 F1.S1.P10 da auditoria continua aberto, fora desta linha.
