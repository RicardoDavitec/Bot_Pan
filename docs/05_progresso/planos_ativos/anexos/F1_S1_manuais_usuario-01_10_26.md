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
   (nesses dois manuais, Perguntas frequentes passa a 9)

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

## Decisões D1–D30 (conversa com a Monica, 15–16/10/2026)

Fonte: `docs/07_doc_academica/manuais/Estudo de criação dos manuais.md` (exportação da conversa, incluída
em 26/11/2026), com as respostas do PO. Até 26/11 só D27–D30 estavam no repositório, numeradas de outro
jeito (ver equivalência abaixo).

| ID | Tema | Decisão do PO | Estado em 26/11 |
|----|------|---------------|-----------------|
| D1 | Pasta da fonte | `docs/07_doc_academica/manuais/` (a árvore `docs/` é gerida pelo molde `toolkit-agentes-skills`) | Vigente; proteção no `atualizar-kit` segue no P6 |
| D2 | Formato | Markdown → HTML + PDF (A4 e A5) | Vigente (P7) |
| D3 | Acesso | Três manuais públicos; Operador em área autenticada | Vigente; hoje são quatro públicos (Titular Pânico, Titular Saúde, Contato, Cuidador) |
| D4 | Canais do MVP | Portal + Sobre agora; ajuda offline no APK junto do PF5 | Vigente (P9, P13) |
| D5 | Cartão A5 | Discreto, com QR; validar com a rede de atendimento | Vigente (P1) |
| D6 | "Verdade do dia" | Manual só descreve o que existe; pendência vira "ainda não disponível" | Vigente |
| D7 | Cronograma | S5 até 10/12/2026 | Substituída pela revisão de 26/11 (até 16/12) |
| D8 | Validação | Publicar em homologação com cláusula ("Documentação em fase de validação, sujeita a alterações sem aviso prévio…" + canal) | Vigente (P6, P10) |
| D9 | Vídeo e Libras | Fase 2, depois de estabilizar as telas | Vigente |
| D10 | `noindex` | Descoberta fácil por perfil (públicos sem `noindex`); observação do PO: ajuda contextual "in loco" | Vigente (P9, P11–P13) |
| D11 | Nome do produto | "o aplicativo" no texto; `{{NOME_APP}}` provisório = "Sistema de Socorro Integrado PMF"; nome único = PEND-E | Vigente |
| D12 | Canal de feedback provisório | Substituído em 26/11 por https://panico.franca.sp.gov.br/fale-conosco (P14) | Encerrada |
| D13 | Canal de feedback | Incluir **P14** (Sobre / Fale conosco) antes da P9 | Vigente; P14 devolvido ao canal na revisão de 26/11 |
| D14 | Piloto | Só Markdown até a P7 | Cumprida |
| D15 | Aviso de celular vigiado (Titular) | PO em 26/11: seguir a recomendação. Aviso **genérico** até a rede de atendimento validar um texto específico | Fechada. Texto em `_comum/aviso-celular-vigiado.md`; entra no P1 |
| D16 | Cadastro do Contato | Contato se cadastra pelo mesmo sistema | Fechada (perfil Contato no autocadastro) |
| D17 | Versão para iPhone | Sem resposta registrada | Resolvida na prática pela PWA (Linha 9) |
| D18 | Link do APK | PO em 26/11: seguir a recomendação. Download **só depois do login**; o manual não publica link direto do arquivo | Fechada. Regra no `ESTILO_MANUAIS.md` e no modelo; a frase entra no módulo comum na próxima versão (P3, D23) |
| D19 | Versão | `MAIOR.MENOR.PATCH-estado` | Vigente |
| D20 | Caminho-fonte no rodapé público | 1 linha no HTML e na última página do PDF; no A5, só versão e data | Vigente (P7) |
| D21 | Operador | Rodapé reduzido, sem caminho nem hash | Vigente |
| D22 | Tag Git | `manual-<id>-vX.Y.Z` | Vigente |
| D23 | Módulo comum | Mudança sobe no mínimo o PATCH de todos os manuais que o incluem | Vigente |
| D24 | "Parte Dois" do texto do PO | Não existe; uso do botão vem do código e das RN | Vigente |
| D25 | Janela inicial do Pânico | Específica do perfil Pânico | Respondida pelo código: aba **Saude**, título **VitaGuard** (D29 do anexo) |
| D26 | Endereço obrigatório | Sim | Revista pela D27 |
| D27 | Endereço | "Recomendado, com aviso de atraso no socorro"; código não muda | Vigente |
| D28 | Três nomes | Aviso fixo no manual até a PEND-E (prioridade) | Vigente |
| D29 | Prazo de aprovação | "Normalmente rápida, sem prazo garantido"; sem citar 24 h | Vigente (**não registrada até 26/11**) |
| D30 | Tela de conta pendente | Nova pendência **PEND-F** (orientar 190/192) | Vigente; PEND-F aberta |

