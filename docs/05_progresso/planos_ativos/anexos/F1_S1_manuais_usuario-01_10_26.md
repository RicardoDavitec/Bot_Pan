# F1.S1 - Onda 5 - Manual de usuario segmentado

> Produzir **apos** F2.S2 e F2.S3, para o manual nao nascer defasado.

## Por que cinco manuais e nao um

Cada perfil enxerga um sistema diferente. Em servico de emergencia, **manual unico e manual nao lido**.
O titular precisa de 2 paginas que ele leia **antes** da crise; o operador precisa de procedimento
operacional padrao.

| Entregavel | Arquivo | Publico | Formato |
|---|---|---|---|
| Titular Panico | `docs/07_doc_academica/manuais/titular-panico/` (a criar) | vitima de violencia domestica | 1 pagina resumo + guia |
| Titular Saude | `docs/07_doc_academica/manuais/titular-saude/` (a criar; N3+) | paciente de alto risco e familia | guia + cartao de bolso |
| Contato | `docs/07_doc_academica/manuais/contato_de_seguranca/guia_do_contato_de_confianca.md` (0.5.0) | rede de confianca | 1 pagina |
| Cuidador | `docs/07_doc_academica/manuais/cuidador/` (a criar; N3+) | cuidador profissional | guia |
| Operador e Admin | `docs/07_doc_academica/manuais/operador/` (a criar; restrito) | servidor municipal | POP completo |

> Revisao 26/11/2026: os caminhos `docs/06_manuais/MANUAL_*.md` da versao original nunca existiram; a
> fonte unica e `docs/07_doc_academica/manuais/<perfil>/`, como no plano.

## Estrutura obrigatoria de cada manual

1. **O que este app faz por voce** - 3 frases, sem jargao
2. **Antes da emergencia** - cadastro, contatos, permissoes, teste
3. **Na emergencia** - passo a passo com foto de tela
4. **O que acontece depois** - quem e avisado, em que ordem, em quanto tempo
5. **Se nao funcionar** - contingencia explicita: **ligue 190 ou 192**
6. **Privacidade** - o que e gravado, quem ve, por quanto tempo
7. **Perguntas frequentes**
8. **Normas e boa conduta no atendimento** - obrigatória nos manuais do **Contato de Confiança** e do
   **Cuidador** (D34): como se relacionar com quem pede ajuda e como agir diante de uma ocorrência

## Pontos que os manuais DEVEM explicar (derivados da auditoria)

| Tema | Por que entrou no manual | RN / SUG |
|---|---|---|
| Visualizar nao e reconhecer | Contato precisa saber que abrir a tela nao basta | SUG-025 |
| Status de entrega aos contatos | Vitima precisa saber ler "nao conseguimos avisar" | SUG-026 |
| Modo camuflagem | Push disfarcado ("A sua pizza esta a caminho!") - se nao explicado, assusta | RN-033 |
| Audio de 30 s | Consentimento informado: o aparelho grava o ambiente | RN-014 |
| Perfil de risco de saude | Titular HEALTH deve saber o que LOW, MEDIUM e HIGH mudam | RN-010 |
| Cuidador so ve HEALTH | Expectativa correta de escopo | RN-037 |
| Contato nao ve o passado | Explicar que o historico anterior ao vinculo e privado | RN-041 |
| Codigo publico do evento | Operador dita por telefone; digito verificador detecta erro | RN-028 |
| Relogio do aparelho | Pedir ao usuario manter data e hora automaticas | SUG-001 |
| Conta em analise | Titular PENDING nao aciona - orientar 190/192 | SUG-029 |
| Nivel de abrangencia | O que cada perfil ve depende do nivel N1-N4 escolhido pelo ADMIN_MASTER | ADR-003 / NA |
| Sala de chat | Aba Chat: contatos e Portal Panico (N2+); Portal SAMU (N4) | NA; e39efd1 |
| Chat em camuflagem | Titular em camuflagem: chat desligado ate dar ciencia; contatos veem o selo | RN-045 / RN-044 |
| PWA no iPhone | Unico caminho iOS; limitacoes (push best-effort, sem modo cuidador) | L9; PEND-20261118-003 |
| Remetente do SMS | SMS sai do chip Algar (numero comum), Twilio como alternativa | ARQ-002; OPS-001 |

