# Análise de veracidade — PROTEGE FRANCA v1.0

> Conferência do anexo institucional contra o estado dos repositórios em **25/09/2026**.  
> Fonte: [`docs/00-visao_geral/PROTEGE FRANCA — Documento Técnico + Apresentação Institucional.md`](../../00-visao_geral/PROTEGE%20FRANCA%20—%20Documento%20Técnico%20+%20Apresentação%20Institucional.md)  
> Espelho SAMU: `samu-operacional/docs/00_visao_geral/` (mesmo título; texto mais curto e também truncado).  
> Pendências: [`CHECKLIST_PENDENCIAS.md`](CHECKLIST_PENDENCIAS.md) (Bot_Pan) e o checklist homônimo no SAMU.

**Método:** leitura do anexo + inspeção de arquivos, `git ls-files`, Prisma, módulos Nest, planos ativos e pendências já abertas. **Não** houve login no servidor `172.21.31.167` nem auditoria de billing GCP nesta sessão.

**Como ler o veredicto**

| Selo | Significado |
|------|-------------|
| **Verdade** | Confere com o código ou a operação atual |
| **Parcial** | Direção correta, número/escopo/estado desatualizado |
| **Desatualizado** | Já foi verdade ou veio de documento antigo; hoje não descreve o sistema |
| **Incorreto** | Contradiz o estado atual |
| **Não verificado** | Exige acesso a produção, jurídico ou orçamento |

---

## 0. O anexo em si

O arquivo local tem **618 linhas** e **corta no meio** do item 6.3 E (DPO). Faltam no disco: itens 7–9, Parte II (slides 10–13), Anexos A–C (incluindo o webhook do Anexo C citado em C3). A cópia no SAMU também termina no DPO.

A peça mistura diagnóstico útil com trechos de `docs/RESUMO_EXECUTIVO.md` e `docs/05_progresso/geral/CHECKLIST.md` do **ciclo de 6 semanas** (abril–maio/2026). Esses dois arquivos não acompanharam OSRM, CO, SL, RF nem a integração I0–I8.

---

## 1. Panorama e retificação de escopo (itens 1–2)

| Afirmação do anexo | Veredicto | Estado atual (25/09) |
|--------------------|-----------|----------------------|
| SAMU `main` = 16 commits, scaffold | **Verdade** | `origin/main` = 16. GitHub default engana gestor |
| Linha de produção = `teste-sigs-samu-operacional` | **Verdade** | 432 commits no HEAD local; planos e Harness usam este nome |
| Bot_Pan `main` = 337 commits | **Parcial** | HEAD local = **335**. Ordem de grandeza correta |
| Licença Bot_Pan MIT | **Verdade** | `LICENSE` MIT, copyright `RicardoDavitec` (não a Prefeitura) |
| SAMU sem LICENSE / SECURITY / CHANGELOG | **Verdade** | Nenhum dos três na raiz |
| Bot_Pan tem SECURITY, CHANGELOG, CONTRIBUTING, CODE_OF_CONDUCT | **Verdade** | Quatro arquivos na raiz |
| Progresso Bot_Pan 83,8% (31/37) | **Desatualizado** | Número do checklist das 6 semanas. Não mede CO/SL/OSRM/RF |
| NestJS 10 + Prisma 6 nos dois | **Verdade** | `@nestjs/common` ^10.4.15; Prisma ^6.19.1 |
| Portas 5532/3690/3691 e 5533/3700/3701 | **Verdade** | README e AGENTS |
| Mobile Expo / Expo 54 | **Parcial** | Os **dois** apps estão em Expo ~54 |
| 28 módulos SAMU | **Parcial** | 26 `*.module.ts` de domínio + `app` + `health`/`common`. Capacidade listada existe |
| Prisma PostGIS no Bot_Pan | **Incorreto** | Sem extensão PostGIS no schema Bot_Pan |
| Isolamento em dois composes no mesmo host | **Verdade** | `172.21.31.167` |
| Renomear branch em 1 hora | **Parcial** | Estratégia **já** está em `FLUXO_BRANCHES_AMBIENTES.md`. Harness (3 YAML) amarra o nome `teste-sigs-*`. Default + protection: sim. Rename: não é 1 hora |

**1.2 “SAMU é o elo forte; gargalo = ponte em refinamento”** — **Parcial.** O SAMU tem mais domínio clínico e DevOps. A ponte **já foi implementada** (plano I0–I8 `[x]`, RN-INT-01…16, M2M, SOS, chat, `tel:192`, importação TARM). O que falta para demonstração ao vivo é operação/UAT: mural SAMU vazio e flags ligadas — **PEND-20260923-002** (Bot_Pan, `[~]`).