**Equivalência com a tabela gravada em 16/10 (abaixo):** anexo D27 = Estudo D27; anexo D28 (Contato no
autocadastro, Apoio → Convites) = resposta do código à D16; anexo D29 (aba Saude / VitaGuard) = resposta do
código à D25; anexo D30 (três nomes) = Estudo D28. Prevalece a numeração do Estudo; a tabela de 16/10 fica
como histórico.

## Decisões D27–D30 gravadas em 16/10/2026 (histórico; numeração do Estudo prevalece)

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

Os manuais do **Contato de Confiança** (P3) e do **Cuidador** (P4) têm o tópico "Normas e boa conduta no
atendimento" (seção 8; FAQ passa a 9). PO em 26/11: **todas as normas propostas aprovadas**, mais as três
redigidas por ele (C9–C11) e outras na mesma linha (acrescentadas a partir da análise jurídica de
26/11 — `docs/07_doc_academica/Aspectos legais e normas/Analise_Juridica_Botao_do_Panico.md.md` — e da
legislação citada). Texto final de cada item é escrito no P3/P4 em Linguagem Simples.

### Contato de Confiança — pedidos de Pânico (e regras comuns)

| # | Conduta | Fonte |
|---|---------|-------|
| C1 | Responder sempre: **Estou indo ajudar** ou **Não posso atender agora**. Abrir a tela não é responder | SUG-025 (F2.S3.P1) |
| C2 | Segurança própria primeiro: acione **190** antes de qualquer aproximação; não vá sozinho se houver risco | PO; Análise jurídica §7 e medida 4 |
| C3 | Pedido com **selo de camuflagem**: não ligar nem mandar mensagem ao celular da pessoa; usar a sala ou a central | RN-044; PO |
| C4 | Não confrontar, ameaçar ou provocar o agressor; não fazer justiça com as próprias mãos | PO; CP art. 345 (exercício arbitrário) |
| C5 | Sala de chat: escrever só o necessário ao atendimento, com respeito; a conversa fica registrada | RN-035 / RN-036 (N2+) |
| C6 | Sigilo: não repassar localização, áudio, prints ou dados do pedido a terceiros, grupos ou redes sociais | RN-038 / RN-040 / RN-041; LGPD arts. 6º e 46 |
| C7 | Depois do encerramento, se ainda houver risco: 190/192 | RN-042 |
| C8 | Quem não puder mais apoiar sai da lista (Apoio → Deixar) **avisando antes**, para a pessoa não ficar sem rede | PO |
| C9 | "Evite ao máximo o contato físico com os envolvidos. Só interfira em último caso (iminência evidente de agressão física em curso)." | PO (texto revisado só na ortografia) |
| C10 | "Não se deixe envolver emocionalmente nos conflitos. Não participe como coadjuvante ativo das contendas e discussões. Você não é mais um na briga." | PO |
| C11 | "Todas as suas ações devem ter por finalidade sanar e pacificar a situação." | PO |
| C12 | Fale com calma, em tom baixo, sem acusações; não exponha a vítima diante do agressor | Acrescentada (linha C9–C11) |
| C13 | Acolha sem julgar nem culpar a vítima; escute sem pressionar por detalhes | Acrescentada; Lei 11.340/2006 (Maria da Penha) |
| C14 | Respeite as decisões da vítima (denunciar, sair de casa, pedir medida protetiva); ofereça informação, não ordens | Acrescentada |
| C15 | Não revele ao agressor, à família dele ou a terceiros que a pessoa usa o aplicativo, onde ela está ou quem são os contatos; se for pressionado, não informe e acione o 190 | Análise jurídica §7 (quebra de sigilo) |
| C16 | Não filme nem publique a ocorrência; anote fatos (hora, o que viu e ouviu) para relatar às autoridades | Acrescentada; LGPD |
| C17 | Quando a Polícia ou o SAMU chegar, colabore, passe as informações e não atrapalhe o atendimento | Acrescentada |
| C18 | Conheça a rede de apoio: **190** (Polícia), **180** (Central de Atendimento à Mulher), Delegacia da Mulher, CREAS; endereços locais a validar com a central | Análise jurídica medida 1 e 2 |
| C19 | Cuide de você: a ocorrência pode abalar; procure apoio (CVV **188**, rede de saúde) | Análise jurídica §7 (sobrecarga emocional) |