## Cartao de bolso (cadastro assistido)

> Revisao 26/11/2026: rascunho original, **nao conferido**. O inventario de 16/10 achou o gesto real
> "pressionar + 3 s para cancelar" (nao "3 segundos pressionado"); conferir gesto, duracao do audio e
> canais no codigo no F1.S1.P1 antes de imprimir.

Uma folha A5, impressa e entregue no ato:

```
BOTAO DO PANICO - Franca/SP          Codigo do titular: ______________

EM EMERGENCIA
1. Abra o app e mantenha o botao pressionado por 3 segundos
2. O aparelho grava 30 segundos do ambiente e envia sua localizacao
3. Seus contatos recebem SMS e aviso no celular

SE O APP NAO FUNCIONAR: ligue 190 (policia) ou 192 (SAMU)

Meus contatos: 1) ____________ 2) ____________ 3) ____________
```

## Checklist de qualidade

- [ ] Nenhum termo tecnico sem explicacao entre parenteses

## Decisões D1–D26 (reconstrução de 26/11/2026)

As decisões D1–D26 foram tomadas em 15–16/10/2026 em conversa com a Monica e **nunca foram gravadas no
repositório**: o plano dizia "D1-D10 registradas no anexo", mas o anexo nunca as teve (a própria sessão de
16/10 registrou a ausência). Busca em 26/11: Git, conversas do Cursor e
`docs/05_progresso/Conversa_monica_auditoria.txt` (só a auditoria de 01/10). Recuperado apenas o que está
citado em `contato_de_seguranca/_fontes.md`:

| ID | Decisão (texto recuperado) | Estado | Fonte |
|----|----------------------------|--------|-------|
| D16 | Contato se cadastra pelo mesmo sistema | Fechada por D28 | `_fontes.md:77` |
| D24 | Sem "Parte Dois" | Respondida (conteúdo não registrado) | `_fontes.md:80` |
| D25 | Janela inicial específica do Pânico | Fechada por D29 | `_fontes.md:78` |
| D26 | Endereço obrigatório | Fechada por D27 | `_fontes.md:79` |
| D1–D15, D17–D23 | **Sem registro recuperável** | **Validar com o PO** (exportar a conversa da Monica ou declarar substituídas pelo texto atual de P6–P13) | — |

## Decisões D27–D30 (F1.S1.P15, 16/10/2026)

| ID | Decisão | Efeito no manual / pendência |
|----|---------|------------------------------|
| **D27** | Endereço é **recomendado**, não obrigação absoluta: servidor não exige; no APK o formulário pede CEP, rua, número, bairro, cidade e UF, salvo se marcar **"NÃO quero informar…"**, com aviso de que o socorro pode demorar mais. | Fecha lacuna D26. Item 45 OK. Módulo comum 0.3.0. |
| **D28** | Contato se cadastra no mesmo fluxo público escolhendo perfil **Contato**; aceita convite em **Apoio → Convites**. | Fecha D16. Itens 25, 43, 44. |
| **D29** | Perfil Pânico: a aba do pedido de ajuda permanece rotulada **Saude**; o título da tela é **VitaGuard** (quando não está em modo saúde nem camuflagem). Não existe rótulo "Pânico" na aba. | Fecha D25 / item 47. |
| **D30** | Em homologação coexistem três nomes: **Botão do Pânico** (SMS/e-mail), **VitaGuard** (app) e **Bot Pan** (encerramento). O nome público ainda será definido. | Módulo comum avisa o usuário. Unificação de marca = **PEND-E** (prioridade **alta**). |

## Pendências locais do trabalho de manuais (letras)

| ID | Prioridade | Descrição | Refs |
|----|------------|-----------|------|
| PEND-A | média | SMS/e-mail de encerramento assinados **"Bot Pan"** enquanto a marca pública não estiver definida | item 15; D30 |
| PEND-B | alta | Conta em análise / PENDING: fluxo de vida deve orientar **190/192** (SUG-029); UI ainda falha em partes | item 8; amplia → PEND-F |
| PEND-D | média | APK **2.27 (68)** testada sem aceite formal | frontmatter do guia |
| **PEND-E** | **alta** | Três nomes em produção de teste: **Botão do Pânico**, **VitaGuard**, **Bot Pan** — unificar marca | D30; módulo 0.3.0 |
| **PEND-F** | alta | Tela/mensagem de **conta pendente** e mensagem **pós-cadastro** (`Solicitação enviada…`) **sem** orientação 190/192; amplia **PEND-B** | `signup-page.tsx:77`; `auth.service.ts` ("Conta pendente de aprovação"); `login.tsx` notice pending |