---

## 2. Diferenciais (itens 3–4) — o que o anexo acerta

Verdadeiros e úteis para a Parte II: monorepo, NestJS, Prisma, Docker, Swagger, `/health`, request-id, dual-mode Pânico/Saúde, AuthZ em `Senhas` sem replicar `Rotina_Funcoes`, SIGS híbrido, `ExternalServiceReferral`, OSRM/`data/osm/`, SSE em **dois** canais (`/attendances/stream` e `/mobile-units/stream`), Harness, GLPI, Gitness, `planos_ativos/` vs `legados/`.

Ajustes finos:

| Afirmação | Veredicto | Nota |
|-----------|-----------|------|
| 7 estados de mobilidade | **Parcial** | Enum tem **10**: os 7 do anexo + `NO_DESTINO_OCORRENCIA`, `RETIDO`, `EM_SERVICO` |
| T_resposta automático | **Parcial** | Tempos operacionais existem; “sem digitação / sem fraude” é intenção, não prova de indicador oficial publicado |
| Langfuse = IA no produto com rastreio | **Parcial** | Módulo existe; sobe **desligado** sem `LANGFUSE_*` |
| CAN bus / AVL / tablet | **Verdade como roadmap** | Não está no código de produção |
| `integrations/` é o lugar do webhook Bot_Pan | **Desatualizado** | A ponte real é `integrations/bot-pan/` (M2M + flags), não webhook genérico |

---

## 3. Valoração cartográfica (item 5)

| Afirmação | Veredicto |
|-----------|-----------|
| Há motor próprio (OSRM) + OSM local | **Verdade** | `data/osm/` (hashes/poly/geojson); PBF grande fora do Git |
| R$ 48.600/ano evitados | **Não verificado / premissa frágil** | 5.000 ocorrências × 30 rotas/mês é **hipótese**. 30 recálculos contínuos em API **paga** são proibidos pela regra de custo GCP. O custo evitado real é **não religar Roads** (incidente 08/2026), não um contrato Google de 150 mil rotas/mês |
| Endereços “não trafegam para empresa estrangeira” | **Parcial** | Geocoding/Directions Google ainda podem ser usados pontualmente (chave servidor). Nominatim/OSRM são o fallback barato |

**Não usar o R$ 48.600 na Parte II sem a planilha de billing** — pendência já aberta no SAMU: **PEND-20260915-001**.

---

## 4. Riscos C1–C3 e A1–A7

### C1 — Credencial no README (SAMU)

**Verdade.** `README.md` linhas 38 e 57: `admin@samu.local` / `admin`. O seed confirma default `SEED_DEFAULT_ADMIN_PASSWORD ?? 'admin'` e **reaplica o hash no upsert**. Homolog documentada usa em geral `teste123` (Senhas / painel). Risco: GitHub público + porta 3701 conhecida. **Não** prova, sozinha, que produção na intranet aceite essa senha.

| Correção | Viabilidade | Esforço | Custo |
|----------|-------------|---------|-------|
| Tirar o par do README e dos `.env*.example` | Imediata | 1 h | Interno |
| Seed com senha aleatória no stdout | Alta | 4–8 h + UAT | Interno |
| Troca obrigatória no 1º acesso | Alta | 8–16 h (API + web + APK) | Interno |
| Auditoria se a senha está viva no 167 | Média | 1–2 h no servidor | Interno; fora desta estação |

→ SAMU **PEND-20260925-001** e **PEND-20260925-002**.

### C2 — `.ssh/` no Bot_Pan

**Parcial (gravidade superestimada).** Versionado só `.ssh/config` (HostName `172.21.31.167`, User, porta 22022, `IdentityFile ~/.ssh/id_rsa`). **Não há** `id_rsa` nem chave privada no Git. O servidor **não** está “publicamente comprometido” por este arquivo. Há vazamento de topologia (IP, usuário, porta).

`git filter-repo` **não** é necessário. Basta `git rm --cached` + `.gitignore`.

→ Bot_Pan **PEND-20260925-001**. Esforço: 1 h.

### C3 — “Ausência da ponte” + webhook em 5 dias / 16 h

**Incorreto como diagnóstico atual.** A ponte está no código (I0–I8 `[x]`). Arquitetura: flags no SAMU + M2M + importação TARM + SOS/chat, **não** o webhook do Anexo C (anexo ausente neste arquivo).

O risco real para a apresentação ao vivo é operacional: **PEND-20260923-002** (mural SAMU / importar). Não abrir linha nova de webhook.

### A1 — `panico.fullchain.crt`

