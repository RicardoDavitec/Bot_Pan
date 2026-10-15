# Sessao 2026-10-15 (manha) — codigo da S2 (integridade do alerta)

Plano vigente: [Auditoria Corretiva](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) (S0–S5).
Anexos: [S2_integridade_alerta-01_10_26.md](../planos_ativos/anexos/S2_integridade_alerta-01_10_26.md) ·
[OEM_alarme_background-14_10_26.md](../planos_ativos/anexos/OEM_alarme_background-14_10_26.md).
Sessao anterior: [SESSAO_2026-10-14_s1_seguranca_vida_codigo.md](SESSAO_2026-10-14_s1_seguranca_vida_codigo.md).

## Sumario

- **S2.P8** (APK) o pedido de microfone trata `granted`/`status` e mostra alerta quando negado; os passos do bootstrap em background ganharam `.catch`. Nova tela "Protecao do aparelho": perfil Xiaomi/Redmi/Poco com 7 passos (generico com 3), atalho nativo `openOemSettings` e "Testar protecao" (notificacao em 20 s). Baseline do Poco F5 pendente no aparelho.
- **S2.P1** abrir o alerta so grava `firstViewedAt`; "Estou indo ajudar" reconhece (`recognizedById`); "Nao posso atender" sem outro reconhecimento devolve o evento a OPEN e escala. O SLA e o lembrete de push passam a olhar o reconhecimento, nao a leitura.
- **S2.P2** `getNotificationStatus` deriva a entrega dos logs (push/SMS/leitura) e devolve `deliveryStatus`, canais, motivo da falha e a resposta. O APK mostra "Nao conseguimos avisar X" e o botao LIGAR 190/192 quando ninguem foi avisado.
- **S2.P3** importacao SAMU vira eixo `samuStatus`; `status` so sobe (OPEN -> ACKNOWLEDGED); sala escrevivel em OPEN/ACKNOWLEDGED/IN_PROGRESS.
- **S2.P4** colunas `trigger_*` (origem imutavel). **Bug achado:** `locationTrail: { push }` em coluna Json gravava o objeto e substituia o rastro pelo ultimo ponto (47 eventos em producao). Agora anexa com `jsonb ||`; a migration repara o formato e recupera a origem pela auditoria quando existe (5 de 47).
- **S2.P5** `geo-coherence.util.ts`: ponto acima de 200 km/h e gravado com `suspect`, fica fora da linha do mapa e e sinalizado na janela; cada atualizacao audita `panic_event_location_updated`.
- **S2.P6** escada no worker existente: varredura de 15 s; no SLA do contato SMS + `OPERATOR_ALARM`; em 180 s `EMERGENCY_NUMBER` (190 PANIC / 192 HEALTH aos contatos, texto neutro ao titular); falha retenta com 2*2^n s ate 5 vezes; eventos com mais de 1 h nao escalam.
- **S2.P7** barramento SSE por outbox no Postgres (`live_event_outbox`): `Last-Event-ID` global, replay de 10 min, polling de 1 s entre replicas; painel reenvia o ultimo id e reconcilia a cada 30 s. **Seguranca:** o stream aceitava qualquer usuario autenticado; agora so OPERADOR e ADMIN_MASTER.
- Validacao local: jest backend 263/263; `tsc` backend e web sem erro novo; mobile so com os 14 erros antigos; `npm run test:libs` (mobile) 12/12. Migrations S2.P3/P4/P7 testadas no banco com ROLLBACK.

## Commits

| Commit | Mensagem |
|--------|----------|
| `4a5de83` | fix(mobile): hotfix do microfone e guia de protecao Xiaomi Poco (S2.P8) |
| `3fd0094` | fix(backend): visualizar nao reconhece e recusa sem ack escala ao operador (S2.P1) |
| `aa84838` | fix(backend): status de entrega por contato derivado dos logs e alerta 190 192 (S2.P2) |
| `ac63bdb` | fix(backend): importacao SAMU separa eixo samuStatus e nao fecha a sala (S2.P3) |
| `0fd2d7e` | fix(backend): origem do acionamento imutavel e rastro anexado sem perda (S2.P4) |
| `4ab4671` | feat(backend): auditoria do rastreio e ponto GPS suspeito sinalizado no painel (S2.P5) |
| `aee1144` | feat(backend): escalonamento por SLA contato operador e 190 192 com backoff (S2.P6) |
| `5c2a8a9` | feat(backend): SSE multi replica com outbox Last-Event-ID e reconciliacao no painel (S2.P7) |

## Problemas e decisoes

- Incidente de 14/10 (DBeaver/painel fora, `sha256:` na extensao): dados integros; containers rodando com imagens apagadas. Recomendado `docker compose up -d backend frontend` no servidor.
- P4: os campos de topo continuam sendo a posicao corrente (papel do `last*` do anexo) para nao quebrar APK e painel; os pontos de rastro ja perdidos nao voltam.
- P6: o SLA do contato segue a configuracao do painel (90 s PANIC / 180 s HEALTH), nao os 60 s do anexo. Nao existe discagem automatica ao 190; o estagio final orienta contatos e titular por push.
- P7: outbox em vez de LISTEN/NOTIFY (sem driver `pg`; o Prisma nao faz LISTEN).
- Os 49 eventos OPEN do teste de concorrencia da S1 nao escalam (mais de 1 h); o deploy encerra-os com `S1_STRESS_CLEANUP=1`.

## Estado do plano

- S0 `[~]`: P5 aguarda o aceite de PEND-20261013-001.
- S1 `[~]`: P1–P7 `[x]` (codigo e servidor); falta o aceite manual com o APK.
- S2 `[~]`: P1–P7 `[x]` (codigo); P8 `[~]` (baseline Poco F5 e APK). Fecha apos deploy-s2 + APK.
- S3–S5 `[ ]`.

## Proximas acoes

1. **Servidor** (`172.21.31.167`, no clone): `S1_STRESS_CLEANUP=1 ./scripts/deploy-s2-auditoria.sh`.
2. **WSL**: pull + APK release (skill `build-mobile`). Aceite manual de S1 e S2 (roteiro no fim do script) e baseline do Poco F5 no anexo OEM. Com tudo OK, marcar S1, S2 e S0.P5 `[x]`.