> PEND-C não usada neste pacote. Código datado (PEND-2026…) permanece em `docs/05_progresso/pendencias/`.

## Decisões D31–D33 (revisão de 26/11/2026, PO)

| ID | Decisão | Efeito |
|----|---------|--------|
| **D31** | Manuais descrevem o **N4** (tudo ligado) como referência, com aviso "Disponível a partir do nível N" em cada seção condicionada | P14 define a matriz; frontmatter ganha `nivel_minimo` e `superficies` (P6) |
| **D32** | Capturas (P8) só depois do aceite da L11 **F4.S40** | Texto de P1–P5 segue antes, com capturas pendentes |
| **D33** | Pacote de 16/10 formalizado como **F1.S1.P15** `[x]`; P3 passa a ser "Contato 0.5 → 0.6" | Organograma deduplicado e redatado a partir de 26/11 |

## Impacto das mudanças de nov/2026 nos manuais (revisão 26/11/2026)

| Mudança | Origem | Manuais afetados | Onde entra |
|---------|--------|------------------|------------|
| Níveis N1–N4 (capabilities; UI esconde e API bloqueia) | L11 F2.S140–S142 | todos; Saúde e Cuidador só N3+; SAMU só N4 | P14, P2, P4, P5 |
| Aba **Chat** (rota `samu`): contatos + Portal Pânico (N2+) e Portal SAMU (N4) | e39efd1 (23/11) | Titulares, Contato, Operador | P1, P2, P3, P5 |
| Chat do titular em camuflagem desligado até a ciência; selo para respondentes | RN-045 / RN-044 | Titular Pânico, Contato | P1, P3 |
| PWA no iPhone (instalação iOS, Web Push best-effort, sem modo cuidador) | L9 F2.S101–S111 | módulo comum (diz "não há versão para iPhone"), Titulares, Contato, Cuidador | P3, P1, P4, P9 |
| SMS pelo chip Algar, Twilio como alternativa | ARQ-002 / OPS-001 (13–25/11) | Contato (orientação de spam e remetente), Operador (configuração) | P3, P5 |
| App 2.29 (69); AAB no teste interno da Play | PLAY_STORE_RELEASE (23/11) | `versao_minima_app` 2.27 (68) defasada em todos; seção de instalação se a Play virar o canal | P3, P8, P9 |
| Painel: "Eventos ao Vivo" → **EVENTOS**; Gestão de Releases visível no N1 | ace9ecb, 91262d8 | Operador | P5, P8 |
| PEND-20261013-001 fechada; PEND-F ainda aberta (`auth.service.ts` sem 190/192) | CHECKLIST_PENDENCIAS; código | lista "o que ainda não existe" | P1, P3 |
| Áudio: APK grava 30 s em qualquer tipo; backend prevê 45 s para HEALTH | `index.tsx:54`; `panic.config.ts` | Titular Saúde, cartão A5 | P2 (levar ao PO) |

## Decisão D34 (26/11/2026, PO) — Normas e boa conduta (Contato e Cuidador)

Os manuais do **Contato de Confiança** (P3) e do **Cuidador** (P4) têm um tópico próprio de normas e
procedimentos de boa conduta no relacionamento com o titular e no atendimento às ocorrências. Esboço
abaixo: itens com RN derivam do código; itens marcados **norma proposta** não têm fonte no sistema e
precisam de validação do PO e da central antes de publicar (não viram RN sem decisão).

### Contato de Confiança