**Parcial.** O arquivo **está** no Git, mas tem **0 bytes**. Nenhum `.key`/`.pem` versionado. Não há cadeia TLS real no repo. Remover o placeholder.

→ Bot_Pan **PEND-20260925-002**. Esforço: 15 min.

### A2 — `backup_recovery_29-06-26/`

**Parcial.** Só `Bot_Pan/AGENTS.md` (recuperação documental de 29/06). **Sem** dump de paciente/vítima neste diretório. Infla pouco. Remover do Git mesmo assim.

→ Mesma **PEND-20260925-002**.

### A3 — LICENSE no SAMU

**Verdade.** Situação jurídica indefinida. AGPL vs MIT é **decisão da Prefeitura**, não da engenharia. Reavaliar MIT do Bot_Pan (copyright pessoal) no mesmo ciclo.

→ SAMU **PEND-20260925-003**. Esforço técnico 2 h; prazo jurídico 2–4 semanas.

### A4 — SPOF no 172.21.31.167

**Verdade.** Dois stacks no mesmo host, documentado. Separar VMs + réplica PG é **obra de infra**, não sprint de 10 dias.

| Pacote | Viabilidade | Esforço | Custo |
|--------|-------------|---------|-------|
| Declarar RTO/RPO e plano rádio+telefone | Alta | 8–16 h docs + 1 simulado | Interno |
| Segunda VM + compose | Média | 1–2 semanas + Infra | Host municipal |
| Streaming replication PG | Média | 1–2 semanas | Disco + operação |

→ SAMU **PEND-20260925-007**.

### A5 — `/api/health` → `/login` (domínio público)

**Desatualizado como fato comprovado.** A frase sai do `RESUMO_EXECUTIVO.md`, que ainda fala em “HTML simples” e “Next.js depois”. O painel atual é React/Vite. **Não** conferido no Nginx de produção nesta sessão.

→ Bot_Pan **PEND-20260925-004** (atualizar o resumo). Verificação ao vivo: 1 h no servidor. Se o proxy ainda redirecionar health: 4–8 h Infra.

### A6 — LGPD

**Parcial.** Políticas públicas e aceite no login foram entregues em 24/09 (**PEND-20260924-001…003** `[x]`). Encarregado municipal já citado nas políticas da Prefeitura. **Falta** RIPD formal (LGPD art. 38) e designação **no processo** do serviço (o anexo corta no DPO).

→ Bot_Pan **PEND-20260925-006** e SAMU **PEND-20260925-006**.

### A7 — `docs/ARQUITETURA.md` 404

**Verdade.** README aponta `docs/ARQUITETURA.md`; o arquivo vive em `docs/02-arquitetura/ARQUITETURA.md`. Outros links do README (`docs/CHECKLIST.md`, `docs/05-gestao-projeto/...`) também divergem da árvore atual.

→ Bot_Pan **PEND-20260925-003**. Esforço: 30 min (não 10 min se for varrer o README inteiro).

---

## 5. Lacunas 6.3 — o que já existe vs o que é melhoria

O anexo trata o bloco 6.3 como “falha antes de produção”. Parte já está no VitaGuard; parte é roadmap de produto ou depende de outro órgão.

### A) Acionamento

| Lacuna do anexo | Veredicto | Viabilidade | Esforço / custo |
|-----------------|-----------|-------------|-----------------|
| Sem SMS / USSD | **Verdade como lacuna** | Média (convênio operadora) | Meses; custo por SMS; Twilio já avisa **contato**, não substitui 192 |
| Sem acionamento discreto | **Incorreto** | — | Já há **Modo discreto**, camuflagem de calorias e bolha `disguised` |
| Sem volume 3× / shake / palavra-chave | **Verdade** (atalhos extras) | Alta | 8–16 h por gesto; voz offline = L |
| Sem BLE / wearable | **Verdade** | Média | R$ 40–80/un + app 2–4 sem; compra e suporte fora do monorepo |
| Sem fila offline | **Parcial** | — | Fila local **existe** (AsyncStorage) no rastro do pânico e da estação. **Não** é SQLCipher |
| Sem dead-man switch | **Verdade** | Média | 1–2 sem; risco de falso positivo alto |

### B) Geo

| Lacuna | Veredicto | Nota |
|--------|-----------|------|
| Sem geofence de medida protetiva (agressor) | **Parcial** | SAMU já tem **endereços protegidos** + banner TARM. Cruzar com tornozeleira da PM **não** está no código e não é só software |
| Sem rastro durante o evento | **Incorreto** | Sub-eventos GPS a cada **30 s** / 15 m (`panic-tracking`). Pedido de 10 s **aumenta bateria e volume**; não ligar API paga no intervalo |

