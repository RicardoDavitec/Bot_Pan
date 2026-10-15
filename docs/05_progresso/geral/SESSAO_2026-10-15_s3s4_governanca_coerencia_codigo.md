# Sessao 2026-10-15 (fim da manha) — codigo da S3 (governanca e LGPD) e da S4 (coerencia codigo x doc)

Plano vigente: [Auditoria Corretiva](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) (S0–S5).
Anexos: [S3_governanca_lgpd-01_10_26.md](../planos_ativos/anexos/S3_governanca_lgpd-01_10_26.md) ·
[S4_coerencia_doc-01_10_26.md](../planos_ativos/anexos/S4_coerencia_doc-01_10_26.md).
Sessao anterior: [SESSAO_2026-10-15_s2_integridade_alerta_codigo.md](SESSAO_2026-10-15_s2_integridade_alerta_codigo.md).

Pedido do PO: registrar o alarme Xiaomi como pendencia, implementar S3 e S4 direto e **pausar antes de S5**
para rebuild completo e testes.

## Sumario

- **Pendencia** [PEND-20261015-002](../pendencias/CHECKLIST_PENDENCIAS.md): no Xiaomi o alarme so toca com o app ativo; revisao da solucao fica fora da linha. S2.P8 fechado.
- **S3.P1** o contato so ve eventos criados depois do aceite do vinculo (lista e detalhe; antes disso, 404); o payload do contato nao leva CPF nem e-mail do titular; historico paginado (`limit` padrao 50, maximo 100; `before`).
- **S3.P2** conta nasce `PENDING`; so o cadastro assistido ou a regra de servico ativa direto. Trilha `approved_by_id`/`approved_at`/`rejected_reason`, reconstituida da auditoria na migration.
- **S3.P3** e-mail e CPF opcionais (indice unico parcial em `lower(email)`); CHECK: titular sempre com CPF, todo usuario com e-mail ou telefone. Login aceita e-mail, CPF ou telefone (telefone so se for unico).
- **S3.P4** consentimento (`consent_version`/`consent_at`/`consent_ip`) gravado no login e no cadastro pelo APK (`TERMS_VERSION=2026-10`); worker expurga `ContactSearchLog` apos 90 dias. Colunas de retencao/anonimizacao do usuario criadas, ainda sem uso (lacuna em ARQUITETURA.md).
- **S3.P5** `AuditLog` com `ip`, `user_agent` e `request_id` via contexto assincrono da requisicao; cobre o `AuditService` e as 11 gravacoes diretas.
- **S4.P1** [DOMINIO_REGRAS_NEGOCIO.md](../../01_requisitos/DOMINIO_REGRAS_NEGOCIO.md): RN-001..RN-041 com origem no codigo e teste.
- **S4.P2** [ARQUITETURA.md](../../02_arquitetura/ARQUITETURA.md) reescrito a partir do codigo (dominios, fluxo do alerta, seguranca, LGPD, lacunas).
- **S4.P3** `recognizedAt` -> `acknowledgedAt` (backend e web); view `panic_event_recognized_compat` para consultas antigas.
- **S4.P4** duracoes de audio por env; enum `StationService`; ponto do rastro com `source` (`LIVE`/`OFFLINE_SYNC`); ponto atrasado entra no rastro sem mover a posicao atual.
- **S4.P5** audio sobe por `POST /panic-events/:id/audio` (PATCH mantido para APK antigo); APK com fila persistente de audio (8 tentativas, drena na volta da rede).
- **S4.P6** decisao do PO: **sim** — cuidador vinculado aciona SAUDE e PANICO em nome do titular. `triggered_by_user_id`/`triggered_by_role` no evento (historico preenchido com o dono); APK: botoes na aba SAMU do cuidador; painel: "Acionado por".
- Validacao local: jest backend 306/306; `tsc` backend e web sem erro; mobile so com os 14 erros antigos. Todas as migrations S3/S4 testadas no banco com ROLLBACK.

## Commits

| Commit | Mensagem |
|--------|----------|
| `c9e4cef` | docs(mobile): pendencia alarme Xiaomi com app fechado e fechamento S2.P8 |
| `7eea970` | fix(backend): contato ve so eventos apos aceite e sem cpf email (S3.P1) |
| `30e2a48` | fix(backend): conta nasce pendente com trilha de aprovacao (S3.P2) |
| `c208408` | feat(backend): email e cpf opcionais com login por telefone (S3.P3) |
| `b9f7721` | feat(backend): consentimento LGPD e expurgo de buscas de contato (S3.P4) |
| `d965868` | feat(backend): auditoria com ip user-agent e request-id (S3.P5) |
| `e134ecf` | refactor(backend): renomear recognizedAt para acknowledgedAt (S4.P3) |
| `eaad775` | refactor(backend): constantes de audio enum de estacao e origem do rastro (S4.P4) |
| `af8cab6` | feat(mobile): fila de reenvio do audio separada do alerta (S4.P5) |
| `1b85a61` | feat(backend): cuidador aciona saude e panico em nome do titular (S4.P6) |
| `d200fbc` | docs(requisitos): catalogo de regras de negocio com origem no codigo (S4.P1) |
| `394dcbf` | docs(arquitetura): reescrever arquitetura com dominios reais (S4.P2) |

