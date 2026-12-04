# Plano: Auditoria Corretiva Bot_Pan - Onda 0 + 5 Ondas

> Criado: 01/10/2026 10:32 · Modulo: `geral` (backend + web + mobile)
> Arquivo: `auditoria_corretiva_botpan-01_10_26-10_32.md`
> Requisitos: `docs/01_requisitos/DOMINIO_REGRAS_NEGOCIO.md` (consolidar em F2.S5.P1)
> Evidencia: leitura integral de `panic-events.service.ts`, `auth/profile.ts`, `auth/auth.constants.ts`,
> `panic-events/panic-event-code.ts`, `panic-event-room.rules.ts`, `panic-event-room.service.ts` (parcial),
> `panic-events.controller.ts` (parcial), `prisma/schema.prisma` (parcial), `ARQUITETURA.md`, `README.md`,
> mais achados de teste manual de 01/10/2026 (painel web e APK).

---



## DECISAO TOMADA (13/10/2026) - OPCAO A APLICADA

**Este plano e a linha vigente desde 13/10/2026 (decisao A do PO).** Executado neste ciclo:
plano OSRM + rastro (PR1-PR5 `[x]`) e paridade humana PH movidos para `../legados/` (anexos
`PR1_rede_osrm.md` e `PH4_visto_runbook.md` juntos); regra `.cursor/rules/planos-linha-producao.mdc`
atualizada; este arquivo renomeado para o nome canonico do cabecalho. Abaixo, o texto original da
decisao, preservado como historico.

A regra `.cursor/rules/planos-linha-producao.mdc` declarava linha vigente: **OSRM + rastro Bot_Pan**.
Este plano nao foi declarado vigente. Pela SKILL `documente-o-plano`, so pode permanecer em
`planos_ativos/` se for (a) a nova linha vigente ou (b) segunda linha concorrente e explicita.


| Opcao               | Significado                            | Acao                                                                                                                           |
| ------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **A** (recomendada) | Este plano passa a ser a linha vigente | `git mv docs/05_progresso/planos_ativos/<plano_osrm>.md docs/05_progresso/legados/` e mover anexos OSRM para `legados/anexos/` |
| **B**               | Segunda linha concorrente e explicita  | Manter ambos; registrar a concorrencia no `planos_ativos/README.md`                                                            |
| **C**               | Apenas insumo                          | `git mv` deste plano + anexos para `docs/05_progresso/legados/`                                                                |


> Justificativa de A: F2.S1 contem bloqueadores que impedem o proprio ciclo de teste; F2.S2 contem risco a vida
> e exposicao de dado sensivel. Ambos precedem o refinamento de rastro OSRM, parcialmente absorvido por
> F2.S3.P4 e S2.P7.

---



## Objetivo

Corrigir, em ordem de risco, os 39 achados da auditoria (SUG-001..SUG-039), destravar os bloqueadores de
teste de 01/10/2026 (login do painel, ThrottlerException, busca de contatos no APK), harmonizar codigo e
documentacao, e publicar manual de usuario segmentado por perfil.

**Principio transversal adotado:**

> Nenhuma falha de infraestrutura, formatacao, relogio ou numeracao pode impedir a persistencia de um
> pedido de socorro. Degradar o dado e aceitavel; perder o alerta nunca e.

Governa SUG-001, SUG-030 e SUG-034.

---



## Requisitos de negocio (vinculo)

- `docs/01_requisitos/` nao possui hoje documento consolidado de regras de negocio do Bot_Pan.
- **ACAO (F2.S5.P1):** publicar `docs/01_requisitos/DOMINIO_REGRAS_NEGOCIO.md` com RN-001..RN-041, cada uma
com arquivo e trecho de codigo de origem.
- Nenhuma RN foi inventada.
- `ARQUITETURA.md` descreve 4 blocos; o codigo tem 17 dominios (defasagem de ~2 geracoes).

---



## Retificacoes da 1a rodada de auditoria


| Item                                      | Veredito revisado                | Motivo                                                                                                                                                                                             |
| ----------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SUG-006 notificacao sem rede de seguranca | Em grande parte **improcedente** | Existem `panicNotificationLog` e `panicEscalationLog` com `attemptType`, `stage`, `slaSeconds`, `scheduledFor`, dedupe `userId:phone`, SMS imediato paralelo ao push. Falta so o worker -> SUG-039 |
| SUG-008 race em `locationTrail`           | **Parcialmente improcedente**    | `locationTrail: { push: [...] }` compila para `array_append` (atomico). Permanece: nao indexavel, crescimento sem limite                                                                           |
| SUG-010 colisao de `publicCode`           | **Procedente por outro motivo**  | Ha mitigacao (count + findUnique + 5 tentativas). Defeito real: TOCTOU e regressao de `count` -> SUG-030                                                                                           |
| SUG-011 subevento nao usado               | **Metade improcedente**          | `createSubEvent` existe e e usado como rastreio; o defeito e sobrescrever a origem -> SUG-031                                                                                                      |
| SUG-001 `capturedAt` rejeitado            | **Confirmado e agravado**        | Rejeicao duplicada em `create()` e `createSubEvent()`; no subevento recusa atualizacao de GPS de vitima em movimento                                                                               |


---



## Inventario de achados por onda


| Onda   | Fase | Achados                                    |
| ------ | ---- | ------------------------------------------ |
| Onda 0 | F2.S1   | SUG-032, 033, 034, 035, 036                |
| Onda 1 | F2.S2   | SUG-001, 002, 003, 004, 014, 029, 030      |
| Onda 2 | F2.S3   | SUG-025, 026, 027, 031, 037, 039, 009      |
| Onda 3 | F2.S4   | SUG-028, 007, 012, 022, 023, 024           |
| Onda 4 | F2.S5   | SUG-015, 016, 017, 018, 019, 020, 021, 038 |
| Onda 5 | F1.S1   | Manuais por perfil                         |


---



## Organograma (resumo)


| Code  | Titulo                                         | Status | Plan ini         | Plan fim         |
| ----- | ---------------------------------------------- | ------ | ---------------- | ---------------- |
| F2.S1    | Destravamento imediato                         | [x]    | 2026-10-01 11:00 | 2026-10-03 18:00 |
| F2.S1.P1 | Login admin negado (SUG-032)                   | [x]    | 2026-10-01 11:00 | 2026-10-01 16:00 |
| F2.S1.P2 | ThrottlerException no login (SUG-033)          | [x]    | 2026-10-01 16:00 | 2026-10-02 12:00 |
| F2.S1.P3 | Busca por similaridade (SUG-034)               | [x]    | 2026-10-02 13:00 | 2026-10-02 18:00 |
| F2.S1.P4 | Quota de busca x limite de vinculos (SUG-035)  | [x]    | 2026-10-03 09:00 | 2026-10-03 13:00 |
| F2.S1.P5 | Busca estendida ao SIGS por checkbox (SUG-036) | [x]    | 2026-10-03 13:00 | 2026-10-03 18:00 |
| F2.S2    | Onda 1 - Seguranca e vida                      | [x]    | 2026-10-06 09:00 | 2026-10-10 18:00 |
| F2.S2.P1 | Nunca recusar por relogio (SUG-001)            | [x]    | 2026-10-06 09:00 | 2026-10-06 14:00 |
| F2.S2.P2 | Audio autenticado (SUG-002)                    | [x]    | 2026-10-06 14:00 | 2026-10-07 18:00 |
| F2.S2.P3 | Host Header Injection (SUG-003)                | [x]    | 2026-10-08 09:00 | 2026-10-08 12:00 |
| F2.S2.P4 | Allowlist + MIME real (SUG-004)                | [x]    | 2026-10-08 13:00 | 2026-10-08 18:00 |
| F2.S2.P5 | Volume Docker para uploads (SUG-014)           | [x]    | 2026-10-09 09:00 | 2026-10-09 13:00 |
| F2.S2.P6 | accountStatus no acionamento (SUG-029)         | [x]    | 2026-10-09 13:00 | 2026-10-09 18:00 |
| F2.S2.P7 | publicCode atomico (SUG-030)                   | [x]    | 2026-10-10 09:00 | 2026-10-10 18:00 |
| F2.S3    | Onda 2 - Integridade do alerta                 | [x]    | 2026-10-13 09:00 | 2026-10-24 18:00 |
| F2.S3.P1 | Visualizar != reconhecer (SUG-025)             | [x]    | 2026-10-13 09:00 | 2026-10-15 18:00 |
| F2.S3.P2 | getNotificationStatus honesto (SUG-026)        | [x]    | 2026-10-16 09:00 | 2026-10-17 18:00 |
| F2.S3.P3 | IMPORTADO nao fecha a sala (SUG-027)           | [x]    | 2026-10-20 09:00 | 2026-10-21 13:00 |
| F2.S3.P4 | Imutabilidade da origem (SUG-031)              | [x]    | 2026-10-21 13:00 | 2026-10-22 18:00 |
| F2.S3.P5 | Auditoria e coerencia fisica (SUG-037)         | [x]    | 2026-10-23 09:00 | 2026-10-23 13:00 |
| F2.S3.P6 | Worker de escalonamento SLA (SUG-039)          | [x]    | 2026-10-23 13:00 | 2026-10-24 13:00 |
| F2.S3.P7 | SSE multi-replica (SUG-009)                    | [x]    | 2026-10-24 13:00 | 2026-10-24 18:00 |
| F2.S3.P8 | Hotfix mic + Guia Xiaomi (alarme app morto) | [x]    | 2026-10-14 12:39 | 2026-10-17 18:00 |
| F2.S4    | Onda 3 - Governanca e LGPD                     | [x]    | 2026-10-27 09:00 | 2026-11-07 18:00 |
| F2.S4.P1 | Historico anterior ao vinculo (SUG-028)        | [x]    | 2026-10-27 09:00 | 2026-10-28 18:00 |
| F2.S4.P2 | Default PENDING e aprovacao (SUG-007)          | [x]    | 2026-10-29 09:00 | 2026-10-30 18:00 |
| F2.S4.P3 | email/cpf opcionais (SUG-012)                  | [x]    | 2026-11-03 09:00 | 2026-11-04 18:00 |
| F2.S4.P4 | Consentimento e retencao (SUG-022/023)         | [x]    | 2026-11-05 09:00 | 2026-11-06 18:00 |
| F2.S4.P5 | Auditoria com origem (SUG-024)                 | [x]    | 2026-11-07 09:00 | 2026-11-07 18:00 |
| F2.S5    | Onda 4 - Coerencia codigo x doc                | [x]    | 2026-11-10 09:00 | 2026-11-21 18:00 |
| F2.S5.P1 | Publicar DOMINIO_REGRAS_NEGOCIO.md             | [x]    | 2026-11-10 09:00 | 2026-11-12 18:00 |
| F2.S5.P2 | Reescrever ARQUITETURA.md                      | [x]    | 2026-11-13 09:00 | 2026-11-14 18:00 |
| F2.S5.P3 | recognizedAt -> acknowledgedAt (SUG-015)       | [x]    | 2026-11-17 09:00 | 2026-11-18 13:00 |
| F2.S5.P4 | Constantes, enums, indices (016/017/020/021)   | [x]    | 2026-11-18 13:00 | 2026-11-19 18:00 |
| F2.S5.P5 | Separar criacao x upload de audio (SUG-019)    | [x]    | 2026-11-20 09:00 | 2026-11-20 18:00 |
| F2.S5.P6 | Decisao: cuidador pode acionar? (SUG-018)      | [x]    | 2026-11-21 09:00 | 2026-11-21 18:00 |
| F2.S5.P7 | Termos da API em PT-BR (RN-039)                | [x]    | 2026-10-15 13:10 | 2026-10-15 18:00 |
| F2.S5.P8 | Consentimento especifico do audio (RN-014)     | [x]    | 2026-10-15 13:10 | 2026-10-15 18:00 |
| F2.S5.P9 | Operador encerra evento com aviso ao grupo     | [x]    | 2026-10-15 13:10 | 2026-10-15 18:00 |
| F2.S5.P10 | Configuracoes do painel no banco              | [x]    | 2026-10-15 13:10 | 2026-10-15 18:00 |
| F1.S1     | Onda 5 - Manuais por perfil (replanejada 26/11)     | [~]    | 2026-11-26 09:00 | 2026-12-07 09:30 |
| F1.S1.P15 | Pacote piloto: modulo comum 0.3.0 + Contato 0.5.0   | [x]    | 2026-10-16       | 2026-10-16 14:35 |
| F1.S1.P17 | Matriz manual x nivel (N1-N4) x superficie (APK/PWA) | [x]    | 2026-11-26 09:00 | 2026-11-26 12:00 |
| F1.S1.P6  | Fundacao: template, glossario, clausula, mapa fonte | [x]    | 2026-11-26 13:00 | 2026-11-26 18:00 |
| F1.S1.P7  | Pipeline zero custo (MD -> HTML/PDF) e CI           | [x]    | 2026-11-27 09:00 | 2026-11-27 18:00 |
| F1.S1.P18 | Audio de Saude 45 s editavel no painel (D35)        | [x]    | 2026-11-30 09:00 | 2026-11-30 13:00 |
| F1.S1.P1  | Manual Titular Panico + cartao A5 (texto)           | [x]    | 2026-11-30 13:00 | 2026-12-01 18:00 |
| F1.S1.P3  | Manual Contato de Confianca 0.5 -> 0.6              | [x]    | 2026-12-02 09:00 | 2026-12-02 13:00 |
| F1.S1.P2  | Manual Titular Saude (N3+)                          | [x]    | 2026-12-02 13:00 | 2026-12-03 18:00 |
| F1.S1.P4  | Manual Cuidador (N3+)                               | [x]    | 2026-12-04 09:00 | 2026-12-04 18:00 |
| F1.S1.P5  | Manual Operador e Admin Master (area restrita)      | [x]    | 2026-12-07 09:00 | 2026-12-08 18:00 |
| F1.S1.P8  | Kit de capturas (apos aceite L11 F4.S40)            | [x]    | 2026-12-09 09:00 | 2026-12-09 18:00 |
| F1.S1.P14 | Canal de feedback publico (Sobre / Fale conosco)    | [x]    | 2026-12-10 09:00 | 2026-12-10 13:00 |
| F1.S1.P9  | Publicacao e descoberta por perfil                  | [x]    | 2026-12-10 13:00 | 2026-12-10 18:00 |
| F1.S1.P11 | Ajuda contextual: catalogo ajuda.json e ancoras     | [x]    | 2026-12-11 09:00 | 2026-12-11 13:00 |
| F1.S1.P12 | Ajuda contextual: icones no painel web e PWA        | [x]    | 2026-12-11 13:00 | 2026-12-11 18:00 |
| F1.S1.P13 | Ajuda contextual: icones no APK (codigo)            | [x]    | 2026-12-14 09:00 | 2026-12-14 13:00 |
| F1.S1.P16 | Remover visao panic_event_recognized_compat         | [x]    | 2026-12-14 13:00 | 2026-12-14 16:00 |
| F1.S1.P10 | Aceite de homologacao e encerramento                | [ ]    | 2026-12-07 07:30 | 2026-12-07 09:30 |