### C) Prova e auditoria

| Lacuna | Veredicto | Viabilidade | Esforço |
|--------|-----------|-------------|---------|
| Sem captura de evidências | **Incorreto** | — | Áudio no acionamento (upload `panic-audio`); foto é fluxo SAMU |
| Sem cadeia ICP-Brasil / WORM | **Verdade** | Média–baixa | Certificado de carimbo + storage imutável; 2–4 sem + custo de AC |
| Sem trilha de quem leu endereço de vítima | **Parcial** | Alta | Audit existe em vários fluxos SAMU; falta relatório específico “quem viu a vítima” |

### D) Operação

| Lacuna | Veredicto | Nota |
|--------|-----------|------|
| Sem cancelamento 5 s + PIN de coação | **Verdade** | 1–2 sem; PIN de coação exige treino do operador |
| Sem classificação no Modo Saúde | **Parcial** | SAMU TARM já usa cores estilo Manchester; Cincinnati está na ficha clínica. O **app** VitaGuard não classifica AVC |
| Sem SLO/SLA | **Verdade** | Documento, 4–8 h |
| Sem testes | **Incorreto** | SAMU backend: **78** `*.spec.ts`. Não há meta de 70% nem carga de 500 alertas |

### E) Conformidade (texto cortado)

RIPD + DPO: ver A6. Acessibilidade (eMAG) e interoperabilidade SUS **não** puderam ser lidas — anexo incompleto.

→ Melhorias que **não** são correção imediata: Bot_Pan **PEND-20260925-007** (roadmap agrupado).

---

## 6. Matriz priorizada (correção vs melhoria)

Custo interno ≈ faixa de horas de desenvolvimento/documentação nesta equipe. Infra e jurídico ficam à parte.

| Prioridade | Item | Tipo | Esforço | Custo extra | Prazo alvo | ID |
|------------|------|------|---------|-------------|------------|----|
| P0 | Tirar senha seed do README SAMU | Correção | 1 h | — | 03/10/2026 | SAMU 001 |
| P0 | `git rm` `.ssh/config`, crt vazio, backup_recovery | Correção | 1 h | — | 03/10/2026 | Bot_Pan 001–002 |
| P0 | Consertar links do README Bot_Pan | Correção | 0,5 h | — | 03/10/2026 | Bot_Pan 003 |
| P1 | Seed aleatório + troca no 1º login | Correção | 1–2 d | — | 10/10/2026 | SAMU 002 |
| P1 | Atualizar RESUMO/CHECKLIST 83,8% | Correção docs | 2 h | — | 03/10/2026 | Bot_Pan 004 |
| P1 | Completar/retificar o anexo PROTEGE | Docs | 4–8 h | — | 10/10/2026 | Bot_Pan 005 |
| P1 | Fechar mural/importação (já aberto) | Correção UAT | 1–2 d | — | 03/10/2026 | **PEND-20260923-002** |
| P1 | Default branch + protection (sem rename obrigatório) | Governança | 2–4 h + Gitness | — | 24/10/2026 | SAMU 004 |
| P2 | LICENSE + SECURITY/CHANGELOG SAMU | Jurídico/docs | 2 h + parecer | — | 24/10/2026 | SAMU 003 e 005 |
| P2 | RIPD + designação DPO do serviço | Jurídico | 20–40 h | Setor LGPD | 14/11/2026 | 006 nos dois |
| P2 | RTO/RPO + plano rádio (SPOF) | Continuidade | 1–2 sem | 2ª VM se Infra topar | 18/12/2026 | SAMU 007 |
| P3 | SMS emergência, BLE, dead-man, ICP, PIN coação | Melhoria | meses | operadora / hardware / AC | 31/03/2027 | Bot_Pan 007 |

**Não fazer agora:** webhook do Anexo C; `git filter-repo`; religar Roads; poll de rota a cada 10 s; vender R$ 48.600/ano sem billing.

---

## 7. O que o anexo acerta na Parte II (mesmo incompleta)

A tese política — dois sistemas isolados, um caminho cidadão→CRU, soberania Gitness, AuthZ municipal, OSRM — **é sustentável**, desde que a demo use a branch certa do SAMU, flags de integração ligadas e o mural **PEND-20260923-002** resolvido. A Parte I **não** deve ir a gestor (o próprio anexo já avisa).

---

## 8. Próximo passo de plano (não misturar com estas pendências)

Linha Bot_Pan: SL4 / **PEND-20260923-002** (espelho SAMU).  
Linha SAMU: consolidação SIGS + canário OSRM **PEND-20260916-001**.  
Estas PEND-20260925-* são **atemporais**; entram no plano só se o operador as promover.