| # | Conduta | Fonte |
|---|---------|-------|
| C1 | Responder sempre: **Estou indo ajudar** ou **Não posso atender agora**. Abrir a tela não é responder | SUG-025 (F2.S3.P1) |
| C2 | Segurança própria primeiro: não ir sozinho se houver risco; acionar 190/192 | Guia 0.5.0 §3; norma proposta (detalhar) |
| C3 | Pedido com **selo de camuflagem**: não ligar nem mandar mensagem ao celular da pessoa; usar a sala ou a central | RN-044; norma proposta |
| C4 | Não confrontar o agressor nem intervir fisicamente; acionar a Polícia | norma proposta |
| C5 | Sala de chat: escrever só o necessário ao atendimento, com respeito; a conversa fica registrada | RN-035 / RN-036 |
| C6 | Sigilo: não repassar localização, áudio, prints ou dados do pedido a terceiros, grupos ou redes sociais | RN-038 / RN-040 / RN-041; LGPD |
| C7 | Depois do encerramento, se ainda houver risco: 190/192 | RN-042 |
| C8 | Quem não pode mais apoiar deve sair da lista (Apoio → Deixar), sem deixar a pessoa sem rede | Guia 0.5.0 §8; norma proposta (aviso prévio) |

### Cuidador

| # | Conduta | Fonte |
|---|---------|-------|
| U1 | Acionar em nome do titular só em situação real; o acionamento fica registrado com o seu nome | RN-006 revisada (F2.S5.P6) |
| U2 | Urgência de saúde: ligar 192 primeiro; no N4, acompanhar o protocolo do SAMU no chat | F2.S5.P6; L11 (N4) |
| U3 | Escopo: o cuidador vê só eventos de saúde de quem cuida; não buscar outros dados | RN-037 / RN-038 |
| U4 | Dado de saúde é dado sensível: não divulgar diagnóstico, agenda ou mensagens fora do sistema | LGPD art. 11; norma proposta |
| U5 | Mensagens diretas e sala: linguagem respeitosa, sem decisões clínicas que caibam ao SAMU ou ao médico | norma proposta |
| U6 | Troca de cuidador/plantão: avisar a central e o titular; não emprestar a conta | norma proposta |
| U7 | Responder sempre ao alerta (Estou indo / Não posso), como o contato | SUG-025 |

**Correção pendente no Guia do Contato 0.5.0 (P3):** a pergunta frequente "O aviso pode ser falso ou ter
engano?" orienta "tente ligar para a pessoa"; com selo de camuflagem isso pode expor a vítima (C3).

## F1.S1.P14 — Matriz manual × nível × superfície (26/11/2026)

Fonte dos níveis: `coverage-capabilities.matrix.ts` (+ spec) e `NA_matriz_capabilities`. N4 exige também
`samuIntegration` ligada (fail-closed). Referência dos manuais: **N4**, com aviso "Disponível a partir do
nível N" quando o mínimo for maior que N1 (D31). Superfícies: **APK** (Android), **PWA** (iPhone e
aparelhos sem APK; texto de limitações em `install-target.ts`), **Painel** (web autenticado), **Impresso**.
"Verificar" = conferir em P1–P5/P8 antes de afirmar no manual.

### Módulo comum (`_comum/cadastro-instalacao.md`)

| Seção | Nível mín. | APK | PWA | Observação |
|-------|-----------|-----|-----|------------|
| Solicitar cadastro (site) | N1 | — | — | Web pública. **Achado A1:** a tela oferece "Usuário saúde" e "Cuidador" em qualquer nível |
| Instalar o APK | N1 | sim | — | Distribuição direta ou Play (P9) |
| Instalar a PWA | N1 | — | sim | **Novo**; hoje o módulo diz "não há versão para iPhone" |
| Permissões de alerta / Proteção do aparelho | N1 | sim | não | Recursos avançados só no APK (`install-target.ts`) |
| Atalho flutuante | N1 | sim | não | |
| Endereço | N1 | sim | verificar | |

### Titular Pânico (P1)

| Seção | Nível mín. | APK | PWA | Observação |
|-------|-----------|-----|-----|------------|
| Acionar o pânico; status de entrega; ligar 190 | N1 | sim | sim | |
| Modo camuflagem | N1 | sim | sim | RN-033/043; F2.S111 (PWA) |
| Consentimento do áudio | N1 | sim | verificar | RN-014 |
| Contatos e convites | N1 | sim | sim | |
| Histórico | N1 | sim | sim | |
| Sala de chat (contatos + Portal Pânico) | **N2** | sim | sim | Aba Chat |
| Chat do titular em camuflagem (ciência) | **N2** | sim | verificar | RN-045; F2.S142.P3 cita o APK |
| Alarme com o app fechado | N1 | sim | não | PEND-20261015-002 (Xiaomi) |
| Cartão A5 | N1 | — | — | Impresso; conferir gesto e áudio |