---



## Fases e tarefas



### F2.S1 - Destravamento imediato (bloqueadores de teste)

- [x] **F2.S1** Destravamento imediato
  Aceite PO 15/10/2026 14:49: F2.S1.P5 (busca SIGS, PEND-20261013-001) OK no APK; P1..P5 concluidos.
  Remover os tres bloqueadores reportados em 01/10/2026 que impedem o proprio ciclo de teste: acesso ao
  painel web (`admin@admin.admin` negado e depois `ThrottlerException: Too Many Requests`) e o fluxo
  "Adicionar contato" do APK (busca sem similaridade, quota de busca bloqueando a insercao dos tres
  contatos e ausencia de fallback para o SIGS).
  Aceite: login admin funcional em ambiente reinicializado sem bloqueio por rate limit; busca por nome
  parcial e acentuado retornando resultados; tres contatos inseriveis sem erro de quota; checkbox de busca
  SIGS operando como feature flag por usuario.
  Detalhe: `[anexos/F2_S1_destravamento-01_10_26.md](./anexos/F2_S1_destravamento-01_10_26.md)`
  - [x] **F2.S1.P1** Login admin negado (SUG-032)
    Criterio: diagnostico SQL conclusivo (hash, normalizacao de e-mail, accountStatus); seed idempotente;
    log interno com motivo distinto e mensagem generica ao cliente.
  - [x] **F2.S1.P2** ThrottlerException no login (SUG-033)
    Criterio: `trust proxy` habilitado; tracker por `ip+email`; login bem-sucedido zera contador;
    `Retry-After` exibido na UI; limite relaxado por variavel de ambiente em dev.
  - [x] **F2.S1.P3** Busca por similaridade (SUG-034)
    <!-- glpi: plan_start="2026-10-13 08:00:00" plan_end="2026-10-13 18:00:00" real_start="2026-10-13 08:08:54" real_end="2026-10-13 08:09:23" temporal_source="manual" -->
    Criterio: extensoes `pg_trgm` e `unaccent` instaladas; indice GIN criado; "jose silva" encontra
    "Jose da Silva"; ranking por similaridade decrescente.
    Entrega: migration `20261013120000_s0p3_unaccent_busca_nome` (unaccent de verdade + REINDEX do
    GIN); seed com "José da Silva" e "José Silva Neto"; aceite no servidor em
    `scripts/s0p3-aceite-busca-similaridade.sql`. `tsc` limpo.
    Aceite 13/10/2026 na VM067 (`scripts/deploy-s0-auditoria.sh`): SQL 6/6 ("jose silva" ->
    José da Silva 0.786, José Silva Neto 0.688; controle negativo 0 linhas) e busca no APK OK.
  - [x] **F2.S1.P4** Quota de busca x limite de vinculos (SUG-035)
    <!-- glpi: plan_start="2026-10-13 08:00:00" plan_end="2026-10-13 18:00:00" real_start="2026-10-13 08:09:40" real_end="2026-10-13 08:11:01" temporal_source="manual" -->
    Criterio: quota de busca nao impede convite nem vinculo; codigos de erro distintos; tres contatos
    inseriveis.
    Entrega: `CONTACT_ERROR` com codigos distintos (`SEARCH_QUOTA_EXCEEDED` 429, `CONTACT_ALREADY_LINKED`
    409, `CONTACT_SELF`/`CONTACT_TARGET_NOT_FOUND`/`SEARCH_NAME_TOO_SHORT` 400) mantendo as mensagens;
    `api.ts` propaga `code`/`status` (`ApiError`) e o APK chaveia por codigo (regex so fallback).
    `contacts-quota-s0p4.spec.ts`: quota esgotada nao impede convite nem vinculo e 3 contatos
    inseriveis em sequencia. Jest `src/contacts` 32/32; tsc backend limpo (erro mobile em
    `evento-salas.tsx` e pre-existente, linha SL).
  - [x] **F2.S1.P5** Busca estendida ao SIGS por checkbox (SUG-036)
    <!-- glpi: plan_start="2026-10-13 08:00:00" plan_end="2026-10-13 18:00:00" real_start="2026-10-13 08:11:20" real_end="2026-10-13 08:13:59" temporal_source="manual" -->
    Criterio: flag `sigsSearchEnabled` persistida; timeout 2500 ms; circuit breaker; retorno minimizado
    (nome e CPF mascarado); `ContactSearchLog.source = 'SIGS'`.
    Entrega: migration `20261013140000_s0p5_sigs_search_flag` (`User.sigs_search_enabled` +
    `ContactSearchLog.source`); `ContactsSigsSearchService` (M2M SAMU, timeout 2500 ms, breaker
    3 falhas/5 min, `maskCpf` so com digitos verificadores); fallback em `ContactsService.search`
    quando a base local vem vazia e o checkbox esta ligado; PATCH `/auth/me` persiste a flag;
    `SamuModule` exporta `SamuApiClient` (ContactsModule via forwardRef). APK: checkbox persistido
    na tela de adicionar contato e candidatos SIGS alimentam a entrada manual. Spec
    `contacts-sigs-search.spec.ts` (flag, timeout, breaker, minimizacao, source). Jest
    `src/contacts` 40/40; tsc backend limpo; erros mobile pre-existentes (`buscar-cuidador.tsx`,
    `evento-salas.tsx`, linhas CO/SL). Aceite ponta a ponta na VM067 no fechamento da S0.
    Aceite 13/10/2026: **reprovado** — busca no SIGS nao retorna no APK. Backend no ar com
    `samuIntegration=on`, jest 39/39 e M2M `samu-operacional` sincronizado, mas o log do backend nao
    registra nenhuma chamada `ContactsSigsSearchService` (nem falha nem breaker): o fallback nao
    chegou a disparar.
    Diagnostico 13/10/2026 14:50: checkbox OK (`glaucia@teste.com` com `sigs_search_enabled=t`); M2M
    OK (token 150 ms; mapeamento `displayName`/`nome`/`cpf` confere). As buscas do teste nunca
    passaram pelo fallback: as de 12:27/13:50 UTC rodaram no backend antigo (antes do deploy das
    16:25 UTC) e as de 17:40 ("Jose silva") tiveram 2 resultados locais. "Hugo Cesar Junqueira" nao
    existe no SIGS (nenhuma variante). **Defeito real:** `op=contains` sem acerto leva 2,2–2,7 s
    no SIGS (varredura), estourando o timeout de 2500 ms justamente no caso do fallback (base local
    vazia) -> `null` (lista vazia) e conta falha no breaker; `op=starts` responde em ~0,2 s.
    Correcao: `starts` primeiro dentro do timeout e `contains` so se vier vazio e houver orcamento,
    sem contar "0 itens" como falha. Novo aceite com nome presente no SIGS e ausente na base local.
    Correcao entregue 13/10/2026: `ContactsSigsSearchService` faz `op=starts` (2500 ms) e, se vazio e
    restarem >= 800 ms, `op=contains` com o orcamento restante; falha/timeout do `contains` devolve
    vazio sem contar no breaker. Spec +3 casos; jest `src/contacts` 43/43; tsc limpo. Aceite
    (deploy + APK) adiado para o fechamento da F2.S2 por decisao do PO: **PEND-20261013-001**.



### F2.S2 - Onda 1 - Seguranca e vida