## Variaveis de ambiente novas (opcionais)

Todas tem padrao no codigo; so declarar no `.env` do servidor se quiser mudar.

| Variavel | Padrao | Uso |
|----------|--------|-----|
| `CONSENT_VERSION` | `2026-10` | versao dos termos gravada quando o APK nao envia |
| `SEARCH_LOG_RETENTION_DAYS` | `90` | expurgo de `ContactSearchLog` |
| `PANIC_AUDIO_DURATION_S` | `30` | duracao do audio de PANICO |
| `HEALTH_AUDIO_DURATION_S` | `45` | duracao do audio de SAUDE |

## Problemas e decisoes

- S3.P2: `OPEN_APP` deixou de ativar conta no cadastro publico; quem ja esta ACTIVE nao muda.
- S3.P3: o `@unique` de e-mail/CPF permanece (nulos nao colidem no Postgres); a unicidade case-insensitive vem do indice parcial. A migration exige titulares com CPF e usuarios com e-mail ou telefone — o deploy confere antes (hoje 0 violacoes).
- S4.P3: o APK nao usa `recognized*`, entao APKs antigos nao quebram.
- S4.P4: `Station.service` nao reaproveita `UserService` porque precisa de `ADMINISTRATIVE`.
- S4.P6: acionamento pelo cuidador nunca e camuflado e ignora o perfil de saude do aparelho do cuidador; o cuidador que acionou pode enviar rastro e audio do evento.

## Estado do plano

- S0 `[~]`: P5 aguarda o aceite de PEND-20261013-001.
- S1 `[~]` e S2 `[~]`: codigo e servidor ok; falta aceite manual com o APK.
- S3 `[~]`: P1–P5 `[x]` (codigo). Fecha apos deploy-s3s4 + APK + aceite.
- S4 `[~]`: P1–P6 `[x]` (codigo e docs). Fecha apos deploy-s3s4 + APK + aceite.
- S5 `[ ]` — **pausado** ate o rebuild completo e os testes.

## Proximas acoes

1. **Servidor** (`172.21.31.167`, no clone): `./scripts/deploy-s3s4-auditoria.sh` (pull, 7 migrations, jest, build/up, aceites automaticos).
2. **WSL**: pull + APK release (skill `build-mobile`) — S3.P4, S4.P4, S4.P5 e S4.P6 mudaram o app.
3. Aceite manual de S3 e S4 (roteiro no fim do script), junto com os aceites pendentes de S1/S2. Com tudo OK, marcar S1–S4 `[x]` e liberar S5.

## Tarde (13h) — falha do deploy e decisões do PO sobre S4

O `deploy-s3s4-auditoria.sh` rodou no servidor: todas as migrations e checagens de schema passaram e só
falharam 2 aceites, os dois de login. Causa: os usuários de teste não usam a senha `SEED_DEFAULT_PASSWORD`
do `.env`, e o login nem gravava auditoria. Correção (`7415f78`): o login passa a auditar `LOGIN_SUCCESS` e
`LOGIN_FAILED` (com motivo) e o script valida com senha propositalmente errada, por e-mail e por CPF, sem
depender da senha real.

Decisões do PO (15/10, 13h08), entregues como novos itens da S4:

| P | Decisão | Commit |
|---|---------|--------|
| S4.P7 | Termos aceitos e regras em português brasileiro (RN-039) | `64cdb54` |
| S4.P8 | Consentimento específico para gravar áudio (RN-014) | `cc8c85a` |
| S4.P9 | Operador encerra o evento (tentativa frustrada com o grupo, contato efetivo ou 2 h sem atividade) e avisa o grupo por SMS e e-mail (RN-042) | `33f2cb6` |
| S4.P10 | Configurações do painel gravadas no banco | `9f5bb5e` |

- **S4.P8:** o APK antigo perde o áudio até o titular consentir no APK novo (o alerta nunca é recusado).
- **S4.P10:** confirmado em produção que o `app-settings.json` foi recriado com os padrões no rebuild de
  15/10; o deploy agora copia o arquivo em uso para `app_setting` antes de trocar o contêiner.
- Validação: jest backend 330/330; `tsc` backend e web sem erro novo; `vite build` ok; mobile só com os 14 erros
  antigos; migrations S4.P8, S4.P9 e S4.P10 (com a cópia real das configurações) testadas no banco com ROLLBACK.

Variáveis novas (opcionais): `AUDIO_CONSENT_VERSION` (padrão `2026-10-audio`) e `APP_SETTINGS_REFRESH_MS`
(padrão 30000).

**Próxima ação:** rodar de novo `./scripts/deploy-s3s4-auditoria.sh` no servidor (10 migrations no total; as 7
já aplicadas são puladas), gerar o APK novo e fazer os aceites manuais listados no fim do script.