### Titular Saúde (P2) — manual inteiro **N3+**

| Seção | Nível mín. | APK | PWA | Observação |
|-------|-----------|-----|-----|------------|
| Modo saúde, perfil de risco, acionar | N3 | sim | sim | F2.S109 (PWA) |
| Vínculo SIGS | N3 | sim | verificar | |
| Cuidador vinculado | N3 | sim | sim | |
| Portal SAMU no chat, SOS, ligar 192 | **N4** | sim | sim | Exige integração SAMU ligada |
| Áudio | N3 | sim | verificar | Divergência 30 s × 45 s (decisão aberta) |

### Contato de Confiança (P3)

| Seção | Nível mín. | APK | PWA | Observação |
|-------|-----------|-----|-----|------------|
| Receber aviso (push + SMS) | N1 | sim | parcial | Web Push best-effort na PWA |
| Responder (Estou indo / Não posso) | N1 | sim | sim | |
| Selo de camuflagem | N1 | sim | sim | RN-044 (independe do chat) |
| Sala de chat | **N2** | sim | sim | |
| Privacidade (RN-041) e encerramento (RN-042) | N1 | sim | sim | |
| Normas e boa conduta (D34) | N1 | — | — | Item C5 (sala) só N2+ |

### Cuidador (P4) — manual inteiro **N3+**

| Seção | Nível mín. | APK | PWA | Observação |
|-------|-----------|-----|-----|------------|
| Vínculo, escopo HEALTH, acionar em nome do titular | N3 | sim | **não** | PEND-20261118-003 (a PWA só orienta usar a sala) |
| Agenda e mensagens diretas | N3 | sim | não | |
| Chat com Portal SAMU | **N4** | sim | não | |
| Normas e boa conduta (D34) | N3 | — | — | |

### Operador e Admin Master (P5) — Painel

| Seção | Nível mín. | Capability | Observação |
|-------|-----------|------------|------------|
| Usuários, logs, configurações, Gestão de Releases | N1 | `portal.minimal` | Aviso de risco do N1 |
| Seletor de nível e redução com graça | N1 | ADMIN_MASTER | Ciência obrigatória para N1 |
| Canal SMS (chip Algar + Twilio) | N1 | `portal.minimal` (Configurações) | |
| Fila (EVENTOS), aprovação, acompanhamento, encerramento (RN-042) | **N2** | `portal.activeManagement` | Presença de EVENTOS no N1: verificar |
| Relatórios, cuidadores, módulos de saúde/SIGS | **N3** | `portal.full` | |
| Coluna/chat SAMU, importação | **N4** | `samu` | |

### Seções já escritas (P15) que ficaram defasadas

| Arquivo | Seção | Defasagem |
|---------|-------|-----------|
| `_comum/cadastro-instalacao.md` 0.3.0 | Antes de começar | "Não há versão para iPhone" → PWA |
| `_comum` 0.3.0 | Solicitar cadastro | Perfis saúde/cuidador sem aviso de nível (e achado A1) |
| `_comum` 0.3.0 | Primeiro acesso | Aba **Chat** nova; rótulo "Pessoas" quando há cuidadores |
| Contato 0.5.0 | §1 e §7.9 | SMS pelo chip Algar: remetente e orientação de spam |
| Contato 0.5.0 | §3 | Sem sala de chat nem selo de camuflagem |
| Contato 0.5.0 | §5 e §7.9 | PEND-F segue aberta (texto pode ficar) |
| Contato 0.5.0 | §8 FAQ | "Tente ligar para a pessoa" conflita com RN-044 (D34, C3); "outro texto" → selo |
| Contato 0.5.0 | frontmatter e rodapé | App 2.27 (68) → 2.29 (69) |
| Demonstração essencial 0.1.0 | inteiro | Linha 7 arquivada; não atualizar (só histórico) |

**Achado A1:** o autocadastro público (`signup-page.tsx`, `AuthService.register`) não consulta capabilities;
só o cadastro pelo painel exige `health` (`users.service.ts:73`). Em N1/N2 alguém pode se cadastrar como
Usuário saúde ou Cuidador e depois não encontrar as funções. Decisão aberta (ver plano).