- [x] **F2.S2** Seguranca e vida
  Aceite PO 15/10/2026 14:49: deploy-s1 no servidor e aceite manual com o APK novo: P1..P7 OK.
  Correcoes pontuais de baixo risco de regressao e impacto maximo: deixar de recusar acionamento por
  desvio de relogio, fechar a exposicao publica do audio ambiente da vitima, eliminar Host Header
  Injection, validar o arquivo recebido, persistir o audio fora do ciclo de vida do container e impedir
  que conta inativa acione o SAMU municipal.
  Aceite: nenhum caminho de `create()` ou `createSubEvent()` retorna erro por relogio; audio inacessivel
  sem token com vinculo; `BASE_URL` obrigatoria em producao; upload de `.svg` ou `.html` rejeitado com
  415; audio sobrevive a `docker compose up --build`; titular PENDING, REJECTED ou INACTIVE recebe 403.
  Inclui no teste de fechamento da F2.S2 o aceite da busca SIGS da F2.S1.P5 (**PEND-20261013-001**).
  Estado 14/10: P1–P7 com codigo commitado (jest 225/225 na VM067). F2.S2 fica `[~]` ate o servidor:
  `scripts/deploy-s1-auditoria.sh` (migrations, jest, up, aceites automatizados; `F2_S2_STRESS=1` para os
  50 acionamentos simultaneos da P7) e, depois, aceite manual com o APK novo (build no WSL: P2 audio
  com token, P1/P6 mensagens, PEND-20261013-001).
  Detalhe: `[anexos/F2_S2_seguranca_vida-01_10_26.md](./anexos/F2_S2_seguranca_vida-01_10_26.md)`
  - [x] **F2.S2.P1** Nunca recusar por relogio (SUG-001)
    <!-- glpi: plan_start="2026-10-14 06:50:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 06:50:00" real_end="2026-10-14 07:20:00" temporal_source="manual" -->
    Criterio: `capturedAt` clampado ao horario do servidor; `capturedAtDeviceRaw` e `clockSkewS`
    persistidos; auditoria `clock_skew_detected`; remocao das duas guardas que lancam excecao.
    Entrega: `clock-skew.util.ts` (`resolveCapturedAt`, nunca lanca; ilegivel/ausente -> servidor);
    migration `20261014090000_s1p1_clock_skew`; `create()` e `createSubEvent()` sem as guardas, com
    auditoria best-effort `clock_skew_detected`; DTOs com `capturedAt` opcional (`@IsDateString`
    recusava "abc" com 400 antes do servico); `clockSkewS` no select e badge "Horario do aparelho
    desajustado" na sidebar ao vivo do painel (o `PainelEventos.tsx` do anexo nao existe);
    `CLOCK_SKEW_TOLERANCE_S` no compose e `.env.example`. NTP: host VM067 `NTPSynchronized=yes`
    (containers herdam o relogio do kernel). Jest `src/panic-events` 21/21; tsc backend e web limpos
    (web: so erros pre-existentes de Storybook ausente localmente).
  - [x] **F2.S2.P2** Audio autenticado (SUG-002)
    <!-- glpi: plan_start="2026-10-14 07:20:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 07:20:00" real_end="2026-10-14 07:55:00" temporal_source="manual" -->
    Criterio: `/uploads` fora do servir estatico; `GET /panic-events/:id/audio` com verificacao de
    vinculo (titular, contato ATIVO, cuidador do HEALTH, staff, SAMU M2M); cada escuta em `AuditLog`.
    Entrega: `main.ts` sem `useStaticAssets('/uploads')`; `PanicAudioService` (vinculo; sem vinculo =
    404; `basename` contra path traversal; auditoria `panic_audio_listened`, M2M auditado no titular
    pois `AuditLog.userId` e FK de `User`); `GET /panic-events/:id/audio` com `no-store` e `nosniff`.
    Banco guarda `audioFilename`; `audioUrl` passa a ser o caminho relativo da API (sem host, fecha a
    parte de audio da F2.S2.P3). Migration `20261014100000_s1p2_audio_filename` com backfill dos eventos
    antigos. Clientes: web toca via `ApiClient.requestBlob` (token no header) e o APK via
    `authenticatedAudioSource` (`expo-av` com `headers`) em `received/[id]` e `history/[id]`. APKs antigos
    deixam de tocar audio ate o APK novo (fechamento da F2.S2). Spec `panic-audio.service.spec.ts` (7
    casos); jest `src/panic-events` + e2e 36/36; tsc backend/web/mobile sem erro novo.
  - [x] **F2.S2.P3** Host Header Injection (SUG-003)
    <!-- glpi: plan_start="2026-10-14 07:55:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 07:55:00" real_end="2026-10-14 08:05:00" temporal_source="manual" -->
    Criterio: `BASE_URL` como unica fonte; boot falha em producao se ausente; `X-Forwarded-Host` ignorado.
    Entrega: `common/base-url.ts` (`resolveBaseUrl`: obrigatoria em producao, exige `http(s)://`);
    `main.ts` chama no boot e liga `trust proxy` 1 (nginx do frontend; nao estava no codigo apesar
    da F2.S1.P2). `buildAudioUrl` ja saiu na F2.S2.P2, entao nenhum codigo monta URL por cabecalho; spec
    varre o backend contra `x-forwarded-host`/`headers.host`. Compose repassa `BASE_URL` (padrao
    `https://api-panico.franca.sp.gov.br`); o `.env` do VM067 tem `http://localhost:3690` (vale so como
    trava de boot; ajustar para o dominio publico). Jest `src/common` 13/13; tsc limpo.
  - [x] **F2.S2.P4** Allowlist e MIME real (SUG-004)
    <!-- glpi: plan_start="2026-10-14 08:05:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 08:05:00" real_end="2026-10-14 08:20:00" temporal_source="manual" -->
    Criterio: extensao derivada do MIME validado; nome por UUID sem herdar nada do cliente; 415 para tipo
    nao suportado; limite de 15 MB mantido.
    Entrega: `audio-upload.config.ts` (allowlist; extensao do MIME; `panic-<uuid>.<ext>`; 15 MB) e
    `audio-magic.util.ts` (ftyp, OggS, RIFF/WAVE, WebM, ID3, frame MP3/ADTS). Allowlist inclui
    `audio/m4a`, que e o MIME que o APK envia (`(tabs)/index.tsx`) e nao constava no anexo, e
    `audio/3gpp`. `PATCH /:id/audio`: MIME fora da lista ou assinatura invalida -> 415 e arquivo
    apagado. `POST` de acionamento: pelo principio da onda o socorro nunca e recusado; audio invalido
    e descartado (arquivo apagado, log) e o evento e criado sem audio. Limite de 15 MB segue 413 pelo
    multer nos dois. Spec `audio-upload.spec.ts` (5 casos); jest `src/panic-events` + e2e 41/41.
  - [x] **F2.S2.P5** Volume Docker para uploads (SUG-014)
    <!-- glpi: plan_start="2026-10-14 08:20:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 08:20:00" real_end="2026-10-14 08:35:00" temporal_source="manual" -->
    Criterio: volume nomeado em `docker-compose.yml`; teste de restart preservando o arquivo; politica de
    retencao documentada.
    Entrega: diagnostico mostrou que o compose ja montava o volume nomeado `backend_uploads:/app/uploads`
    e o `WORKDIR` da imagem e `/app`, ou seja, os audios ja persistiam (premissa "efemero" da SUG-014
    mitigada). Para nao orfanar os audios existentes, o diretorio foi fixado explicitamente nesse
    volume: `PANIC_AUDIO_DIR=/app/uploads/panic-audio` no compose (em vez de criar `/data/panic-audio`).
    Politica de retencao (LGPD): `AUDIO_RETENTION_DAYS` (padrao 365) em compose e `.env.example`;
    `AudioRetentionWorkerService` verifica a cada 6 h, apaga o arquivo, zera `audioFilename`/`audioUrl`
    e audita `panic_audio_purged` no titular do evento (FK de `AuditLog.userId`); lotes de 200; nao
    roda em `NODE_ENV=test`. Spec `audio-retention.worker.spec.ts` (3 casos); jest 44/44. Teste de
    restart preservando arquivo: no fechamento da F2.S2, no servidor (script de deploy).
  - [x] **F2.S2.P6** accountStatus no acionamento (SUG-029)
    <!-- glpi: plan_start="2026-10-14 08:35:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 08:35:00" real_end="2026-10-14 08:55:00" temporal_source="manual" -->
    Criterio: `canTriggerOwnAlert` exige ACTIVE; `JwtAuthGuard` valida status globalmente; refresh tokens
    revogados ao desativar ou rejeitar conta.
    Entrega: `profile.ts` ganha `accountStatus` e `isActive()`; `canTriggerOwnAlert` = titular ATIVO
    (status ausente = nao ativo, entao quem chama seleciona `accountStatus`: `create()` e
    `userCadastroSelect` do SOS SAMU). Titular PENDING recebe 403 "Cadastro em analise. Em emergencia,
    ligue 190 (Policia) ou 192 (SAMU)." `JwtAuthGuard.canActivate` responde 403 para conta de pessoa
    fora de ACTIVE (token M2M `typ:'service'` isento). Nota: `validateJwt` ja recusava (401) contas
    PENDING/REJECTED/INACTIVE a cada requisicao; o guard vira a segunda camada explicita. Refresh tokens
    apagados em `updateAccountStatus` e `update` quando o status vai para REJECTED ou INACTIVE.
    Specs: matriz de perfis (+3), guard (+5), acionamento PENDING/REJECTED/INACTIVE (+3); jest 217/217.
  - [x] **F2.S2.P7** publicCode atomico (SUG-030)
    <!-- glpi: plan_start="2026-10-14 08:55:00" plan_end="2026-10-14 18:00:00" real_start="2026-10-14 08:55:00" real_end="2026-10-14 09:25:00" temporal_source="manual" -->
    Criterio: tabela `panic_code_counter` com UPSERT atomico; retry em `P2002` na criacao; fallback
    irrecusavel; teste de 50 acionamentos simultaneos sem 500 e sem duplicata.
    Entrega: migracao `20261014110000_s1p7_panic_code_counter` (tabela + semente pelo maior codigo ja
    emitido por dia, para o dia do deploy nao colidir; validada em leitura no banco: 261013 -> 2) e
    model `PanicCodeCounter`. `allocatePublicCode` (count + findUnique, TOCTOU) substituido por
    `createWithPublicCode`: `INSERT ... ON CONFLICT DO UPDATE ... RETURNING seq`; seq > 9999, contador
    indisponivel ou `P2002` -> codigo de contingencia `AAMMDD` + `X` + 4 base36 aleatorios (3
    tentativas); ultima barreira grava o evento com `publicCode = null` (nunca perde o alerta). Erro que
    nao e colisao continua propagando. Web: painel marca "(contingencia)" (sem digito verificador).
    `publicCode` ja era `@unique`. Spec `panic-public-code.spec.ts` (8 casos); jest 225/225. Teste de
    50 acionamentos simultaneos: no servidor, no fechamento da S1.



### F2.S3 - Onda 2 - Integridade do alerta