**Tensão a resolver no aceite do P3:** a análise jurídica recomenda instruir o contato a **nunca** se dirigir
ao local (medida 4), e o botão se chama **Estou indo ajudar**. C2 + C9 mantêm a decisão do PO ("só em último
caso"), mas o texto do manual deve deixar claro que "ajudar" é, antes de tudo, acionar as autoridades.
Recomendação para validação jurídica e da central.

### Contato de Confiança — pedidos de Saúde (N3+)

| # | Conduta | Fonte |
|---|---------|-------|
| C20 | Urgência de saúde: ligue **192** primeiro e siga as orientações do SAMU por telefone | F2.S5.P6; L11 (N4) |
| C21 | Não ofereça remédio, comida ou bebida nem mova a pessoa, salvo orientação do SAMU | Acrescentada (validar com o SAMU) |

### Cuidador (N3+)

| # | Conduta | Fonte |
|---|---------|-------|
| U1 | Acionar em nome do titular só em situação real; o acionamento fica registrado com o seu nome | RN-006 revisada (F2.S5.P6) |
| U2 | Urgência de saúde: ligar 192 primeiro; no N4, acompanhar o protocolo do SAMU no chat | F2.S5.P6; L11 |
| U3 | Escopo: ver só eventos de saúde de quem cuida; não buscar outros dados | RN-037 / RN-038 |
| U4 | Dado de saúde é dado sensível: não divulgar diagnóstico, agenda ou mensagens fora do sistema | PO; LGPD arts. 5º II e 11 |
| U5 | Mensagens e sala: linguagem respeitosa, sem decisões clínicas que caibam ao SAMU ou ao médico | PO |
| U6 | Troca de cuidador ou plantão: avisar a central e o titular; não emprestar a conta | PO |
| U7 | Responder sempre ao alerta (Estou indo / Não posso), como o contato | SUG-025 |
| U8 | Respeite a dignidade, a autonomia e a privacidade da pessoa cuidada; explique antes de agir | Acrescentada; Lei 10.741/2003 (Estatuto da Pessoa Idosa); Lei 13.146/2015 (Estatuto da Pessoa com Deficiência) |
| U9 | Não fotografe nem grave a pessoa cuidada fora do que o atendimento exige | Acrescentada; LGPD |
| U10 | Siga só a prescrição médica; não altere remédio nem dose por conta própria | Acrescentada |
| U11 | Mantenha atualizados, com o titular, o perfil de risco e os dados de saúde no aplicativo | Acrescentada; RN-010 |
| U12 | Na chegada do SAMU, informe o que aconteceu, os remédios em uso e o código do alerta | Acrescentada; RN-028 (código público) |
| U13 | Use só a própria conta e o próprio aparelho; não acesse a conta do titular | Acrescentada; F2.S5.P6 (aciona em nome, com a própria conta) |
| U14 | Mesma linha de conduta de C9–C11 em conflito familiar: pacificar, não tomar partido, acionar 190 se houver violência | PO (linha C9–C11) |

**Correção feita no Guia do Contato 0.6.0 (P3, 26/11):** a pergunta frequente não manda mais ligar para a pessoa quando há selo de camuflagem.

## F1.S1.P17 — Matriz manual × nível × superfície (26/11/2026; numerada P14 até a revisão das 07:15)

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
| Áudio | N3 | sim | verificar | D35: 45 s, configurável no painel (P18) |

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
Usuário saúde ou Cuidador e depois não encontrar as funções. Decisão PO 26/11: corrigir no código (PEND-20261126-001).

## Decisões D35–D37 (26/11/2026, PO)

| ID | Decisão | Efeito |
|----|---------|--------|
| **D35** | Áudio do alerta de Saúde: **45 s**, editável em Configurações do painel web (resposta do PO: "45 min", lida como 45 s pelo contexto) | P18 (código); manual P2 diz "45 s, a central pode ajustar" |
| **D36** | Achado A1: corrigir no código (esconder Usuário saúde e Cuidador no autocadastro e bloquear na API abaixo do N3) | PEND-20261126-001 |
| **D37** | D1–D30 recuperadas do Estudo; P14 volta a ser o canal de feedback (D13); a matriz vira P17 | Plano e anexo renumerados |

## Contrato `ajuda.json` (F1.S1.P11, 26/11/2026)

Arquivo: `docs/07_doc_academica/manuais/ajuda.json`. Gerado por `scripts/extract_ajuda.py`.
`scripts/build-manuais.sh --check` falha se o arquivo estiver velho.

Cada item: `id`, `texto` (o miolo de `<!-- ajuda: id -->` até `<!-- /ajuda -->`), `perfil`, `manual`,
`ancora` (`ajuda-<id>`), `nivel_minimo` (o do manual, ou `nivel=N2` no comentário quando houver).

O HTML do build coloca `<a id="ajuda-<id>">` em cada comentário. O id é único. Texto diferente para o mesmo id quebra o check.


