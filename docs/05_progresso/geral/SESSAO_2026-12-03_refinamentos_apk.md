# Sessao 2026-12-03 — Refinamentos do APK

## Sumario executivo

Linha 13 concorrente: plano dos refinamentos do APK, kit de manutencao no repositorio e telas Alerta e Pessoas. A F2 fechou. A F3 ficou em teste: `tsc` dos arquivos novos passou; a instalacao no aparelho ainda nao rodou.

Os fechamentos por sessao, registrados depois porque faltaram no ciclo, estao em `SESSAO_2026-12-03_F2S1_marca_apk.md`, `SESSAO_2026-12-03_F2S2_janela_alerta.md` e `SESSAO_2026-12-03_F2S3_janela_pessoas.md`.

## Commits da sessao

- `a91e4bb` F1.S1.P1 plano
- `d4c9c75` F2.S1.P1 kit de manutencao
- `723ee83` F2.S1.P2 paineis
- `b77307c` F2.S2.P1 janela Alerta
- `29f6c90` F2.S3.P1 Pessoas e gate da F2

## Problemas

- `tsc` dos arquivos deste ciclo passou. Restam erros antigos em `buscar-cuidador.tsx` e `evento-salas.tsx`.
- A variante `paralelo` foi recusada pelo proprio script: o `google-services.json` e da variante VitaGuard.
- APK gerado: `releases/mobile/apk/bot_pan_vitaguard_v2.30_vc70_03-12-26_12-28.apk`. A instalacao no aparelho fica com a pessoa.

## Decisoes

- Pedido ativo = status diferente de CLOSED.
- Checkbox de ativos nasce desmarcado. Limite inicial dos pedidos enviados: 05.
- Aba Apoio sai da barra e o conteudo vai para a caixa Seus Tutelados.
- No APK, `span.maint-tag` e reescrito para `Text` na compilacao.

## Proximas acoes

- Instalar o APK no aparelho e seguir o roteiro do anexo.
- Conferir no aparelho os titulos, os dois filtros e as tres caixas de Pessoas.
- L1 F1.S1.P10 da auditoria continua aberto, fora desta linha.