- [x] **F2.S3** Integridade do alerta
  Aceite PO 15/10/2026 14:49: P3 (sala em IMPORTADO) e P7 (SSE multi-replica) OK; com o aceite de
  15/10 (P1, P2, P4, P5, P6) e P8 fechado (medicao Xiaomi em PEND-20261015-002), F2.S3 concluida.
  Corrigir a cadeia logica que hoje pode marcar um evento como atendido sem que ninguem o atenda: separar
  visualizacao de reconhecimento, tratar `REJECTED`, dizer a verdade a vitima sobre a entrega das
  notificacoes, impedir que a importacao pelo SAMU silencie a sala, preservar a coordenada de origem do
  acionamento e ativar o worker de escalonamento por SLA que a modelagem ja preve.
  Aceite: abrir a tela nao altera `status`; `REJECTED` sem outro reconhecimento devolve o evento a OPEN e
  escala; `getNotificationStatus` reflete `panicNotificationLog`; sala escrevivel em IMPORTADO; campos
  `trigger*` imutaveis; alerta sem reconhecimento em 60 s escala ao operador; **F2.S3.P8** fecha hotfix de
  mic + guia Xiaomi/Poco (alarme com app morto — fatia absorvida do plano OEM).
  Detalhe: `[anexos/F2_S3_integridade_alerta-01_10_26.md](./anexos/F2_S3_integridade_alerta-01_10_26.md)` ·
  OEM F2.S3.P8: `[anexos/OEM_alarme_background-14_10_26.md](./anexos/OEM_alarme_background-14_10_26.md)`
  Estado 15/10: P1–P7 `[x]` (codigo, jest 263/263); P8 `[~]`. Fecha `[x]` apos
  `scripts/deploy-s2-auditoria.sh` no servidor, APK do WSL e baseline Poco F5. SLA do contato = config
  do painel (90 s PANIC / 180 s HEALTH), nao 60 s. Sessao:
  [SESSAO_2026-10-15_s2_integridade_alerta_codigo.md](../geral/SESSAO_2026-10-15_s2_integridade_alerta_codigo.md).
  Aceite 15/10 (deploy-s2 ok no servidor; APK no Poco F5): P1, P2, P4, P5, P6 OK; P3 e P7 sem teste
  ainda (SAMU e queda de rede do painel); P8 falhou: alarme nao toca com app fechado (ver P8).
  - [x] **F2.S3.P1** Visualizar != reconhecer (SUG-025)
    <!-- glpi: plan_start="2026-10-15 08:02:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:02:00" real_end="2026-10-15 08:05:00" temporal_source="manual" -->
    Criterio: `markAsRead` nao toca `status`, grava `firstViewedAt`; `acknowledgeAlert` e autoridade unica
    sobre ACKNOWLEDGED; `REJECTED` sem outro ack rebaixa para OPEN e escala ao operador.
    Entrega: migration `20261015090000_s2p1_first_viewed` (`first_viewed_at`, `first_viewed_by_id`,
    `recognized_by_id`; backfill da primeira leitura). `markAsRead` grava so a visualizacao; push ao
    titular diz "visualizou" (nao "reconheceu"). `acknowledgeAlert` grava `recognizedById`, audita
    (`panic_event_acknowledged_by_contact` / `_rejected_by_contact`, faltava) e, na recusa sem outro
    contato reconhecendo, devolve a OPEN e registra `panicEscalationLog` `ALL_CONTACTS_REJECTED`
    (`READY_FOR_FALLBACK`). Reconhecimento do operador (`acknowledgeByAdmin` grava `recognizedById`)
    nao e desfeito por recusa de contato; eventos legados sem autor voltam a OPEN. Mesmo defeito nos
    workers: SLA parava com qualquer leitura e lembrete push parava para quem so abriu a tela; agora
    SLA para so com ACK declarado e lembrete para so com resposta (ACK ou recusa). APK: abrir a tela
    registra visualizacao; botoes "Estou indo ajudar" / "Nao posso atender agora" (antes "Confirmar que
    estou ciente" marcava ACKNOWLEDGED). Painel: "Visualizado hh:mm · NAO RECONHECIDO" / "Reconhecido
    hh:mm" na sidebar ao vivo (o `PainelEventos.tsx` do anexo nao existe). Spec
    `panic-ack-semantics.spec.ts` (7 casos); jest 232/232; tsc backend/web/mobile sem erro novo.
  - [x] **F2.S3.P2** getNotificationStatus honesto (SUG-026)
    <!-- glpi: plan_start="2026-10-15 08:05:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:05:00" real_end="2026-10-15 08:08:00" temporal_source="manual" -->
    Criterio: `received: true` literal removido; `deliveryStatus` derivado dos logs; UI mostra falha por
    canal e orienta ligar 190 ou 192.
    Entrega: `notification-delivery.util.ts` (`deriveContactDelivery`): casa logs por `targetContactId`
    (SMS/TOKEN_LOOKUP) **ou** `targetUserId` (push grava so o usuario); push conta com `success` (o
    worker de recibos reescreve em erro); leitura confirmada prova entrega; sem tentativa = PENDING.
    `getNotificationStatus` devolve `deliveryStatus`, `channels {sms,push}`, `failureReason`, `answer`
    (ACK/recusa do contato) e mantem `received` para APKs antigos, agora = DELIVERED. APK
    (`lib/delivery-status.ts`): "Avisado por app e SMS" / "Enviando aviso..." / "Nao conseguimos avisar
    X" (vermelho) no status do acionamento, historico e contatos; se ninguem foi avisado, botao "LIGAR
    190 AGORA" (192 em HEALTH; modo discreto: "Falar com o atendimento"). Spec
    `notification-delivery.spec.ts` (7 casos); `npm run test:libs` 12/12; tsc sem erro novo.
  - [x] **F2.S3.P3** IMPORTADO nao fecha a sala (SUG-027)
    <!-- glpi: plan_start="2026-10-15 08:08:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:08:00" real_end="2026-10-15 08:09:38" temporal_source="manual" -->
    Criterio: eixo `samuStatus` separado de `status`; `canWriteRoom` aceita IN_PROGRESS; `listRooms`
    ajustado; `markImportedBySamu` nunca rebaixa ACKNOWLEDGED.
    Entrega: migration `20261015100000_s2p3_samu_status` (coluna `samu_status` TEXT; backfill
    IMPORTADO -> ACKNOWLEDGED/CLOSED + `samu_status=IMPORTED`; producao tinha 0 eventos IMPORTADO).
    `ROOM_ACTIVE_STATUSES` (OPEN/ACKNOWLEDGED/IN_PROGRESS) em `canWriteRoom` e nos dois filtros de
    `listRooms`. `markImportedBySamu` grava so `samuStatus` + protocolo; OPEN sobe para ACKNOWLEDGED;
    nunca escreve `status` IMPORTADO. Recusa de contato nao reabre evento ja importado pelo SAMU.
    Spec `panic-samu-import.spec.ts` (3 casos). Janela pos-fechamento (SUG-013) fica fora deste P.
  - [x] **F2.S3.P4** Imutabilidade da origem (SUG-031)
    <!-- glpi: plan_start="2026-10-15 08:10:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:10:00" real_end="2026-10-15 08:11:30" temporal_source="manual" -->
    Criterio: `triggerLatitude`, `triggerLongitude`, `triggerCapturedAt` e `triggerAddress*` nunca
    atualizados; `last*` para posicao corrente; endereco de origem preservado.
    Entrega: migration `20261015110000_s2p4_trigger_origin` (8 colunas `trigger_*`, gravadas so no
    `create`). Decisao: os campos de topo (`latitude`, `longitude`, `capturedAt`, `address*`) **sao** a
    posicao corrente (papel do `last*`), para nao quebrar APK e painel. **Bug achado:** `locationTrail`
    e Json e `{ push: [...] }` do Prisma gravava o objeto, substituindo o rastro pelo ultimo ponto (47
    eventos em producao). Agora o ponto e anexado com `jsonb ||` atomico (`$executeRaw`); a migration
    converte `{"push":[...]}` em array (pontos anteriores perdidos nao voltam). Backfill da origem:
    `sub_event=0` copia o topo; rastreados usam a auditoria `*_event_created` (5 de 47); sem prova
    fica NULL (nao inventar origem). Dry-run com ROLLBACK no banco: 47 rastros reparados, 347 origens.
    Painel: linha "Origem" no mapa quando a vitima se deslocou. Spec +2 casos; tsc ok.
  - [x] **F2.S3.P5** Auditoria e coerencia fisica no rastreio (SUG-037)
    <!-- glpi: plan_start="2026-10-15 08:11:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:11:00" real_end="2026-10-15 08:13:09" temporal_source="manual" -->
    Criterio: `createSubEvent` chama `auditService`; ponto com velocidade implicita acima de 200 km/h
    gravado com flag `suspect` e sinalizado no painel.
    Entrega: `geo-coherence.util.ts` (haversine + `assessCoherence`, limite `TRACK_MAX_SPEED_KMH`
    padrao 200). Ponto do rastro leva `accuracyM`, `speedKmh`, `suspect`; nunca descartado.
    `createSubEvent` audita `panic_event_location_updated` (best-effort) com ponto, velocidade e
    `clockSkewS`. Painel: ponto suspeito fica fora da linha do mapa e a janela mostra "N ponto(s)
    suspeito(s)". Spec `geo-coherence.spec.ts` (5 casos); jest 249/249; tsc backend/web ok.
  - [x] **F2.S3.P6** Worker de escalonamento SLA (SUG-039)
    <!-- glpi: plan_start="2026-10-15 08:13:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:13:00" real_end="2026-10-15 08:15:05" temporal_source="manual" -->
    Criterio: cron a cada 15 s; backoff exponencial; escalonamento contato -> operador -> 192;
    `panicEscalationLog` alimentado com `stage` e `slaSeconds`.
    Entrega: o worker existente (`panic-escalation.worker.ts`) ganhou a escada; regras puras em
    `escalation-policy.ts`. Varredura padrao 15 s (`PANIC_ESCALATION_POLL_MS`). Estagios (canal
    `ESCALATION`): no SLA do contato (painel: 90 s PANIC / 180 s HEALTH) SMS aos contatos (`SLA_DUE`,
    como antes) + `OPERATOR_ALARM` (push aos OPERADOR ativos do servico; sem aparelho = SKIPPED, painel
    segue); em `SLA_OPERATOR_ACK_S` (180 s) `EMERGENCY_NUMBER`: push "ligue 190" (PANIC) / "192" (HEALTH)
    aos contatos que nao recusaram e texto neutro ao titular (agressor pode ver a tela). Falha grava
    FAILED e retenta com 2*2^n s ate 5 vezes. Eventos com mais de `ESCALATION_MAX_AGE_S` (1 h) nao
    escalam (os 49 OPEN de teste do F2.S2 nao disparam). Corrigido de quebra: a ligacao de voz so era
    avaliada no mesmo ciclo do `SLA_DUE` e nunca disparava depois. `sendEntries` devolve quantas
    mensagens o Expo aceitou. Spec `escalation-policy.spec.ts` (9 casos).
  - [x] **F2.S3.P7** SSE multi-replica (SUG-009)
    <!-- glpi: plan_start="2026-10-15 08:15:00" plan_end="2026-10-15 18:00:00" real_start="2026-10-15 08:15:00" real_end="2026-10-15 08:17:39" temporal_source="manual" -->
    Criterio: barramento `LISTEN/NOTIFY` do PostgreSQL ou Redis Pub/Sub; `Last-Event-ID`; polling de
    reconciliacao de 30 s no painel.
    Entrega: barramento no PostgreSQL por **outbox** (`live_event_outbox`, migration
    `20261015120000_s2p7_live_event_outbox`) em vez de LISTEN/NOTIFY: o backend nao tem o driver `pg`
    e o Prisma nao faz LISTEN; a outbox da replay de graca. `LiveEventBusService`: `publish` grava e
    emite local na hora (outbox fora = so local, nunca perde); outras replicas leem por polling de 1 s
    (`LIVE_BUS_POLL_MS`, janela de 30 s com dedupe, cobre commit fora de ordem); `id` bigserial = SSE
    `id` = `Last-Event-ID` global (header ou `?lastEventId=`, pois o painel recria o EventSource);
    retencao 10 min (`LIVE_BUS_RETENTION_S`), purga a cada 60 s. Painel (mapa ao vivo e eventos):
    guarda o ultimo id, reenvia na reconexao, reconcilia `GET /panic-events/admin?limit=50` a cada 30 s
    (so alarma OPEN desconhecido com ate 10 min). **Seguranca:** `GET /panic-events/stream` aceitava
    qualquer usuario autenticado (titular via todos os eventos com CPF); agora `@Roles('OPERADOR',
    'ADMIN_MASTER')` + `events:read` (APK nao usa o stream). SQL validado no banco com ROLLBACK.
    Spec `live-event-bus.spec.ts` (5 casos); jest 263/263; tsc backend/web ok.
  - [x] **F2.S3.P8** Hotfix mic + Guia Xiaomi (alarme do contato com app morto)
    Decisao PO 14/10/2026: **B parcial** — absorver F2.S1 + Guia Xiaomi aqui; restante OEM fica na Linha 6
    concorrente [`protecao_oem_alarme_background-14_10_26-11_51.md`](./protecao_oem_alarme_background-14_10_26-11_51.md).
    Aceite: (1) `requestMicrophonePermission` com `denied` retorna `false` e alerta; (2) bootstrap de
    background sem unhandled rejection; (3) baseline Poco F5 documentada no anexo OEM; (4) tela/guia
    Xiaomi-Poco com passos (autostart, bateria sem restricao, FSI, notificacoes), botao Abrir
    configuracao (fallback detalhes do app), "Ja fiz" nos passos nao verificaveis, botao Testar
    protecao minimo; camuflagem respeitada; (5) APK vitaguard com o guia instalavel.
    Atomos (nao viram ProjectTask):
    - [x] mic — `lib/permission-result.ts` (`isPermissionGranted`: `granted === true || status === 'granted'`)
      usado em `permissions.ts` e `alert-permissions.ts`; teste `npm run test:libs` (denied -> false)
    - [x] catch — `.catch` com `console.warn` nos tres bootstraps de `register-panic-background.ts`
    - [x] baseline — roteiro e tabela no anexo OEM; medicao movida para **PEND-20261015-002** (decisao PO 15/10)
    - [x] guia — tela `app/device-protection.tsx` (link em Permissoes de alerta): perfis
      `lib/oem-profiles.ts` (xiaomi/generico, estado OK/FALTA/NAO_VERIFICAVEL, falha nativa nunca vira
      OK), "Abrir configuracao" via `OverlayPermission.openOemSettings` (candidatos MIUI + fallback
      detalhes do app), "Ja fiz" nos nao verificaveis, "Testar protecao" (alarme local 20 s no canal de
      emergencia; texto neutro no modo discreto). `npm run test:libs` 9/9; tsc mobile sem erro novo
    - [x] APK vitaguard com o guia — instalado no Poco F5 em 15/10
    - [ ] **bloqueio achado no aceite 15/10:** `DeviceToken` vazia no sistema inteiro. Ultimo push Expo
      enviado em 01/07/2026; desde entao 127 acionamentos sairam so por SMS
      (`contact_user_without_device_token`). O `Device` do Poco (2.25, `23049PCD8G`) sincroniza, mas
      `registerPushTokenIfPossible` nunca grava token (erro engolido em `console.warn`). Suspeita
      principal: assinatura de release adotada em 03/07 (`with-android-release-signing.js`) com SHA-1
      nao autorizado no Firebase/chave Android (`vitaguard-franca`); alternativas: `POST /device-tokens`
      rejeitado ou permissao de notificacao. Sem token nao ha push, logo nenhum ajuste OEM faz tocar
      com app morto. Proximo: logcat `[Push]`/Firebase no Poco, corrigir causa, tornar a falha visivel
      na tela Protecao do aparelho, depois medir a baseline.
      **Causa confirmada 15/10 10:05:** logcat do Poco `FIS_AUTH_ERROR`; teste direto no
      Firebase Installations com a chave do `google-services.json` -> 403
      `API_KEY_HTTP_REFERRER_BLOCKED` (com e sem SHA-1): a chave Android do Firebase esta restrita a
      sites. Nao e assinatura. Correcao no GCP (restricao = Apps Android ou Nenhuma), sem rebuild.
      Alerta registrado em `docs/05_progresso/infra/GCP_VITAGUARD_FRANCA_CHAVES.md`.
      **Push restaurado 15/10 10:59:** chave Android restrita a Apps Android (FC:97 + 71:F3); a chave
      do servidor (`xaAo`, editada por engano) voltou para IP `170.231.100.200` + Directions/Geocoding.
      Tokens de hugojunqueira e glaucia registrados; 8 acionamentos com `EXPO_RESPONSE` recibo `ok`
      (FCM aceitou) e `EXPO_ESCALATION` (F2.S3.P6) disparado. Alarme ainda so com app ativo: agora e
      a camada OEM (MIUI encerra o app ao arrastar dos recentes) — medir com logcat `c2dm`/`CANCELLED`.
      Resposta por SMS ("Estou indo...") **nao existe** no sistema: o SMS e so de ida ("Abra o app"),
      sem webhook de entrada Twilio. Funcionalidade nova, fora da F2.S3 (decisao do PO).
      **Fechamento 15/10 (PO):** hotfix, guia e push restaurado entregues; alarme com app fechado no Xiaomi
      segue em **PEND-20261015-002**; resposta por SMS em **PEND-20261015-001**. Proxima linha: F2.S4 e F2.S5,
      pausa antes de F1.S1 para rebuild completo e testes.
    Detalhe: [`anexos/OEM_alarme_background-14_10_26.md`](./anexos/OEM_alarme_background-14_10_26.md)
    <!-- glpi-legacy: was="S2.P8" -->
    <!-- glpi: code="F2.S3.P8" plan_start="2026-10-14 12:39" plan_end="2026-10-17 18:00" -->



### F2.S4 - Onda 3 - Governanca, privacidade e LGPD

- [x] **F2.S4** Governanca, privacidade e LGPD
  Aceite 15/10/2026 14:42: `deploy-s3s4-auditoria.sh` no servidor sem falhas (20 checagens OK) e teste manual
  do PO com APK novo e painel: P1..P5 operacionais.
  Fechar o vazamento retroativo de historico e de dado sensivel para contatos recem-vinculados, instituir
  trilha de aprovacao de conta, destravar o cadastro assistido de pessoas sem e-mail ou CPF, e
  instrumentar consentimento, retencao e auditoria com origem - insumos diretos do RIPD.
  Aceite: contato acessa somente eventos posteriores ao aceite do vinculo; `cpf` e `email` fora do payload
  destinado a contato; conta nova nasce PENDING com `approvedById`; campos de consentimento populados;
  expurgo automatizado de `ContactSearchLog`.
  Detalhe: `[anexos/F2_S4_governanca_lgpd-01_10_26.md](./anexos/F2_S4_governanca_lgpd-01_10_26.md)`
  - [x] **F2.S4.P1** Historico anterior ao vinculo (SUG-028)
    Criterio: filtro `createdAt >= acceptedAt`; `contactFacingSelect` sem `cpf` e sem `email`; paginacao.
    Entregue 15/10: `contactFacingSelect` (user id/name/phone) em lista, detalhe e cuidador;
    `findContactReceived` filtra por vinculo `createdAt >= acceptedAt ?? createdAt` (RN-041, `contactAccessSince`);
    `findReceivedOne` (e co-contatos) responde 404 a evento anterior ao aceite; `GET /panic-events/received`
    com `?limit=` (50, teto 100) e `?before=ISO`, resposta segue array (APK antigo compativel).
    Banco: 5 vinculos ATIVO, todos com `accepted_at`. Spec `received-history.spec.ts` (6 casos).
    <!-- glpi-legacy: was="S3.P1" -->
    <!-- glpi: code="F2.S4.P1" plan_start="2026-10-15 11:25" plan_end="2026-10-15 11:28" -->
  - [x] **F2.S4.P2** Default PENDING e trilha de aprovacao (SUG-007)
    Criterio: `accountStatus @default(PENDING)`; `approvedById` e `approvedAt`; ACTIVE apenas por
    ASSISTED_PANEL ou aprovacao de staff.
    Entregue 15/10: `@default(PENDING)` + `approvedById` (FK SetNull), `approvedAt`, `rejectedReason`
    (migration `20261015130000_s3p2_account_approval`; legado: ultima `APPROVE_USER` do AuditLog preenche a
    trilha, 2 de 21 contas). `initialAccountStatus`: ACTIVE so com ator staff (ASSISTED_PANEL); sem staff
    sempre PENDING. `/auth/register` deixa de ativar por `registrationSource=OPEN_APP` (furo: qualquer um
    pulava a moderacao); so a politica `autoApprovePanicSignup` (PO) ativa, auditada `account_auto_approved`.
    `PATCH /users/:id/status` aceita `rejectedReason`. Cuidador assistido grava aprovador.
    Spec `account-approval.spec.ts` (7 casos); jest 276/276; SQL validado com ROLLBACK.
    <!-- glpi-legacy: was="S3.P2" -->
    <!-- glpi: code="F2.S4.P2" plan_start="2026-10-15 11:29" plan_end="2026-10-15 11:30" -->
  - [x] **F2.S4.P3** email e cpf opcionais (SUG-012)
    Criterio: campos `String?` com unicidade parcial `WHERE ... IS NOT NULL`; `phone` como identificador
    alternativo; CPF exigido so para TITULAR.
    Entregue 15/10: `email`/`cpf` `String?` (UNIQUE do Postgres aceita varios NULL) + `user_email_lower_uk`
    (lower(email) parcial), CHECK `user_titular_cpf_ck` e `user_email_or_phone_ck` (migration
    `20261015140000_s3p3_optional_email_cpf`; banco atual: todos com e-mail e CPF, sem violacao).
    `auth/identity.ts`: `assertMinimumIdentity` (TITULAR exige CPF; todos exigem e-mail ou celular),
    `findUserByLoginIdentifier` (login e recuperacao por e-mail, CPF ou telefone; telefone compartilhado
    nao autentica). DTOs register/users/cuidador com e-mail e CPF opcionais. Web: listas null-safe, login
    "E-mail, CPF ou telefone"; APK: campo de login "E-mail, CPF ou celular" (vale no proximo APK).
    Spec `identity.spec.ts` (7 casos); jest 283/283; tsc backend/web ok; SQL validado com ROLLBACK.
    <!-- glpi-legacy: was="S3.P3" -->
    <!-- glpi: code="F2.S4.P3" plan_start="2026-10-15 11:31" plan_end="2026-10-15 11:34" -->
  - [x] **F2.S4.P4** Consentimento e retencao (SUG-022/023)
    Criterio: `consentVersion`, `consentAt`, `consentIp`, `dataRetentionUntil`, `anonymizedAt`; job de
    expurgo de `ContactSearchLog` e de audios vencidos.
    Entregue 15/10: `consentVersion`, `consentAt`, `consentIp`, `dataRetentionUntil`, `anonymizedAt` em User
    (migration `20261015150000_s3p4_consent_retention`). Login e cadastro aceitam `consentVersion`; o APK
    envia `TERMS_VERSION='2026-10'` (checkbox ja existente) e o servidor grava versao, data e IP
    (`privacy/consent.ts`, `common/request-origin.ts`); mesma versao nao regrava. `PrivacyModule` com
    `DataRetentionWorkerService`: expurgo de `ContactSearchLog` apos `SEARCH_LOG_RETENTION_DAYS` (90) a cada
    6 h; audio vencido segue no `AudioRetentionWorkerService` (F2.S2.P5). `dataRetentionUntil`/`anonymizedAt`
    ficam como marcos para o processo de anonimizacao do RIPD (sem job ainda). Banco: 8 buscas, 0 vencidas.
    Spec `privacy.spec.ts` (5 casos); jest 288/288; SQL validado com ROLLBACK.
    <!-- glpi-legacy: was="S3.P4" -->
    <!-- glpi: code="F2.S4.P4" plan_start="2026-10-15 11:34" plan_end="2026-10-15 11:36" -->
  - [x] **F2.S4.P5** Auditoria com origem (SUG-024)
    Criterio: `ip`, `userAgent` e `requestId` em `AuditLog`, propagados do middleware.
    Entregue 15/10: `AuditLog.ip`, `userAgent`, `requestId` (+ indice; migration `20261015160000_s3p5_audit_origin`).
    `common/request-context.ts` (AsyncLocalStorage) aberto pelo `requestIdMiddleware` existente (x-request-id
    truncado em 100); `auditOrigin()` em `AuditService.create` e nas 11 escritas diretas (contatos, auth,
    recuperacao). Workers gravam sem origem. Contexto validado atraves do body-parser com 3 requisicoes
    concorrentes. Spec `audit-origin.spec.ts` (3 casos, inclui varredura das escritas); jest 291/291.
    <!-- glpi-legacy: was="S3.P5" -->
    <!-- glpi: code="F2.S4.P5" plan_start="2026-10-15 11:36" plan_end="2026-10-15 11:37" -->



### F2.S5 - Onda 4 - Coerencia codigo x documentacao

- [x] **F2.S5** Coerencia codigo x documentacao
  Aceite 15/10/2026 14:42: `deploy-s3s4-auditoria.sh` no servidor sem falhas e teste manual do PO:
  P1..P10 operacionais (inclui P7..P10, decisoes do PO de 15/10).
  Transformar as RN extraidas do codigo em fonte de verdade unica, reescrever a arquitetura para os 17
  dominios reais, padronizar nomenclatura e eliminar numeros magicos e tipos divergentes.
  Aceite: `DOMINIO_REGRAS_NEGOCIO.md` publicado e referenciado pelos testes; `ARQUITETURA.md` cobrindo
  salas, cuidadores, estacoes e SIGS; `recognizedAt` renomeado; `Station.service` como enum.
  Detalhe: `[anexos/F2_S5_coerencia_doc-01_10_26.md](./anexos/F2_S5_coerencia_doc-01_10_26.md)`
  - [x] **F2.S5.P1** Publicar DOMINIO_REGRAS_NEGOCIO.md
    Criterio: RN-001..RN-041 com arquivo e trecho de origem; revisado pelo professor Ricardo.
        - `docs/01_requisitos/DOMINIO_REGRAS_NEGOCIO.md`: RN-001..RN-041 por dominio, cada regra com origem no codigo, trecho e teste; RN-006 revisada por S4.P6.
        - Indice em `docs/01_requisitos/README.md`.
        <!-- glpi: code=F2.S5.P1 plan_start=2026-10-15T11:30 plan_end=2026-10-15T11:55 -->
  - [x] **F2.S5.P2** Reescrever ARQUITETURA.md
    Criterio: 17 dominios documentados, incluindo salas, cuidadores, estacoes, SIGS e app-releases.
        - `docs/02_arquitetura/ARQUITETURA.md` reescrito a partir do codigo: dominios do backend, diagrama de componentes, fluxo do alerta, seguranca, dados/retencao LGPD, web, mobile, deploy e lacunas conhecidas.
        - Ja reflete F2.S4 (aprovacao, identidade opcional, consentimento, origem na auditoria) e S4.P3..P6.
        <!-- glpi: code=F2.S5.P2 plan_start=2026-10-15T11:30 plan_end=2026-10-15T11:55 -->
  - [x] **F2.S5.P3** recognizedAt para acknowledgedAt (SUG-015)
    Criterio: migration com alias temporario; web e mobile atualizados; nenhuma referencia remanescente.
    Entregue 15/10: colunas `recognized_at`/`recognized_by_id` renomeadas para `acknowledged_at`/`acknowledged_by_id`
    (migration `20261015170000_s4p3_acknowledged_at`; 401 eventos, 128 reconhecidos preservados) + visao estreita
    temporaria `panic_event_recognized_compat` (so id e as 2 colunas, para SQL avulso; remover na F1.S1). Prisma,
    `panic-events.service.ts`, spec e web (`live-events-types.ts`, `group-live-events.ts`) usam `acknowledgedAt`;
    APK nao lia o campo. Nenhuma referencia remanescente ao campo (sobram so nomes de classe CSS de UI).
    <!-- glpi-legacy: was="S4.P3" -->
    <!-- glpi: code="F2.S5.P3" plan_start="2026-10-15 11:37" plan_end="2026-10-15 11:39" -->
  - [x] **F2.S5.P4** Constantes, enums e indices (SUG-016/017/020/021)
    Criterio: `PANIC_AUDIO_DURATION_S` em config; `Station.service` como enum; unicidade de
    `Device.deviceIdentifier` conferida; campo `source` no ponto de rastro.
    Entregue 15/10: `config/panic.config.ts` com `PANIC_AUDIO_DURATION_S` (30) e `HEALTH_AUDIO_DURATION_S` (45) por
    tipo de evento (fim do `?? 30`). `Station.service` vira enum proprio `StationService` (PANIC, HEALTH,
    ADMINISTRATIVE - o `UserService` nao tem ADMINISTRATIVE; migration `20261015180000_s4p4_station_service_enum`,
    4 estacoes convertidas). `Device @@unique([userId, deviceIdentifier])` conferido no schema e no banco.
    Sub-evento aceita `source` (LIVE/OFFLINE_SYNC/MANUAL) gravado no ponto do rastro; APK marca a fila offline
    como OFFLINE_SYNC. Ponto atrasado (capturedAt anterior a posicao corrente) entra no rastro mas **nao move**
    a posicao do evento (o operador nao corre para onde a vitima estava ha horas).
    Spec `trail-source.spec.ts` (4 casos); jest 295/295; SQL validado com ROLLBACK.
    <!-- glpi-legacy: was="S4.P4" -->
    <!-- glpi: code="F2.S5.P4" plan_start="2026-10-15 11:39" plan_end="2026-10-15 11:41" -->
  - [x] **F2.S5.P5** Separar criacao x upload de audio (SUG-019)
    Criterio: `POST /panic-events` em JSON e `POST /panic-events/:id/audio` em multipart; alerta criado
    antes do upload para nao depender de rede boa.
    Entregue 15/10: o APK ja criava o alerta em JSON e mandava o audio depois (PATCH), mas falha de upload
    perdia o audio (so console.warn). Agora: `POST /panic-events/:id/audio` (multipart, canonico) + PATCH
    mantido como alias legado; Swagger de `POST /panic-events` documenta so JSON (multipart segue aceito para
    APK antigo: nunca recusar alerta por formato). APK: `lib/panic-audio-queue.ts` (fila persistente,
    reenvio ao voltar a rede ou ao abrir o app, ate 8 tentativas) e upload via POST.
    Spec `audio-upload-route.spec.ts` (4 casos); jest 299/299; tsc mobile sem erro novo (14 preexistentes).
    <!-- glpi-legacy: was="S4.P5" -->
    <!-- glpi: code="F2.S5.P5" plan_start="2026-10-15 11:41" plan_end="2026-10-15 11:43" -->
  - [x] **F2.S5.P6** Decisao: cuidador pode acionar? (SUG-018)
    Criterio: decisao registrada; se afirmativa, modelar `triggeredByUserId` distinto de `userId`.
        - Decisao PO 15/10/2026: **sim**, cuidador vinculado aciona SAUDE e PANICO em nome do titular que cuida (RN-006 revisada).
        - `PanicEvent.triggered_by_user_id`/`triggered_by_role` (migration `20261015190000_s4p6_triggered_by`, backfill = dono); `user_id` segue sendo a vitima.
        - `POST /panic-events` aceita `onBehalfOfUserId`: exige cuidador ACTIVE + vinculo `caregiverHealthUser` + titular apto; nunca CAMOUFLAGE; perfil de saude do aparelho do cuidador ignorado.
        - Cuidador que acionou pode mandar sub-eventos/audio do evento; web mostra "Acionado por"; mobile: `CaregiverTriggerAlert` na aba SAMU do cuidador.
        - Spec `caregiver-trigger.spec.ts` (7 casos); jest 306/306.
        <!-- glpi: code=F2.S5.P6 plan_start=2026-10-15T11:40 plan_end=2026-10-15T11:50 -->

  - [x] **F2.S5.P7** Termos da API em PT-BR (RN-039)
    Criterio: decisao PO 15/10 — termos aceitos e regras em portugues brasileiro; ingles segue aceito por compatibilidade.
    - Glossarios em `common/termos-ptbr.ts` (tipo de evento, modo, risco, servico, resposta do contato) + decorator `TermoPtBr` antes do `@IsIn`: aceita PT-BR com ou sem acento, caixa, espaco ou hifen; ingles segue aceito; mensagem de erro lista os termos em portugues.
    - Aplicado em CreatePanicEvent, AcknowledgeAlert, SyncDevice, RequestSamuSos, Register, CreateUser, UpdateUser; servico de eventos usa os mesmos glossarios. RN-039 reescrita.
    - Spec `termos-ptbr.spec.ts` (ValidationPipe real); jest 311/311.
    <!-- glpi: code=F2.S5.P7 plan_start=2026-10-15T13:10 plan_end=2026-10-15T13:15 -->
  - [x] **F2.S5.P8** Consentimento especifico do audio (RN-014)
    Criterio: decisao PO 15/10 — gravar audio exige consentimento proprio, versionado e revogavel; sem ele o APK nao grava e o backend recusa o upload (o alerta nunca e recusado).
    - `User.audio_consent_version/at/ip/revoked_at` (migration `20261015200000_s4p8_audio_consent`); `PUT /auth/me/audio-consent` concede/revoga e audita `AUDIO_CONSENT_GRANTED/REVOKED`; versao `AUDIO_CONSENT_VERSION` (padrao `2026-10-audio`).
    - Sem consentimento: `POST|PATCH /panic-events/:id/audio` -> 403 e apaga o arquivo; audio multipart na criacao e descartado e o alerta segue (nunca recusa socorro).
    - APK: pergunta uma vez ao titular, interruptor no Perfil, nao liga microfone sem consentimento. APK antigo perde o audio ate o titular consentir no APK novo.
    - RN-014 reescrita; specs `audio-consent.spec.ts` + `audio-upload-route.spec.ts` (consentimento); jest 315/315; tsc mobile sem erro novo.
    <!-- glpi: code=F2.S5.P8 plan_start=2026-10-15T13:15 plan_end=2026-10-15T13:25 -->
  - [x] **F2.S5.P9** Operador encerra evento com aviso ao grupo
    Criterio: decisao PO 15/10 — operador encerra apos tentativa frustrada com titular, contatos e cuidadores do grupo, ou contato efetivo com qualquer um deles, ou 2 h sem atividade interativa; o encerramento envia SMS e e-mail ao grupo.
    - Tabela `panic_event_contact_attempt` (ATENDEU/NAO_ATENDEU por membro) + `PanicEvent.closed_by_id/close_reason/close_note/close_notified_at` (migration `20261015210000_s4p9_operator_close`, enums em PT-BR).
    - `GET /panic-events/:id/operator-close` (grupo = titular + contatos ATIVO + cuidadores, tentativas, ultima atividade, motivos liberados); `POST :id/contact-attempts`; `POST :id/operator-close` (TENTATIVA_FRUSTRADA | CONTATO_EFETIVO | INATIVIDADE) so OPERADOR/ADMIN_MASTER.
    - Inatividade = sem acionamento, rastro, sala, leitura ou resposta ha `operatorCloseInactivityMinutes` (padrao 120, Configuracoes). Encerramento avisa todo o grupo por SMS e e-mail (titular com texto neutro), audita e atualiza o painel ao vivo.
    - Painel: botao "Encerrar selecionado" + modal com o grupo, botoes Atendeu/Nao atendeu, motivo e observacao. RN-042 criada.
    - Spec `operator-close.spec.ts` (8 casos); jest 323/323; tsc web sem erro novo.
    <!-- glpi: code=F2.S5.P9 plan_start=2026-10-15T13:17 plan_end=2026-10-15T13:30 -->
  - [x] **F2.S5.P10** Configuracoes do painel no banco
    Criterio: decisao PO 15/10 — configuracoes do painel gravadas no banco (sobrevivem a rebuild), com autor e data da alteracao.
    - Tabelas `app_setting` (chave, valor, updated_at, updated_by_id) e `user_panel_preference` (alarme sonoro/visual por operador), migration `20261015220000_s4p10_app_settings_db`.
    - `ConfigAdminService` unico (`AdminConfigModule` global): cache do banco, releitura a cada 30 s (`APP_SETTINGS_REFRESH_MS`), semeia chaves faltantes; gravacao audita `app_settings_updated` (de/para) com autor; `GET /admin/config/history`; `GET/PUT /admin/config/me`.
    - Workers de escalonamento e de lembrete de push deixam de ler o arquivo do disco. Painel: alarme do operador lido/gravado no servidor; campo da janela de inatividade (F2.S5.P9).
    - Deploy copia o `app-settings.json` do conteiner em uso para `app_setting` antes da troca. Constatado: o arquivo em producao foi recriado com padroes no rebuild de 15/10.
    - Spec `config-db.spec.ts` (7 casos); jest 330/330; tsc web sem erro novo.
    <!-- glpi: code=F2.S5.P10 plan_start=2026-10-15T13:20 plan_end=2026-10-15T13:30 -->



### F1.S1 - Onda 5 - Manual de usuario segmentado

- [~] **F1.S1** Manual de usuario segmentado
  - inicio: 2026-11-26 09:00
  - fim: 2026-12-07 09:30
  - inicio_real: 2026-10-16
  - fim_real:
  Publicar cinco manuais (um por perfil) a partir de fonte unica Markdown em
  `docs/07_doc_academica/manuais/`, com saidas HTML (leitura principal) e PDF A4/A5, distribuidos por
  perfil: publicos (Portal de Download, Sobre, menu Ajuda, APK e PWA) e restrito (Operador, area
  autenticada), mais cartao A5 para o cadastro assistido. Publicados em fase de homologacao com clausula
  padrao e canal de feedback. Inclui fundacao de ajuda contextual (icones "?" nas telas criticas),
  alimentada pelos proprios manuais. Escreve apenas o comportamento real apos F2.S2-F2.S5 e as linhas
  concorrentes L9 (PWA) e L11 (niveis N1-N4), e declara o que ainda nao existe (PEND-20261015-001,
  PEND-20261015-002, PEND-20261118-003, PEND-F do anexo).
  Aceite: cinco manuais em Linguagem Simples, telas anotadas com dados ficticios e secao "Se nao funcionar"
  (190/192); clausula de homologacao em todo manual; cada afirmacao com fonte; nivel minimo declarado em
  cada secao condicionada (D31); build em um comando; `index.json` com versao e SHA-256; Operador
  inacessivel sem perfil; cartao A5 aprovado; 6 icones de ajuda funcionando no painel/PWA (e no APK apos
  o proximo build).
  Revisao 26/11/2026 (PO: 1A, 2A, 3A): organograma deduplicado e redatado; P15 (pacote de 16/10)
  formalizado; P17 (matriz de nivel e superficie) e P16 (visao de compatibilidade da F2.S5.P3)
  acrescentados; P8 so depois do aceite da L11 F4.S40. Revisao 26/11 07:15 (PO): D1-D30 recuperadas do
  `Estudo de criação dos manuais.md` (D15 e D18 abertas); P14 volta a ser o canal de feedback (D13) e a
  matriz passa a P17; boa conduta D34 aprovada e ampliada; audio de Saude 45 s editavel (D35, P18);
  autocadastro por nivel (D36, PEND-20261126-001). Cobertura total de ajuda contextual: pendencia futura.
  Ordem: P17 -> P6 -> P7 -> P18 -> P1 -> P3 -> P2 -> P4 -> P5 -> P8 -> P14 -> P9 -> P11 -> P12/P13 -> P16
  -> P10.
  Detalhe: `[anexos/F1_S1_manuais_usuario-01_10_26.md](./anexos/F1_S1_manuais_usuario-01_10_26.md)`
  <!-- glpi-legacy: was="S5" -->
    <!-- glpi: code="F1.S1" plan_start="2026-11-26 09:00" plan_end="2026-12-07 09:30" real_start="2026-10-16" -->
  - [x] **F1.S1.P15** Pacote piloto: modulo comum 0.3.0 e Guia do Contato 0.5.0
    Entregue 16/10/2026 fora do checklist (formalizado na revisao de 26/11): `_comum/cadastro-instalacao.md`
    0.3.0, `contato_de_seguranca/guia_do_contato_de_confianca.md` 0.5.0-homologacao e `_fontes.md`;
    decisoes D27-D30. Commits `be0bcbe` e `cfc25ef`; sessao
    [SESSAO_2026-10-16_s5_manuais_contato_0_5.md](../geral/SESSAO_2026-10-16_s5_manuais_contato_0_5.md).
    Tambem fora do checklist: Guia da Demonstracao Essencial 0.1.0 (`8dda42b`, 21/10, linha 7 arquivada).
    Aceite do PO ao 0.5.0: nao registrado (segue no P3).
    <!-- glpi: code="F1.S1.P15" real_start="2026-10-16" real_end="2026-10-16 14:35" -->
  - [x] **F1.S1.P17** Matriz manual x nivel x superficie (numerada P14 ate 26/11 07:15)
    Criterio: tabela no anexo cruzando cada secao prevista dos cinco manuais com o nivel minimo (N1-N4,
    matriz `NA_matriz_capabilities`) e a superficie (APK, PWA, painel); define os avisos padrao "Disponivel a
    partir do nivel N" (D31) e o que a PWA nao faz (ciencia de limitacoes, PEND-20261118-003); lista as
    secoes ja escritas (P15) que ficaram defasadas; inclui a secao 8 (boa conduta, D34) de Contato e
    Cuidador.
    Entregue 26/11: matriz no anexo (modulo comum, cinco manuais, painel) com nivel minimo e APK/PWA;
    tabela de secoes do P15 defasadas; itens "verificar" seguem para P1-P5/P8. **Achado A1:** autocadastro
    publico oferece Usuario saude e Cuidador em qualquer nivel (`signup-page.tsx`, `AuthService.register`
    sem capability; so o cadastro pelo painel exige `health`). Decisao PO (D36): PEND-20261126-001.
    <!-- glpi: code="F1.S1.P17" plan_start="2026-11-26 09:00" plan_end="2026-11-26 12:00" real_start="2026-11-26 06:39" real_end="2026-11-26 06:40" -->
  - [x] **F1.S1.P6** Fundacao: template, glossario, clausula e mapa de fontes
    Criterio: pasta `docs/07_doc_academica/manuais/` protegida contra sobrescrita pelo `atualizar-kit`;
    template com frontmatter (perfil, versao do manual, versao minima do app, `nivel_minimo`, `superficies`,
    RN citadas, revisor, status `homologacao`); clausula padrao; glossario (inclui nivel de abrangencia,
    sala/chat, Portal Panico, Portal SAMU); `_fontes.md` (afirmacao -> arquivo/trecho); `manuais/README.md`
    com a arvore real; clausula de homologacao conforme D8; nome provisorio D11; skills
    `estilo-ricardo-david` e `revisar-docs` lidas.
    Entregue 26/11: `manuais/` em `PRODUCT_OWNED` (`upgrade-into.sh`) e excluida do rsync do
    `bootstrap-into.sh` (produto e kit); `_modelo/manual.md` e `_modelo/_fontes.md`;
    `_comum/clausula-homologacao.md`, `glossario.md` e `aviso-celular-vigiado.md` (D15); `ESTILO_MANUAIS.md`
    (Linguagem Simples; a skill de livro nao governa o manual). D15 e D18 fechadas pela recomendacao.
    <!-- glpi-legacy: was="S5.P6" -->
    <!-- glpi: code="F1.S1.P6" plan_start="2026-11-26 13:00" plan_end="2026-11-26 18:00" real_start="2026-11-26 07:52" real_end="2026-11-26 07:54" -->
  - [x] **F1.S1.P7** Pipeline zero custo e CI
    Criterio: `scripts/build-manuais.sh` gera HTML, PDF A4/A5 e `index.json` em um comando; markdownlint,
    Vale e lychee no CI; roda local (WSL); sem servico pago; saida gitignored.
    Entregue 26/11: `scripts/build-manuais.sh` (pandoc + weasyprint) grava `_saida/` com HTML, PDF A4, PDF A5
    e `index.json` (versao e SHA-256); `--check` confere o CHANGELOG. CI `.github/workflows/manuais.yml`
    (markdownlint, Vale 3.9.4, lychee offline). Dry-run local: 2 manuais gerados; markdownlint 0; Vale 0.
    <!-- glpi-legacy: was="S5.P7" -->
    <!-- glpi: code="F1.S1.P7" plan_start="2026-11-27 09:00" plan_end="2026-11-27 18:00" real_start="2026-11-26 08:24" real_end="2026-11-26 08:26" -->
  - [x] **F1.S1.P18** Audio de Saude 45 s editavel no painel (D35)
    Criterio: duracao do audio por tipo de alerta em Configuracoes do painel (`app_setting`, auditado,
    F2.S5.P10): Saude padrao 45 s, Panico padrao 30 s, com limites validados e dentro dos 15 MB de upload;
    APK e PWA leem o valor do servidor (hoje `RECORD_SECONDS = 30` fixo em `(tabs)/index.tsx`) com fallback
    local; texto de consentimento do audio usa o valor real; spec backend; aceite no proximo APK.
    Entregue 26/11: campos no painel (5–180 s), gravados em `app_setting` com auditoria; padrao 30/45;
    `GET /coverage/capabilities` devolve `audio`; APK e PWA usam esse valor e caem no padrao se o servidor
    falhar; o alerta de consentimento do APK e o texto da PWA mostram os segundos lidos. Specs locais
    passaram. O aceite no aparelho fica para o proximo APK (fechamento da S).
    <!-- glpi: code="F1.S1.P18" plan_start="2026-11-30 09:00" plan_end="2026-11-30 13:00" real_start="2026-11-26 08:28" real_end="2026-11-26 08:31" -->
  - [x] **F1.S1.P1** Manual Titular Panico + cartao A5
    Criterio: acionamento normal e camuflado (APK e PWA); gesto real do botao conferido no codigo (o cartao
    do anexo diz "3 segundos pressionado"; o inventario de 16/10 achou "3 s para cancelar"); o que acontece
    apos apertar; ler "Avisado" / "Nao conseguimos avisar" e ligar 190; consentimento do audio (F2.S5.P8);
    sala de chat com contatos e Portal Panico (N2+); em camuflagem o chat do titular fica desligado ate a
    ciencia (RN-045) e os contatos veem o selo (RN-044); conta em analise; relogio do aparelho; rede de
    apoio alem do 190 (180, Delegacia da Mulher; analise juridica de 26/11); aviso generico de celular
    vigiado (D15; texto especifico aguarda a rede); cartao A5 discreto com QR; 7 secoes obrigatorias; blocos `ajuda:` marcados. Capturas entram no P8.
    Entregue 26/11: `titular_panico/guia_do_titular_de_panico.md` 0.1.0-homologacao. Gesto conferido no
    codigo: toque e 3 s para cancelar (nao segurar). Cartao no fim do guia; QR so da pagina de entrada.
    Capturas ficam no P8.
    <!-- glpi-legacy: was="S5.P1" -->
    <!-- glpi: code="F1.S1.P1" plan_start="2026-11-30 13:00" plan_end="2026-12-01 18:00" real_start="2026-11-26 08:32" real_end="2026-11-26 08:32" -->
  - [x] **F1.S1.P3** Manual Contato de Confianca 0.5 -> 0.6
    Criterio: parte do 0.5.0 (P15); visualizar != reconhecer; "Estou indo ajudar" / "Nao posso atender
    agora"; sala de chat (N2+) e selo de camuflagem (RN-044); limites do que se ve (RN-041); aviso de
    encerramento (RN-042); PWA no iPhone; SMS pelo chip Algar (remetente e numero comum, Twilio como
    alternativa) com a orientacao de spam revalidada; `versao_minima_app` 2.29 (69); 1 pagina; topico
    "Normas e boa conduta no atendimento" como secao 8 e FAQ como 9 (D34, itens C1-C21 do anexo, aprovados
    pelo PO em 26/11; resolver a tensao "Estou indo ajudar" x "nunca ir ao local" da analise juridica);
    prazo de aprovacao "normalmente rapida, sem prazo garantido" (D29); corrigir a FAQ "tente ligar para a pessoa" (conflita com RN-044); blocos `ajuda:`;
    aceite do PO.
    Entregue 26/11: guia 0.6.0-homologacao. Conduta C1-C21 na secao 8; FAQ na 9. Ajudar = ligar 190/192
    antes de ir ao local (C2 e C9, ja aprovados pelo PO). FAQ nao manda ligar para a pessoa no selo.
    SMS Algar, PWA no iPhone, app 2.29. Aceite formal do guia fica no P10.
    <!-- glpi-legacy: was="S5.P3" -->
    <!-- glpi: code="F1.S1.P3" plan_start="2026-12-02 09:00" plan_end="2026-12-02 13:00" real_start="2026-11-26 08:53" real_end="2026-11-26 08:55" -->
  - [x] **F1.S1.P2** Manual Titular Saude (N3+)
    Criterio: aviso de nivel minimo N3 e fluxo SAMU so em N4 (Portal SAMU no chat, ligar 192); perfil de
    risco, modo saude no aparelho, vinculo SIGS, protocolo; audio de 45 s ajustavel pela central (D35,
    depende do P18); consentimento; cartao de bolso; blocos `ajuda:`.
    Entregue 26/11: `titular_saude/guia_do_titular_de_saude.md` 0.1.0-homologacao. N3 no topo; Portal SAMU
    e protocolo so no N4 com integracao; audio 45 s da central (P18).
    <!-- glpi-legacy: was="S5.P2" -->
    <!-- glpi: code="F1.S1.P2" plan_start="2026-12-02 13:00" plan_end="2026-12-03 18:00" real_start="2026-11-26 08:56" real_end="2026-11-26 08:56" -->
  - [x] **F1.S1.P4** Manual Cuidador (N3+)
    Criterio: aviso de nivel minimo N3; vinculo com assistido, escopo HEALTH, acionar em nome do titular
    (F2.S5.P6), agenda e mensagens diretas; RN-037 conferida contra RN-006 revisada; modo cuidador
    inexistente na PWA (PEND-20261118-003) declarado; topico "Normas e boa conduta no atendimento" (D34,
    itens U1-U14 do anexo, aprovados pelo PO em 26/11; FAQ passa a secao 9).
    Entregue 26/11: `cuidador/guia_do_cuidador.md` 0.1.0-homologacao. RN-006 (aciona em nome) e RN-037
    (consulta so saude) escritas como regras distintas. Sem PWA.
    <!-- glpi-legacy: was="S5.P4" -->
    <!-- glpi: code="F1.S1.P4" plan_start="2026-12-04 09:00" plan_end="2026-12-04 18:00" real_start="2026-11-26 08:57" real_end="2026-11-26 08:57" -->
  - [x] **F1.S1.P5** Manual Operador e Admin Master (area restrita)
    Criterio: fila (tela EVENTOS), reconhecimento, sala e chat duplo (Portal Panico / Portal SAMU),
    importacao SAMU, escalonamento (F2.S3.P6), encerramento com aviso ao grupo (F2.S5.P9), configuracoes no
    banco (F2.S5.P10), nivel de abrangencia (seletor so ADMIN_MASTER, ciencia do N1, reducao de nivel com
    graca, menus por `portal.minimal/activeManagement/full`), canal SMS (chip Algar + Twilio), Gestao de
    Releases, estacoes, aprovacao de contas (F2.S4.P2) e auditoria; servido apenas a OPERADOR/ADMIN_MASTER.
    Entregue 26/11: `operador/guia_do_operador.md` 0.1.0-homologacao, `publico: false`, sem caminho nem hash
    no rodape. Carencia na reducao de nivel nao aparece no codigo consultado e nao foi descrita.
    <!-- glpi-legacy: was="S5.P5" -->
    <!-- glpi: code="F1.S1.P5" plan_start="2026-12-07 09:00" plan_end="2026-12-08 18:00" real_start="2026-11-26 08:58" real_end="2026-11-26 08:58" -->
  - [x] **F1.S1.P8** Kit de capturas e ilustracoes
    Criterio: so depois do aceite da L11 F4.S40 (telas por nivel estaveis); manifesto `capturas.yml`;
    Playwright (painel e PWA) e adb (APK >= 2.29 (69) no Poco F5) com dados ficticios; capturas em N4 e, onde
    a tela muda, no menor nivel que a exibe; callouts numerados, texto alternativo, modo discreto
    capturado; nenhum dado real.
    <!-- glpi-legacy: was="S5.P8" -->
    <!-- glpi: code="F1.S1.P8" plan_start="2026-12-09 09:00" plan_end="2026-12-09 18:00" real_start="2026-11-26 11:15" real_end="2026-11-26 13:40" -->
    Aceite L11 F4.S40 em 26/11/2026 09:36. Rodada 26/11 11:15: painel N4, /ajuda e /fale-conosco.
    Rodada 26/11 11:51: APK 2.30 (70) no Poco F5 — home, preferencias, modo discreto (ligado e
    desligado em seguida) e Chat.     Rodada 26/11 11:58: PWA no Chrome do Poco — aba Saude e
    modo camuflado desligado, sem nome nem e-mail. Rodada 26/11 12:08: painel gravado
    em N1, N2 e N3 (cartao de nivel) e devolvido a N4. Rodada 26/11 12:23:
    botao Saude da PWA no Poco com o alerta encerrado; PWA em N1 (faixa
    Simplorio, aba Panico, sem Chat) e em N2 (aba Chat de volta). O nivel
    gravado voltou a N4 (faixa Integrado SAMU; chat, saude, SAMU e portal
    completo ligados). Rodada 26/11 13:19 a 13:22: aplicativo no Poco em N1
    (sem aba Chat; aba Contatos), N2 (aba Chat; aba ainda Contatos) e N3
    (aba Pessoas; Chat permanece; SAMU desligado). A tela inicial continuou
    Emergencia de Saude e o botao nao foi pressionado. O nivel gravado voltou
    a N4 as 13:22 (faixa Integrado SAMU; chat, saude, SAMU e portal completo
    ligados). Rodada 26/11 13:31: PWA no Poco em N3, aba inicial Saude
    (recorte da barra; codigo de alerta que ja estava aberto ficou de fora).
    O nivel gravado voltou a N4 as 13:34 (faixa Integrado SAMU; chat, saude,
    SAMU e portal completo ligados). Alertas, Pessoas e Apoio entraram com
    nome, telefone e e-mail borrados; Cuidadores estava vazio. Aceite do PO
    em 26/11/2026 13:40: as capturas ao vivo (Edge e adb no Poco F5) cumprem
    o kit no lugar do Playwright, que nao e dependencia do repositorio.
    HTML publicado em apps/web/public/manuais e ajuda do operador; figuras em
    apps/web/public/capturas para o rebuild do frontend.
  - [x] **F1.S1.P14** Canal de feedback publico (Sobre / Fale conosco)
    Criterio: decisao D13 (PO, 16/10): canal publico para "Sugerir correcao" e para a clausula de
    homologacao (D8), substituindo o e-mail provisorio da D12; link no Sobre e no rodape dos manuais;
    define `{{URL_CANAL_FEEDBACK}}`. Absorve o item de canal que estava no P9.
    Entregue 26/11: pagina `/fale-conosco` e `POST /feedback` na tabela `manual_feedback`.
    URL: https://panico.franca.sp.gov.br/fale-conosco. Link no Sobre e no rodape publico.
    Clausula dos manuais aponta para essa pagina. Aceite da gravacao no servidor, com a migration.
    <!-- glpi: code="F1.S1.P14" plan_start="2026-12-10 09:00" plan_end="2026-12-10 13:00" real_start="2026-11-26 09:07" real_end="2026-11-26 09:08" -->
  - [x] **F1.S1.P9** Publicacao e descoberta por perfil
    Criterio: Portal e Sobre leem `index.json`; pagina "Ajuda e Manuais" com cartoes por perfil; menu Ajuda
    abre o manual do perfil logado (web, PWA e APK); link no e-mail de aprovacao; Operador em rota
    autenticada; publicos sem `noindex` com titulos neutros (D10); link do canal do P14; sem link direto
    do arquivo (D18: download so depois do login); secao de instalacao coerente com a distribuicao vigente (APK
    direto ou Play); deploy-web.
    Entregue 26/11: `/ajuda` lista os cartoes de `public/manuais/index.json` (titulo da pagina: Ajuda).
    Portal, painel, PWA (oculto no modo camuflado) e APK abrem Ajuda. Operador em `/admin/ajuda`.
    E-mail de aprovacao inclui `/ajuda`. Sem URL direta de APK. Publicacao no servidor no deploy do web.
    <!-- glpi-legacy: was="S5.P9" -->
    <!-- glpi: code="F1.S1.P9" plan_start="2026-12-10 13:00" plan_end="2026-12-10 18:00" real_start="2026-11-26 09:08" real_end="2026-11-26 09:10" -->
  - [x] **F1.S1.P11** Ajuda contextual: catalogo e ancoras
    Criterio: extracao dos blocos `<!-- ajuda: id -->` gera `ajuda.json` (id, texto curto, perfil, manual,
    ancora, nivel minimo); ancoras estaveis testadas pelo lychee; contrato do catalogo documentado no anexo.
    Entregue 26/11: `scripts/extract_ajuda.py` grava `ajuda.json` (20 itens). O HTML do build cria
    `id="ajuda-<id>"`. `--check` recusa catalogo velho ou id com dois textos. Contrato no anexo.
    <!-- glpi-legacy: was="S5.P11" -->
    <!-- glpi: code="F1.S1.P11" plan_start="2026-12-11 09:00" plan_end="2026-12-11 13:00" real_start="2026-11-26 08:59" real_end="2026-11-26 09:00" -->
  - [x] **F1.S1.P12** Ajuda contextual: icones no painel web e PWA
    Criterio: componente `AjudaIcone` acessivel (teclado, leitor de tela, foco); 6 telas prioritarias;
    oculto quando a capability da tela esta desligada; link "Saiba mais" na ancora; nenhuma tela de
    acionamento afetada.
    Entregue 26/11: Configuracoes, Alertas recebidos, Chat (capability chat), EVENTOS, Chat SAMU
    (capability samu) e Cuidadores (capability health). Some no modo camuflado da PWA. Sem icone no
    acionamento. Catalogo espelhado em `apps/web/src/ajuda/catalogo.json`.
    <!-- glpi-legacy: was="S5.P12" -->
    <!-- glpi: code="F1.S1.P12" plan_start="2026-12-11 13:00" plan_end="2026-12-11 18:00" real_start="2026-11-26 09:10" real_end="2026-11-26 09:12" -->
  - [x] **F1.S1.P13** Ajuda contextual: icones no APK (codigo)
    Criterio: componente equivalente, texto embutido offline; ausente da tela de acionamento; neutro/oculto
    no modo camuflado; respeita capabilities; commit pronto, aceite no proximo build do APK.
    Entregue 26/11: `AjudaIcone` em endereco, recebidos, contatos, chat, historico e cuidador.
    Texto no `ajuda-catalogo.json`. Sem icone no botao de acionamento. Aceite no proximo APK.
    <!-- glpi-legacy: was="S5.P13" -->
    <!-- glpi: code="F1.S1.P13" plan_start="2026-12-14 09:00" plan_end="2026-12-14 13:00" real_start="2026-11-26 09:12" real_end="2026-11-26 09:13" -->
  - [x] **F1.S1.P16** Remover visao panic_event_recognized_compat
    Criterio: pendente desde a F2.S5.P3 ("remover na F1.S1"); migration que derruba a visao (criada em
    `20261015170000_s4p3_acknowledged_at`); varredura sem uso em SQL avulso/scripts; aceite no servidor.
    Entregue 26/11: migration `20261126091300_f1s1p16_drop_recognized_compat`. Nenhum SQL da aplicacao
    lia a visao. O script de aceite passa a exigir a ausencia dela. A queda no banco ocorre no deploy.
    <!-- glpi: code="F1.S1.P16" plan_start="2026-12-14 13:00" plan_end="2026-12-14 16:00" real_start="2026-11-26 09:13" real_end="2026-11-26 09:13" -->
  - [ ] **F1.S1.P10** Aceite de homologacao e encerramento
    Criterio: clausula presente em todos os formatos; link "Sugerir correcao" operante; axe/pa11y e veraPDF
    sem erro grave; revisao de privacidade dos materiais publicos; leitura de teste por perfil (>= 1);
    `revisar-docs`; `planos_ativos/README.md` atualizado; pendencia de cobertura total de ajuda registrada
    (`inserir-pendencia`); `encerrar-sessao`.
    <!-- glpi-legacy: was="S5.P10" -->
    <!-- glpi: code="F1.S1.P10" plan_start="2026-12-07 07:30" plan_end="2026-12-07 09:30" -->


---



## Pendencias para exportar ao samu-operacional

Ver `docs/05_progresso/pendencias/PEND-20261001-samu-operacional.md`.

---



## Concluido nesta sessao (04/12)

Hotfix sem item F/S/P: SMS de panico e saude usa `https://panico.franca.sp.gov.br/alerta/<id>` (App Link). O scheme `botaodopanico://received/<id>` continua valido. `onNewIntent` grava o intent. Pagina publica abre o app. Versao mobile 2.33 (versionCode 73). APK `bot_pan_vitaguard_v2.33_vc73_04-12-26_07-01.apk`. AAB `bot_pan_vitaguard_v2.33_vc73_04-12-26_07-03.aab`. F1.S1.P10 segue aberto.

## Concluido nesta sessao (02/12)

Hotfix sem item F/S/P: codigos de manutencao do painel web na primeira linha do bloco, com espaco no CSS, sem cobrir caption. Chat SAMU com a finalidade explicita na tela. Checkbox de usuario no tamanho das configuracoes. Inventario de codigos atualizado. F1.S1.P10 segue aberto.

## Proximo passo sugerido

1. **F1.S1.P10** leitura humana, axe/pa11y, veraPDF e privacidade, em 07/12 07:30–09:30. F1.S1.P8 aceito em 26/11 13:40.
2. Validacao juridica da tensao C2/C9 ("Estou indo ajudar" x nao ir ao local). D15 e D18 fechadas.
3. Rodar `glpi-retro-scan` para refletir P6 e P14-P18 (nao executar sem pedido).