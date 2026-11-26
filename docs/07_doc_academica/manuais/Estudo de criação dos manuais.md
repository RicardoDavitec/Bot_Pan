A partir do projeto de botão do Pânico em: [https://github.com/RicardoDavitec/Bot\_Pan](https://github.com/RicardoDavitec/Bot_Pan), e do pano de implementação anexo e também acessível em: [https://github.com/RicardoDavitec/Bot\_Pan/tree/main/docs/05\_progresso/planos\_ativos](https://github.com/RicardoDavitec/Bot_Pan/tree/main/docs/05_progresso/planos_ativos), crie a melhor estratégia de disponibilização dos manuais a serem criados para atender o item S5 do plano e seus anexos. Entre outros elementos possíveis, vamos discutir e definir: - O melhor formato de codificação dos manuais; (PDF, HTML, MarkDown, etc.); - A melhor forma de disponibilizar (itens de Download no Portal de Download e ou em Sobre/documentos públicos do painel WEB SafeVida, ou outras opções); - Linguagem, estilo, profundidade e nível de detalhamento, estilo de ilustrações, etc dos manuais; - Melhores ferramentas de software zero custo para implementação; - Etc. Vamos editar o plano de implementação, seguindo os critérios de formatação (Skill documente-o-plano e correlatos (na Pasta .cursor/skills do repositório), considerando trabalhar colaborativamente em integração ativa entre eu, você e o agente generativo cursor.Ai), com a finalidade de maximizar eficiência, qualidade e economia e distribuição de esforços entre os envolvidos no processo de implementação.

auditoria\_corretiva\_botpan-01\_10\_26-10\_32.md

58.18 KB

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 4 segundos

Processo de Raciocínio

Olá, professor Ricardo! Vou começar lendo o repositório e a pasta de planos, para alinhar a estratégia com o que já existe, incluindo as skills em `.cursor/skills`.

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Leitor de links

Pensou por 5 segundos

Processo de Raciocínio

Professor Ricardo, antes de propor a estratégia vou ler o anexo S5 e a skill `documente-o-plano`, para que a edição do plano siga o formato do repositório.

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Leitor de links

Pensou por 6 segundos

Processo de Raciocínio

Professor Ricardo, vou ler a skill `documente-o-plano` antes de propor a edição. Assim o texto segue o formato exigido pelo repositório.

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Leitor de links

Pensou por 142 segundos

Processo de Raciocínio

# Estratégia de disponibilização dos manuais (S5): proposta para decidirmos

Olá, professor Ricardo! Li o plano, o anexo `S5\_manuais\_usuario`, o `README` de `planos\_ativos`, a skill `documente-o-plano` e o `GUIA\_USO\_SKILLS`. Não abri o código do Portal de Download, a página Sobre nem as skills `estilo-ricardo-david` e `revisar-docs`. Deixei essas conferências para o Cursor, no prompt da seção 7.


## 1. Leitura crítica: o anexo S5 já está defasado

O anexo foi escrito em 01/10. Desde então S1–S4 mudaram o comportamento do sistema. Se os manuais seguissem o anexo ao pé da letra, nasceriam errados.

| Tema | O anexo S5 diz | Estado real no plano | Ação no manual |
| :-: | :-: | :-: | :-: |
| Áudio | "Áudio de 30 s", consentimento (RN-014) | S4.P8: consentimento específico, versionado e revogável. Sem ele o APK não grava. S4.P4: 30 s no Pânico e 45 s na Saúde | O cartão A5 não pode dizer "grava 30 s" sem a condição do consentimento |
| Cuidador | "Só vê HEALTH (RN-037)" | S4.P6: o cuidador pode **acionar** em nome do titular (RN-006 revisada) | Atualizar o escopo do Manual do Cuidador |
| Encerramento | Não previsto | S4.P9 (RN-042): o grupo recebe SMS e e-mail no encerramento, com texto neutro para o titular | Explicar em todos os manuais, com POP (procedimento operacional padrão) completo para o operador |
| "O que acontece depois" | "Em quanto tempo" | S2.P6: tempos configuráveis no painel (90 s Pânico, 180 s Saúde; 190/192 aos 180 s) | Escrever "por padrão" e nunca prometer tempo fixo |
| Status de entrega | Item genérico | S2.P2: textos exatos "Avisado por app e SMS", "Não conseguimos avisar X" e botão "LIGAR 190 AGORA" | Copiar as strings reais das telas |
| Login e conta | Não citado | S3.P3: login por e-mail, CPF ou celular. S3.P2: conta nasce PENDING | Seção "Primeiro acesso" |
| Retenção | "Por quanto tempo" | Áudio 365 dias (`AUDIO\_RETENTION\_DAYS`), log de busca 90 dias | Informar como "padrão atual", pois é configurável |

**Pendências que os manuais não podem prometer** (devem dizer a verdade):

- **PEND-20261015-002:** alarme com o app fechado no Xiaomi/Poco ainda não funciona.

- **PEND-20261015-001:** responder o SMS ("Estou indo…") não existe.

- **PEND-20261013-001:** o aceite da busca SIGS ainda está aberto.

**Três riscos de formato do próprio plano:**

1. O anexo cita `docs/06\_manuais/`, mas já existe `docs/06\_glpi/`. O `README` do repositório usa `02-arquitetura` e o plano usa `02\_arquitetura`. O Cursor deve conferir a árvore real.

2. A skill diz que códigos "S4 sem fase" são descontinuados (o padrão é F/S/P). Convém rodar `glpi-tree-validate` antes de mexer.

3. Os P1–P5 atuais têm janelas de 2 a 3 dias. A regra V11 pede quebrar tarefas com mais de 4 h de esforço. Por isso proponho acrescentar P6–P10 sem renumerar P1–P5, que podem já ter chamado no GLPI.


## 2. Formato: uma fonte, várias saídas

**Recomendação:** Markdown como fonte única, versionada no Git. Dela saem HTML (principal) e PDF (derivado). O repositório e o Cursor já trabalham em Markdown. Escrever em PDF ou Word criaria duas versões para manter.

| Formato | Papel | Vantagem | Limite |
| :-: | :-: | :-: | :-: |
| **Markdown (.md)** | Fonte única | Diff no Git, o Cursor edita, revisão por pull request (PR) | Leigo não abre |
| **HTML** | Leitura principal (celular e web) | Responsivo, leve, funciona offline no APK, links diretos para trechos, leitor de tela | Não imprime tão bem |
| **PDF A4** | Download e impressão do guia | Estável, circula por WhatsApp e impressão | Pesado, menos acessível se mal gerado |
| **PDF A5 (cartão)** | Entrega no cadastro assistido | Cabe no bolso | Exige design cuidadoso |
| **Vídeo curto legendado (fase 2)** | Reforço para quem lê pouco | Alcance | Caro de manter quando a tela muda |
| DOCX | Descartado | — | Terceira cópia para manter |


## 3. Onde disponibilizar

Ponto central: **nem todo manual deve ser público.** O POP (procedimento operacional padrão) do operador expõe limiares de escalonamento e rotinas internas.

| Manual | Público? | Portal de Download (PDF) | Sobre / docs públicos (HTML) | Dentro do APK (offline) | Painel autenticado | Impresso |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Titular Pânico | Sim | ✔ | ✔ | ✔ (Ajuda no Perfil) | — | ✔ cartão A5 |
| Titular Saúde | Sim | ✔ | ✔ | ✔ | — | ✔ cartão de bolso |
| Contato de Confiança | Sim | ✔ | ✔ | ✔ | — | 1 página |
| Cuidador | Sim | ✔ | ✔ | ✔ | — | — |
| Operador e Admin | **Não** | — | — | — | ✔ rota restrita por perfil | opcional |

**Mecanismos de apoio:**

- **Catálogo único `index.json`**, gerado no build, com perfil, versão, SHA-256 (impressão digital do arquivo), tamanho e se é público. O Portal e a página Sobre leem esse catálogo, então não há lista duplicada para manter.

- **Ajuda contextual:** o botão "Não conseguimos avisar X" leva direto à seção "Se não funcionar". A tela "Proteção do aparelho" leva ao guia Xiaomi. Para isso as âncoras (IDs de seção) precisam ser estáveis.

- **E-mail de aprovação de conta (S3.P2):** incluir o link do manual do perfil, com texto neutro.

- **APK:** o manual embutido depende de novo build. Isso entra junto com o PF5 (distribuição controlada do APK). O MVP (produto mínimo) é Portal + Sobre.

**Cuidados para vítima de violência doméstica** (a validar com a equipe social):

- Nome de arquivo e capa neutros, por exemplo `guia-de-uso-vitaguard.pdf`.

- HTTPS, sem cookies e sem analytics nas páginas dos manuais.

- Cartão A5 discreto, que possa parecer um cartão de contatos úteis.

- Decisão aberta: links públicos mas com `noindex` (não aparecem em buscadores)?


## 4. Linguagem, estilo e profundidade

- **Linguagem Simples** (diretrizes de clareza para o cidadão): frases curtas, voz ativa, uma ideia por frase, nível de leitura equivalente ao Ensino Fundamental II.

- Termo técnico só com explicação entre parênteses, como o anexo já exige e como o senhor prefere.

- Tom calmo e direto, sem culpabilizar a vítima e sem jargão policial.

- Cada manual segue as 7 seções obrigatórias do anexo. "Se não funcionar" aparece **no topo e no fim**, com 190 e 192 em destaque.

| Manual | Profundidade | Extensão alvo | Leitura |
| :-: | :-: | :-: | :-: |
| Titular Pânico | Mínima, para ler **antes** da crise | 1 página resumo + guia de 4–6 páginas | 5 min |
| Titular Saúde | Média | Guia de 6–8 páginas + cartão | 10 min |
| Contato de Confiança | Mínima | 1–2 páginas | 3 min |
| Cuidador | Média | 4–6 páginas | 8 min |
| Operador e Admin | Completa (POP passo a passo) | 15–25 páginas, seções por tarefa | consulta |

**Ilustrações:**

- **Capturas de tela reais** com círculos numerados (①②③) e uma legenda por número. Cor de destaque única e alto contraste.

- **Dados 100% fictícios** (por exemplo "José da Silva", já usado no seed). Nunca dado real, por causa da LGPD (Lei Geral de Proteção de Dados).

- **Diagramas de linha do tempo** ("o que acontece depois") em Mermaid ou SVG, com pictogramas simples.

- **Sem fotos de pessoas** e sem imagens que reforcem estereótipos.

- **Texto alternativo** (descrição para leitor de tela) em toda imagem.

- Capturas do **modo discreto/camuflagem** em quadro separado.


## 5. Ferramentas de custo zero

| Etapa | Ferramenta sugerida (licença livre) | Observação |
| :-: | :-: | :-: |
| Escrita | Markdown + frontmatter (cabeçalho com metadados) | Já é o padrão do repositório |
| MD → HTML | **Pandoc** com um template e CSS únicos | Menos dependências que MkDocs |
| HTML → PDF | **WeasyPrint** (CSS `@page`, A4 e A5) | Gera PDF marcado, melhor para leitor de tela |
| Capturas do painel | **Playwright** (script versionado) | Repetível quando a interface mudar |
| Capturas do APK | `adb exec-out screencap` / `scrcpy` no Poco F5 (opcional: Maestro) | Fluxo guiado por manifesto |
| Anotação | Script (ImageMagick ou Sharp) lendo `capturas.yml` | Evita refazer à mão |
| Diagramas | Mermaid, Excalidraw, Inkscape | Mermaid também renderiza no GitHub |
| Ícones e fonte | Lucide e **Atkinson Hyperlegible** (feita para legibilidade) | Verificar se o web já usa Lucide |
| QR code | `qrencode` | QR no cartão A5 leva ao manual |
| Qualidade | markdownlint, **Vale** (estilo e termos), LanguageTool (pt-BR), **lychee** (links), axe/pa11y (acessibilidade HTML), veraPDF (PDF acessível) | Rodam em script local e no CI |
| Automação | `scripts/build-manuais.sh` (mesmo padrão dos `deploy-s\*-auditoria.sh`) + GitHub Actions | Existe espelho no Gitness, então vale ter versão local que não dependa do CI |

Confirmar versões e licenças no momento da instalação.


## 6. Como dividimos o trabalho (o senhor, eu e o Cursor)

| Atividade | Professor Ricardo | Monica (chat) | Cursor |
| :-: | :-: | :-: | :-: |
| Decisões D1–D9 e priorização | **Decide** | Propõe e argumenta | — |
| Estrutura, texto em Linguagem Simples, FAQ, cartão | Revisa | **Redige** | — |
| Verificar cada afirmação no código (RN, strings, tempos) | — | Marca `\<!-- VERIFICAR --\>` | **Confere** e devolve tabela afirmação → fonte → OK/DIVERGE |
| Template, pipeline, CI, capturas | — | Especifica | **Implementa** |
| Commit, GLPI, deploy, `revisar-docs` | Aprova | — | **Executa** |
| Validação com especialistas e testes com leitores reais | **Conduz** | Prepara roteiro | — |

**Regra de ouro:** nenhum comportamento é afirmado no manual sem fonte (arquivo e trecho). Isso segue o princípio "não inventar RN".

**Economia:**

- O texto longo fica comigo, no chat.

- O Cursor só lê os arquivos citados e só roda o que está no repositório.

- Cada manual vira um ciclo curto: rascunho, verificação, revisão, aceite.

- Estimativa de esforço, não medida: o senhor 20%, eu 40%, o Cursor 40%.


## 7. Decisões para o senhor

| \# | Decisão | Minha recomendação |
| :-: | :-: | :-: |
| D1 | Pasta da fonte | `docs/07\_manuais/` (evita colidir com `06\_glpi`), após o Cursor conferir a árvore |
| D2 | Formato | Markdown → HTML + PDF (A4 e A5) |
| D3 | Acesso | Três manuais públicos; Operador em área autenticada |
| D4 | Canais do MVP | Portal + Sobre agora; ajuda offline no APK junto do PF5 |
| D5 | Cartão A5 | Discreto, com QR; validar com a rede de atendimento |
| D6 | Política da "verdade do dia" | Manual só descreve o que existe; pendências viram "ainda não disponível" |
| D7 | Cronograma | S5 até 10/12/2026, com P6–P10 acrescentados (seção 8) |
| D8 | Validação | 3 leitores por perfil + revisão de privacidade (LGPD/encarregado) antes de publicar |
| D9 | Vídeo e Libras | Fase 2, depois de estabilizar as telas |
| D10 | `noindex` nas páginas | A discutir: descoberta fácil ou menos exposição? |


## 8. Proposta de edição do plano

Segui a skill `documente-o-plano`: P novos ficam em `\[ \]` só com `plan\_\*` (sem `real\_\*`), e a janela de cada filho fica dentro da janela do pai. Mantive P1–P5 com os mesmos códigos e acrescentei P6–P10. O plano principal fica curto, e o detalhe vai para o anexo. Este é um **rascunho condicionado às decisões D1–D10**.

```
Copiar

`\#\# Organograma (linhas S5 a substituir)`


`| Code  | Titulo                                            | Status | Plan ini         | Plan fim         |`

`| ----- | ------------------------------------------------- | ------ | ---------------- | ---------------- |`

`| S5    | Onda 5 - Manuais por perfil                       | \[ \]    | 2026-11-24 09:00 | 2026-12-10 18:00 |`

`| S5.P6 | Fundacao: decisoes, template e glossario          | \[ \]    | 2026-11-24 09:00 | 2026-11-24 13:00 |`

`| S5.P7 | Pipeline zero custo (MD -\> HTML/PDF) e CI         | \[ \]    | 2026-11-24 13:00 | 2026-11-24 17:00 |`

`| S5.P8 | Kit de capturas e ilustracoes                     | \[ \]    | 2026-11-25 09:00 | 2026-11-25 13:00 |`

`| S5.P1 | Manual Titular Panico + cartao A5                 | \[ \]    | 2026-11-25 13:00 | 2026-11-27 18:00 |`

`| S5.P2 | Manual Titular Saude                              | \[ \]    | 2026-11-30 09:00 | 2026-12-01 18:00 |`

`| S5.P3 | Manual Contato de Confianca                       | \[ \]    | 2026-12-02 09:00 | 2026-12-02 13:00 |`

`| S5.P4 | Manual Cuidador                                   | \[ \]    | 2026-12-02 13:00 | 2026-12-03 13:00 |`

`| S5.P5 | Manual Operador e Admin Master (area restrita)    | \[ \]    | 2026-12-03 13:00 | 2026-12-07 18:00 |`

`| S5.P9 | Publicacao: catalogo, Portal, Sobre, painel       | \[ \]    | 2026-12-08 09:00 | 2026-12-08 13:00 |`

`| S5.P10| UAT, revisao LGPD, acessibilidade e aceite        | \[ \]    | 2026-12-08 13:00 | 2026-12-10 18:00 |`


`\#\# S5 - Onda 5 - Manual de usuario segmentado (bloco a substituir)`


`- \[ \] \*\*S5\*\* Manual de usuario segmentado`

`  Publicar cinco manuais (um por perfil) a partir de fonte unica Markdown, com saidas HTML e PDF,`

`  distribuidos por canal conforme o perfil: publicos (Portal de Download, Sobre e ajuda offline no APK)`

`  e restrito (Operador, area autenticada do painel), mais cartao A5 para o cadastro assistido.`

`  Escrever sobre o comportamento real apos S1-S4 e declarar o que ainda nao existe`

`  (PEND-20261015-001, PEND-20261015-002, PEND-20261013-001).`

`  Aceite: cinco manuais revisados em Linguagem Simples, com telas anotadas (dados ficticios) e secao`

`  "Se nao funcionar" (190/192); cada afirmacao rastreada a fonte; build reproduzivel em um comando;`

`  \`index.json\` com versao e SHA-256; Operador inacessivel sem perfil; cartao A5 aprovado.`

`  Detalhe: \`\[anexos/S5\_manuais\_usuario-01\_10\_26.md\](./anexos/S5\_manuais\_usuario-01\_10\_26.md)\``

`  \<!-- glpi: code="S5" plan\_start="2026-11-24 09:00" plan\_end="2026-12-10 18:00" --\>`

`  Ordem de execucao: P6 -\> P7 -\> P8 -\> P1..P5 -\> P9 -\> P10 (P6-P10 acrescentados para nao renumerar P1-P5).`

`  - \[ \] \*\*S5.P6\*\* Fundacao: decisoes, template e glossario`

`    Criterio: decisoes D1-D10 registradas no anexo; template com frontmatter (perfil, versao do manual,`

`    versao minima do app, RN citadas, revisor); glossario; mapa afirmacao -\> fonte; skill`

`    \`estilo-ricardo-david\` lida e aplicada.`

`    \<!-- glpi: code="S5.P6" plan\_start="2026-11-24 09:00" plan\_end="2026-11-24 13:00" --\>`

`  - \[ \] \*\*S5.P7\*\* Pipeline zero custo e CI`

`    Criterio: \`scripts/build-manuais.sh\` gera HTML, PDF A4/A5 e \`index.json\` em um comando; markdownlint,`

`    Vale e lychee no CI; roda local (WSL); sem servico pago.`

`    \<!-- glpi: code="S5.P7" plan\_start="2026-11-24 13:00" plan\_end="2026-11-24 17:00" --\>`

`  - \[ \] \*\*S5.P8\*\* Kit de capturas e ilustracoes`

`    Criterio: manifesto \`capturas.yml\`; Playwright (painel) e adb (APK no Poco F5) com dados ficticios;`

`    callouts numerados, texto alternativo, modo discreto capturado; nenhum dado real.`

`    \<!-- glpi: code="S5.P8" plan\_start="2026-11-25 09:00" plan\_end="2026-11-25 13:00" --\>`

`  - \[ \] \*\*S5.P1\*\* Manual Titular Panico + cartao A5`

`    Criterio: acionamento normal e camuflado; o que acontece apos apertar; ler "Avisado" / "Nao`

`    conseguimos avisar" e ligar 190; consentimento do audio (S4.P8); conta em analise; relogio do aparelho;`

`    seguranca do aparelho; cartao A5 discreto com QR; 7 secoes obrigatorias.`

`    \<!-- glpi: code="S5.P1" plan\_start="2026-11-25 13:00" plan\_end="2026-11-27 18:00" --\>`

`  - \[ \] \*\*S5.P2\*\* Manual Titular Saude`

`    Criterio: perfil de risco (LOW/MEDIUM/HIGH), modo saude no aparelho, vinculo SIGS, fluxo SAMU e`

`    protocolo, audio de 45 s e consentimento, cartao de bolso.`

`    \<!-- glpi: code="S5.P2" plan\_start="2026-11-30 09:00" plan\_end="2026-12-01 18:00" --\>`

`  - \[ \] \*\*S5.P3\*\* Manual Contato de Confianca`

`    Criterio: visualizar != reconhecer; "Estou indo ajudar" / "Nao posso atender agora"; limites do que se`

`    ve (RN-041); aviso de encerramento (RN-042); 1 pagina.`

`    \<!-- glpi: code="S5.P3" plan\_start="2026-12-02 09:00" plan\_end="2026-12-02 13:00" --\>`

`  - \[ \] \*\*S5.P4\*\* Manual Cuidador`

`    Criterio: vinculo com assistido, escopo HEALTH, acionar em nome do titular (S4.P6), agenda e mensagens`

`    diretas; RN-037 conferida contra RN-006 revisada.`

`    \<!-- glpi: code="S5.P4" plan\_start="2026-12-02 13:00" plan\_end="2026-12-03 13:00" --\>`

`  - \[ \] \*\*S5.P5\*\* Manual Operador e Admin Master (area restrita)`

`    Criterio: fila, reconhecimento, sala, importacao SAMU, escalonamento (S2.P6), encerramento com aviso ao`

`    grupo (S4.P9), configuracoes no banco (S4.P10), estacoes, aprovacao de contas (S3.P2) e auditoria.`

`    \<!-- glpi: code="S5.P5" plan\_start="2026-12-03 13:00" plan\_end="2026-12-07 18:00" --\>`

`  - \[ \] \*\*S5.P9\*\* Publicacao`

`    Criterio: Portal e Sobre leem \`index.json\`; Operador em rota autenticada; ancoras estaveis para ajuda`

`    contextual; decisao \`noindex\` (D10) aplicada; deploy-web; ajuda offline no APK junto do PF5.`

`    \<!-- glpi: code="S5.P9" plan\_start="2026-12-08 09:00" plan\_end="2026-12-08 13:00" --\>`

`  - \[ \] \*\*S5.P10\*\* UAT, revisao LGPD, acessibilidade e aceite`

`    Criterio: 3 leitores por perfil achando "Se nao funcionar" em menos de 1 min; revisao de privacidade;`

`    axe/pa11y e veraPDF sem erro grave; \`revisar-docs\`; README de planos\_ativos atualizado;`

`    \`encerrar-sessao\`.`

`    \<!-- glpi: code="S5.P10" plan\_start="2026-12-08 13:00" plan\_end="2026-12-10 18:00" --\>`
```

**Linha sugerida para o `README` de `planos\_ativos`** (Linha 1): "S5 `\[ \]` com estratégia de publicação definida no anexo (fonte única Markdown, HTML+PDF, canais por perfil, P6–P10 acrescentados)."


## 9. Próximo passo: prompt de leitura para o Cursor

Este prompt só lê, não altera nada e não faz commit. Ele roda enquanto o senhor decide D1–D10.

```
Copiar

`Tarefa SOMENTE LEITURA para S5 (Manuais). Nao altere arquivos nem faca commit.`

`Responda em uma tabela "item -\> achado -\> arquivo:trecho".`

`1. Arvore real de docs/ (06\_glpi vs 06\_manuais; 02\_arquitetura vs 02-arquitetura).`

`2. Onde fica o Portal de Download / app-releases (rota web, modulo backend) e a pagina Sobre.`

`3. Como o frontend publica estaticos (Dockerfile.frontend, nginx) e se ha apps/web/public.`

`4. Conteudo de .cursor/skills/estilo-ricardo-david, revisar-docs e .glpi/templates/template-exemplo.md.`

`5. Strings exatas das telas do APK: status de entrega, botoes de reconhecer/recusar, camuflagem,`

`   gesto de acionamento (confirmar se e "3 segundos"), tela Protecao do aparelho.`

`6. RN-006, RN-014, RN-033, RN-037, RN-041, RN-042 em DOMINIO\_REGRAS\_NEGOCIO.md (texto atual).`

`7. Existencia de .github/workflows e disponibilidade de pandoc, weasyprint, node, playwright no WSL.`

`8. Resultado de glpi-tree-validate para o plano atual (so executar a validacao).`
```

Se o senhor responder as decisões D1–D10 (pode ser só "aceito tudo" ou "troco D4 por…"), eu reescrevo o **anexo S5 completo** com a estratégia aprovada, o template de frontmatter e o roteiro dos testes com leitores reais.

Quais decisões o senhor quer discutir primeiro? Sugiro começar por **D3** (o que é público) e **D5** (o cartão A5 discreto), porque afetam a segurança das vítimas.

D1. A estrutura de pastas /Docs é gerida pelo repositório template "toolkit-agentes-skills", então vamos criar sub pasta "manuais" dentro da pasta "07\_doc\_academica"; D2. Ok; D3. Ok; D4. OK; D5. OK; D6. OK; D7. OK; D8. Sistema em Homologação. Publicar com clausula explicativa: "Documentação em fase de validação, sujeito a alterações sem aviso prévio. Se identificar falhas ou erros e sugestões entre em contato pelo canal disponível no link: (https://...Painel Sobre, fale conosco, Ouvidoria ou semelhante. D9. Ok; D10. descoberta fácil e facilitada de acordo com o perfil do usuário. Observação oportuna: Considerar implementar plano de sistema de ajuda em demanda. in loco. ícones de ajuda com link para mensagens explicativas em contextos (Implementação futura ou integrada?) 

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 37 segundos

Processo de Raciocínio

# Decisões D1–D10 registradas, com a ajuda contextual incluída no plano

Olá, professor Ricardo! Todas as decisões ficam registradas. A observação sobre a ajuda em contexto muda o plano, então comento primeiro.

**Nota de transparência:** na resposta anterior citei trechos do anexo `S5\_manuais\_usuario` que não consegui abrir nesta sessão. Peça ao Cursor que confira esses trechos (item 0 do prompt na seção 6) antes de aplicar qualquer edição.


## 1. Ajuda em demanda no local: integrada ou futura?

**Recomendo uma solução híbrida.** Integramos agora só a **fundação** e poucos ícones críticos. A cobertura total fica para depois.

| Camada | Quando | Por quê |
| :-: | :-: | :-: |
| **Fundação** (catálogo `ajuda.json`, extração a partir dos manuais, âncoras estáveis, componente de ícone) | **Agora, na S5** | É barata e evita retrabalho. Se os manuais nascerem sem âncoras estáveis, refazê-los depois custa mais |
| **Ícones nas telas críticas** (cerca de 6 telas no web e no APK) | **Agora, na S5** | São as telas onde a dúvida custa mais |
| **Cobertura total** (todas as telas, tour guiado, busca na ajuda) | **Depois (futuro)** | Depende de as telas estabilizarem. Entra como pendência atemporal (`inserir-pendencia`) |

**Princípio: fonte única.** O texto curto de cada ícone é extraído do próprio manual, de blocos marcados com `\<!-- ajuda: id --\>`. Assim o manual e o balão da tela nunca se contradizem, e não há duas redações para manter.

**Telas prioritárias para os primeiros ícones:**

1. Status de entrega ("Avisado por app e SMS" / "Não conseguimos avisar X").

2. Consentimento do áudio.

3. Botões "Estou indo ajudar" e "Não posso atender agora".

4. Tela "Proteção do aparelho" (Xiaomi/Poco).

5. Conta em análise (PENDING).

6. Painel: encerrar evento e escalonamento (operador).

**Cuidados de segurança:**

- **Nunca colocar ícone de ajuda no botão de acionamento** nem na tela de pânico. Ali nada pode atrasar nem distrair.

- **No modo camuflado**, o ícone é ocultado ou usa texto neutro.

- O balão tem de ser **acessível**: abre por teclado e leitor de tela, e tem rótulo e foco corretos.

- O texto do APK é **embutido** (funciona offline), mas depende do próximo build.

- Os ícones levam ao manual do perfil na âncora exata, pelo link "Saiba mais".


## 2. Consequências das suas decisões

| Decisão | Impacto no plano |
| :-: | :-: |
| **D1** `docs/07\_doc\_academica/manuais/` | O repositório-molde (`toolkit-agentes-skills`) pode sobrescrever essa pasta num `atualizar-kit`. O Cursor deve conferir o perfil `full-skeleton` e proteger a subpasta, por exemplo com um `.kit-ignore` ou equivalente |
| **D8** Publicar em homologação com cláusula | O texto da cláusula vira bloco padrão do template (veja a seção 4). Os manuais nascem como `v0.x-homologacao`, com data e registro de mudanças. O canal de contato precisa existir de fato: se "Sobre/Fale conosco/Ouvidoria" ainda não existir, vira tarefa ou pendência. **Não inventar a URL** |
| **D8** (UAT) | O UAT deixa de bloquear a publicação. A P10 vira "aceite de homologação" e a validação continua depois de publicar |
| **D10** Descoberta fácil por perfil | Os três manuais públicos **sem** `noindex`. Cada perfil acha o seu por 5 caminhos (seção 3). O Operador continua fora de qualquer índice, em rota autenticada |
| Ajuda contextual | Três tarefas novas: P11 (catálogo), P12 (web) e P13 (APK) |

**Ponto de atenção para validar com a rede de atendimento:** descoberta fácil e camuflagem puxam em direções opostas. Para conciliar, os títulos públicos serão neutros, como "Guia de uso VitaGuard", sem "botão do pânico" nem "violência" na capa e no nome do arquivo. No APK em modo camuflado, a Ajuda também fica neutra.


## 3. Descoberta por perfil: 5 caminhos

| \# | Caminho | Quem usa |
| :-: | :-: | :-: |
| 1 | **Página "Ajuda e Manuais"** no Sobre, com cartões "Sou titular / contato de confiança / cuidador" | Visitante e público |
| 2 | **Portal de Download** com os cartões e filtro por perfil, lidos de `index.json` | Quem baixa o APK |
| 3 | **Menu "Ajuda" no painel web** que abre o manual do **perfil logado**. O Operador vê o dele | Usuários autenticados |
| 4 | **Perfil → Ajuda no APK**, com o manual do papel do usuário | Usuários do app |
| 5 | **E-mail de aprovação de conta** (S3.P2) com o link do manual do perfil, em texto neutro | Novos usuários |

Os cinco caminhos leem o mesmo `index.json`. Se um manual mudar de endereço, só o catálogo é alterado.


## 4. Cláusula de homologação (D8): texto padrão

O Cursor aplica este bloco no template do manual, no cabeçalho da página HTML, no rodapé do PDF e no verso do cartão A5. A URL do canal fica como variável até ser confirmada:

```
Copiar

`\> \*\*Documentação em fase de validação.\*\* O sistema está em homologação e este material`

`\> pode ser alterado sem aviso prévio. Se encontrar erros ou tiver sugestões, fale conosco`

`\> pelo canal oficial: \{\{URL\_CANAL\_FEEDBACK\}\} (Sobre → Fale conosco / Ouvidoria).`

`\> Em emergência, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU). Este guia não substitui o atendimento.`
```

Quando for possível, o link "Sugerir correção" de cada seção leva ao canal já indicando manual, versão e seção, por exemplo `?manual=titular-panico&secao=se-nao-funcionar`. Isso facilita o retorno de quem encontrar erros.


## 5. Edição proposta do plano

Aplico as mesmas regras de antes: tarefas novas em `\[ \]`, só com `plan\_\*` e sem `real\_\*`, janelas dos filhos contidas na do pai, e P1–P5 mantidos com os mesmos códigos. O S5 passa a terminar em **11/12/2026**.

### 5.1. Organograma (substituir as linhas S5)

```
Copiar

`| Code   | Titulo                                              | Status | Plan ini         | Plan fim         |`

`| ------ | --------------------------------------------------- | ------ | ---------------- | ---------------- |`

`| S5     | Onda 5 - Manuais por perfil                         | \[ \]    | 2026-11-24 09:00 | 2026-12-11 18:00 |`

`| S5.P6  | Fundacao: template, glossario, clausula, mapa fonte | \[ \]    | 2026-11-24 09:00 | 2026-11-24 13:00 |`

`| S5.P7  | Pipeline zero custo (MD -\> HTML/PDF) e CI           | \[ \]    | 2026-11-24 13:00 | 2026-11-24 17:00 |`

`| S5.P8  | Kit de capturas e ilustracoes                       | \[ \]    | 2026-11-25 09:00 | 2026-11-25 13:00 |`

`| S5.P1  | Manual Titular Panico + cartao A5                   | \[ \]    | 2026-11-25 13:00 | 2026-11-27 18:00 |`

`| S5.P2  | Manual Titular Saude                                | \[ \]    | 2026-11-30 09:00 | 2026-12-01 18:00 |`

`| S5.P3  | Manual Contato de Confianca                         | \[ \]    | 2026-12-02 09:00 | 2026-12-02 13:00 |`

`| S5.P4  | Manual Cuidador                                     | \[ \]    | 2026-12-02 13:00 | 2026-12-03 13:00 |`

`| S5.P5  | Manual Operador e Admin Master (area restrita)      | \[ \]    | 2026-12-03 13:00 | 2026-12-07 18:00 |`

`| S5.P9  | Publicacao e descoberta por perfil                  | \[ \]    | 2026-12-08 09:00 | 2026-12-08 13:00 |`

`| S5.P11 | Ajuda contextual: catalogo ajuda.json e ancoras     | \[ \]    | 2026-12-08 13:00 | 2026-12-08 17:00 |`

`| S5.P12 | Ajuda contextual: icones no painel web              | \[ \]    | 2026-12-09 09:00 | 2026-12-09 13:00 |`

`| S5.P13 | Ajuda contextual: icones no APK (codigo)            | \[ \]    | 2026-12-09 13:00 | 2026-12-09 17:00 |`

`| S5.P10 | Aceite de homologacao e encerramento                | \[ \]    | 2026-12-10 09:00 | 2026-12-11 18:00 |`
```

### 5.2. Bloco S5 (substituir)

```
Copiar

`- \[ \] \*\*S5\*\* Manual de usuario segmentado`

`  Publicar cinco manuais (um por perfil) a partir de fonte unica Markdown em`

`  \`docs/07\_doc\_academica/manuais/\`, com saidas HTML (leitura principal) e PDF A4/A5, distribuidos por`

`  perfil: publicos (Portal de Download, Sobre, menu Ajuda e APK) e restrito (Operador, area autenticada),`

`  mais cartao A5 para o cadastro assistido. Publicados em fase de homologacao com clausula padrao e canal`

`  de feedback. Inclui fundacao de ajuda contextual (icones "?" nas telas criticas), alimentada pelos`

`  proprios manuais. Escreve apenas o comportamento real apos S1-S4 e declara o que ainda nao existe`

`  (PEND-20261015-001, PEND-20261015-002, PEND-20261013-001).`

`  Aceite: cinco manuais em Linguagem Simples, telas anotadas com dados ficticios e secao "Se nao funcionar"`

`  (190/192); clausula de homologacao em todo manual; cada afirmacao com fonte; build em um comando;`

`  \`index.json\` com versao e SHA-256; Operador inacessivel sem perfil; cartao A5 aprovado; 6 icones de ajuda`

`  funcionando no painel (e no APK apos o proximo build).`

`  Decisoes D1-D10 (15-16/10/2026) registradas no anexo. Cobertura total de ajuda contextual: pendencia`

`  futura. Ordem: P6 -\> P7 -\> P8 -\> P1..P5 -\> P9 -\> P11 -\> P12/P13 -\> P10 (P6-P13 acrescentados para nao`

`  renumerar P1-P5).`

`  Detalhe: \`\[anexos/S5\_manuais\_usuario-01\_10\_26.md\](./anexos/S5\_manuais\_usuario-01\_10\_26.md)\``

`  \<!-- glpi: code="S5" plan\_start="2026-11-24 09:00" plan\_end="2026-12-11 18:00" --\>`

`  - \[ \] \*\*S5.P6\*\* Fundacao: template, glossario, clausula e mapa de fontes`

`    Criterio: pasta \`docs/07\_doc\_academica/manuais/\` criada e protegida contra sobrescrita pelo`

`    \`atualizar-kit\`; template com frontmatter (perfil, versao do manual, versao minima do app, RN citadas,`

`    revisor, status \`homologacao\`); clausula padrao; glossario; \`\_fontes.md\` (afirmacao -\> arquivo/trecho);`

`    skills \`estilo-ricardo-david\` e \`revisar-docs\` lidas.`

`    \<!-- glpi: code="S5.P6" plan\_start="2026-11-24 09:00" plan\_end="2026-11-24 13:00" --\>`

`  - \[ \] \*\*S5.P7\*\* Pipeline zero custo e CI`

`    Criterio: \`scripts/build-manuais.sh\` gera HTML, PDF A4/A5 e \`index.json\` em um comando; markdownlint,`

`    Vale e lychee no CI; roda local (WSL); sem servico pago; saida gitignored.`

`    \<!-- glpi: code="S5.P7" plan\_start="2026-11-24 13:00" plan\_end="2026-11-24 17:00" --\>`

`  - \[ \] \*\*S5.P8\*\* Kit de capturas e ilustracoes`

`    Criterio: manifesto \`capturas.yml\`; Playwright (painel) e adb (APK no Poco F5) com dados ficticios;`

`    callouts numerados, texto alternativo, modo discreto capturado; nenhum dado real.`

`    \<!-- glpi: code="S5.P8" plan\_start="2026-11-25 09:00" plan\_end="2026-11-25 13:00" --\>`

`  - \[ \] \*\*S5.P1\*\* Manual Titular Panico + cartao A5`

`    Criterio: acionamento normal e camuflado; o que acontece apos apertar; ler "Avisado" / "Nao`

`    conseguimos avisar" e ligar 190; consentimento do audio (S4.P8); conta em analise; relogio do aparelho;`

`    cartao A5 discreto com QR; 7 secoes obrigatorias; blocos \`ajuda:\` marcados.`

`    \<!-- glpi: code="S5.P1" plan\_start="2026-11-25 13:00" plan\_end="2026-11-27 18:00" --\>`

`  - \[ \] \*\*S5.P2\*\* Manual Titular Saude`

`    Criterio: perfil de risco, modo saude no aparelho, vinculo SIGS, fluxo SAMU e protocolo, audio de 45 s e`

`    consentimento, cartao de bolso, blocos \`ajuda:\`.`

`    \<!-- glpi: code="S5.P2" plan\_start="2026-11-30 09:00" plan\_end="2026-12-01 18:00" --\>`

`  - \[ \] \*\*S5.P3\*\* Manual Contato de Confianca`

`    Criterio: visualizar != reconhecer; "Estou indo ajudar" / "Nao posso atender agora"; limites do que se`

`    ve (RN-041); aviso de encerramento (RN-042); 1 pagina; blocos \`ajuda:\`.`

`    \<!-- glpi: code="S5.P3" plan\_start="2026-12-02 09:00" plan\_end="2026-12-02 13:00" --\>`

`  - \[ \] \*\*S5.P4\*\* Manual Cuidador`

`    Criterio: vinculo com assistido, escopo HEALTH, acionar em nome do titular (S4.P6), agenda e mensagens`

`    diretas; RN-037 conferida contra RN-006 revisada.`

`    \<!-- glpi: code="S5.P4" plan\_start="2026-12-02 13:00" plan\_end="2026-12-03 13:00" --\>`

`  - \[ \] \*\*S5.P5\*\* Manual Operador e Admin Master (area restrita)`

`    Criterio: fila, reconhecimento, sala, importacao SAMU, escalonamento (S2.P6), encerramento com aviso ao`

`    grupo (S4.P9), configuracoes no banco (S4.P10), estacoes, aprovacao de contas (S3.P2) e auditoria;`

`    servido apenas a OPERADOR/ADMIN\_MASTER.`

`    \<!-- glpi: code="S5.P5" plan\_start="2026-12-03 13:00" plan\_end="2026-12-07 18:00" --\>`

`  - \[ \] \*\*S5.P9\*\* Publicacao e descoberta por perfil`

`    Criterio: Portal e Sobre leem \`index.json\`; pagina "Ajuda e Manuais" com cartoes por perfil; menu Ajuda`

`    abre o manual do perfil logado (web e APK); link no e-mail de aprovacao; Operador em rota autenticada;`

`    publicos sem \`noindex\` com titulos neutros; canal de feedback (\{\{URL\_CANAL\_FEEDBACK\}\}) confirmado ou`

`    registrado como pendencia; deploy-web.`

`    \<!-- glpi: code="S5.P9" plan\_start="2026-12-08 09:00" plan\_end="2026-12-08 13:00" --\>`

`  - \[ \] \*\*S5.P11\*\* Ajuda contextual: catalogo e ancoras`

`    Criterio: extracao dos blocos \`\<!-- ajuda: id --\>\` gera \`ajuda.json\` (id, texto curto, perfil, manual,`

`    ancora); ancoras estaveis testadas pelo lychee; contrato do catalogo documentado no anexo.`

`    \<!-- glpi: code="S5.P11" plan\_start="2026-12-08 13:00" plan\_end="2026-12-08 17:00" --\>`

`  - \[ \] \*\*S5.P12\*\* Ajuda contextual: icones no painel web`

`    Criterio: componente \`AjudaIcone\` acessivel (teclado, leitor de tela, foco); 6 telas prioritarias;`

`    link "Saiba mais" na ancora; nenhuma tela de acionamento afetada.`

`    \<!-- glpi: code="S5.P12" plan\_start="2026-12-09 09:00" plan\_end="2026-12-09 13:00" --\>`

`  - \[ \] \*\*S5.P13\*\* Ajuda contextual: icones no APK (codigo)`

`    Criterio: componente equivalente, texto embutido offline; ausente da tela de acionamento; neutro/oculto`

`    no modo camuflado; commit pronto, aceite no proximo build do APK.`

`    \<!-- glpi: code="S5.P13" plan\_start="2026-12-09 13:00" plan\_end="2026-12-09 17:00" --\>`

`  - \[ \] \*\*S5.P10\*\* Aceite de homologacao e encerramento`

`    Criterio: clausula presente em todos os formatos; link "Sugerir correcao" operante; axe/pa11y e veraPDF`

`    sem erro grave; revisao de privacidade dos materiais publicos; leitura de teste por perfil (\>= 1);`

`    \`revisar-docs\`; \`planos\_ativos/README.md\` atualizado; pendencia de cobertura total de ajuda registrada`

`    (\`inserir-pendencia\`); \`encerrar-sessao\`.`

`    \<!-- glpi: code="S5.P10" plan\_start="2026-12-10 09:00" plan\_end="2026-12-11 18:00" --\>`
```


## 6. Prompt para o Cursor (somente leitura)

Este prompt substitui o anterior e já inclui as novas decisões. Ele **não altera arquivos**:

```
Copiar

`Tarefa SOMENTE LEITURA para S5 (Manuais). Nao altere arquivos nem faca commit.`

`Responda em tabela "item -\> achado -\> arquivo:trecho".`


`0. Abra anexos/S5\_manuais\_usuario-01\_10\_26.md e liste: secoes obrigatorias dos manuais, RN citadas,`

`   afirmacoes que divergem do plano atual (S1-S4). Diga se o anexo cita docs/06\_manuais.`

`1. Arvore de docs/: existe 07\_doc\_academica? 02\_arquitetura vs 02-arquitetura?`

`2. atualizar-kit (profile full-skeleton): docs/07\_doc\_academica/manuais seria sobrescrita/removida?`

`   Qual mecanismo de ignore existe?`

`3. Onde ficam: Portal de Download / app-releases (rota web e modulo backend) e pagina Sobre.`

`   Existe "Fale conosco" ou "Ouvidoria"? Qual a URL real?`

`4. Como o frontend serve estaticos (Dockerfile.frontend, nginx, apps/web/public) e como servir um HTML`

`   protegido por perfil (OPERADOR/ADMIN\_MASTER).`

`5. Conteudo de .cursor/skills/estilo-ricardo-david, revisar-docs e .glpi/templates/template-exemplo.md.`

`6. Strings reais do APK e do painel para: status de entrega, reconhecer/recusar, camuflagem, gesto de`

`   acionamento, tela Protecao do aparelho, consentimento do audio, conta em analise, encerrar evento.`

`7. Como o APK e o painel mostram tooltips/popovers hoje; ha biblioteca de UI? Lucide em uso?`

`8. RN-006, RN-014, RN-033, RN-037, RN-041, RN-042 (texto atual).`

`9. .github/workflows e disponibilidade de pandoc, weasyprint, node, playwright, adb no WSL.`

`10. Resultado de glpi-tree-validate no plano atual (so executar a validacao).`
```


## 7. Próximos passos

1. **O senhor:** execute o prompt acima no Cursor e traga a tabela de achados para cá.

2. **Eu:** com as respostas, escrevo o **anexo S5 completo**. Ele traz o template de frontmatter, o contrato de `index.json` e `ajuda.json`, o roteiro de capturas, o `capturas.yml` inicial e o primeiro rascunho do Manual do Contato de Confiança (o mais curto, ideal para validar o estilo).

3. **Cursor:** só aplica a edição do plano (seção 5) depois que o senhor aprovar.

Falta uma decisão para fechar. Quer que o rascunho piloto seja o **Manual do Contato de Confiança** (1 página, risco baixo) ou o **Titular Pânico** (o mais crítico)? Sugiro começar pelo Contato de Confiança, para testar o estilo e o pipeline sem o peso emocional do manual da vítima.

Decisão : Comece pelo "Manual Contato de Confiança". Resultado da consulta ao Cursor: Inventário S5 (somente leitura) item achado arquivo:trecho 0. Seções obrigatórias 7 seções: (1) O que este app faz por você (2) Antes da emergência (3) Na emergência (4) O que acontece depois (5) Se não funcionar → 190/192 (6) Privacidade (7) FAQ docs/05\_progresso/planos\_ativos/anexos/S5\_manuais\_usuario-01\_10\_26.md:19-26 0. RN / SUG citadas no anexo SUG-025, SUG-026, RN-033, RN-014, RN-010, RN-037, RN-041, RN-028, SUG-001, SUG-029 …/S5\_manuais\_usuario-01\_10\_26.md:31-41 0. Cita docs/06\_manuais? Sim — 5 caminhos docs/06\_manuais/MANUAL\_\*.md. Pasta não existe no disco …/S5\_manuais\_usuario-01\_10\_26.md:13-17 · ls docs/ sem 06\_manuais 0. Divergência vs plano S5 atual Plano vigente grava em docs/07\_doc\_academica/manuais/ (não 06\_manuais); anexo tem 63 linhas e não traz D1–D10 / P6–P13 Plano: auditoria\_corretiva\_…md:663-678 · Anexo: 63 linhas 0. Divergência S1–S4 (gesto) Cartão A5: “mantenha o botão pressionado por 3 s”; UI real: pressionar + 3 s para cancelar Anexo :52 · apps/mobile/app/(tabs)/index.tsx:567 0. Divergência RN-006 / cuidador Anexo: cuidador só vê HEALTH (RN-037). S4.P6 revisou RN-006: cuidador aciona em nome do titular DOMINIO\_REGRAS\_NEGOCIO.md:112-135 · Anexo não cita acionamento do cuidador 0. Áudio 45 s Plano S5.P2 pede “áudio de 45 s”; código APK RECORD\_SECONDS = 30; backend tem HEALTH\_AUDIO\_DURATION\_S (45) no plano S4 index.tsx:54 · auditoria\_…md:601,700 0. RN-042 / encerramento Anexo antigo não cita RN-042; plano S5.P3/P5 já cita aviso de encerramento e operador auditoria\_…md:704-713 · DOMINIO\_…md:229-244 1. 07\_doc\_academica? Existe — só README.md esqueleto do kit docs/07\_doc\_academica/README.md:1-3 1. 02\_arquitetura vs 02-arquitetura Canônico: docs/02\_arquitetura. docs/02-arquitetura não existe. Links legados/README raiz ainda apontam hífen docs/00\_visao\_geral/NUMERACAO\_DOCS.md:14 · README.md link docs/02-arquitetura/… 2. atualizar-kit full-skeleton sobrescreve manuais? Sync aplica upgrade-into.sh (camadas K/P/S). docs/07\_doc\_academica não está em PRODUCT\_OWNED → não há proteção automática. Risco de sobrescrita vem sobretudo do bootstrap-into.sh, que faz rsync do kit em 07\_doc\_academica/ scripts/atualizar\_kit.py:197-204 · upgrade-into.sh:99-128 · bootstrap-into.sh:225-230 2. Mecanismo de ignore Preserve só se ∈ P: docs/01\_requisitos/, 05\_progresso/, 07\_homologacao/, 08\_aceite/, etc. Falta incluir docs/07\_doc\_academica/manuais/ em P (é exatamente o critério de S5.P6) upgrade-into.sh:100-128 · auditoria\_…md:681-684 3. Portal Download Rota web autenticada /portal/app → AppDownloadPage; API GET /app-releases apps/web/src/main.tsx:211-215 · app-download-page.tsx:40 3. App-releases admin Painel /admin/distribuicao; API /admin/app-releases · módulo apps/backend/src/app-releases/ main.tsx:178-181 · admin-distribution-page.tsx:124 3. Sobre /admin/sobre → AdminAboutPage (versão painel/APK + link políticas) main.tsx:106-110 · admin-about-page.tsx:25-54 3. Fale conosco / Ouvidoria Não há rota/página “Fale conosco” no app. “Ouvidoria” só em tentativa DNS antiga apontando para appouvidoria.com.br TENTATIVA\_2026-04-06\_DNS\_…OUVIDORIA.md · plano S5 usa \{\{URL\_CANAL\_FEEDBACK\}\} ainda placeholder (auditoria\_…md:719) 3. URL pública típica Download: [https://panico.franca.sp.gov.br/portal/app](https://panico.franca.sp.gov.br/portal/app) (SMS aprovação); políticas /politicas/ account-approval-notice.service.ts:11 · admin-about-page.tsx:51 4. Estáticos frontend Build Vite → Dockerfile.frontend copia apps/web/dist/ para nginx; nginx.conf root /usr/share/nginx/html, SPA try\_files, /api/ proxy backend Dockerfile.frontend:14-22 · docker/frontend/nginx.conf:7-61 4. apps/web/public Contém politicas/, termos/, imagens — servidos como estáticos públicos apps/web/public/ (listagem) 4. HTML por perfil OPERADOR/ADMIN Padrão atual: SPA React com RequireAuth + RequireCapability (ex.: /portal, /admin/\*). Não há HTML estático com auth nativo. Para manuais restritos: rota autenticada (como /admin/…) ou proxy auth\_request; não misturar em public/ sem guarda main.tsx:190-215 (portal) · guards em route-guards.tsx 5. estilo-ricardo-david Guia de voz ensaística (livro/ciência/filosofia), 4 tempos fato→analogia→formalização→ampliação — não é Linguagem Simples de manual de emergência .cursor/skills/estilo-ricardo-david/SKILL.md:1-52 5. revisar-docs Auditoria de estrutura/links/índices em docs/; não gera manuais .cursor/skills/revisar-docs/SKILL.md:1-28 5. Template GLPI Arquivo real: .glpi/templates/template-example.md (não template-exemplo.md) — plano F/S/P de exemplo .glpi/templates/template-example.md:1-20 6. Status entrega ✓ Avisado / ✓ Avisado por app e SMS / Enviando aviso... / ✗ Nao conseguimos avisar \{nome\} apps/mobile/lib/delivery-status.ts:20-27 6. Reconhecer / recusar (contato) Estou indo ajudar · Nao posso atender agora apps/mobile/app/(tabs)/received/\[id\].tsx:238,245 6. Camuflagem App “Calorias Facil”; push pizza: título Atualizacao do pedido / corpo A sua pizza esta a caminho! (RN-033) camouflage-copy.ts:1-14 · DOMINIO\_…md:487-497 6. Gesto acionamento “pressione o botão. Você terá 3 segundos para cancelar.” (interruptor on/off, não hold 3 s) index.tsx:567 6. Proteção do aparelho Stack title Protecao do aparelho; tela device-protection.tsx (guia Xiaomi/OEM) \_layout.tsx:220 · device-protection.tsx:38-39 6. Consentimento áudio Alert Gravar áudio no alerta? + Perfil Gravar áudio ao acionar o alerta index.tsx:321-322 · profile.tsx:595-598 6. Conta em análise Cadastro: “pendente de aprovacao…”; login notice: “Aguarde aprovação administrativa…”; API login: Conta pendente de aprovação; guard: Conta indisponivel. register.tsx:190 · login.tsx:66 · auth.service.ts:331 · jwt-auth.guard.ts:35 6. Encerrar evento (painel) Botão Encerrar selecionado · modal Encerrar evento pela central / Encerrar e avisar o grupo events-map-page.tsx:818-820 · operator-close-modal.tsx:108,173 7. Tooltips / UI lib Sem Radix/Tippy/lucide-react no package.json. Tooltips = atributo HTML title=…. Ícones via uiGlyph (mapa de nomes Lucide, sem pacote Lucide) apps/web/package.json:13-18 · ui-glyphs.ts:19-20 · ex. events-live-sidebar.tsx:227 8. RN-006 Só titular ACTIVE aciona próprio; revisada S4.P6: cuidador pode acionar SAÚDE/PÂNICO em nome do titular (onBehalfOfUserId), modo nunca camuflado DOMINIO\_REGRAS\_NEGOCIO.md:112-135 8. RN-014 Áudio ~30 s padrão; consentimento específico versionado; sem consentimento não grava mas alerta não é recusado; retenção 365 d DOMINIO\_…md:288-300 8. RN-033 Em CAMOUFLAGE, recibo de leitura ao titular: “Atualizacao do pedido” / “A sua pizza esta a caminho!” DOMINIO\_…md:487-497 8. RN-037 Cuidador só vê eventos HEALTH dos titulares que cuida DOMINIO\_…md:579-583 8. RN-041 Contato só vê eventos após acceptedAt (ou createdAt legado) DOMINIO\_…md:612-616 8. RN-042 OPERADOR/ADMIN\_MASTER encerra (contato frustrado / efetivo / inatividade) e avisa grupo SMS+e-mail DOMINIO\_…md:229-244 9. Workflows .github/workflows/: ci-deploy.yml, ci.yml.example, mobile-release.yml, oncoto\_oncovo.yml — CI exemplo é placeholder ci.yml.example:1-12 9. pandoc / weasyprint Ausentes no WSL (command not found) shell check 9. node Presente (/usr/bin/node) shell 9. playwright Não instalado em apps/web (npm ls vazio) shell 9. adb Não no PATH Linux; disponível via Windows SDK: /mnt/c/Users/…/platform-tools/adb.exe shell 10. glpi-tree-validate --from=.md → ERRO: Expecting value (espera JSON, não markdown). --remote --project-code=bot-pan → falha rede CONNECT tunnel … 403 / initSession. Validação não concluiu nesta estação saída do comando · help: --from JSON / --remote Notas para S5.P6 (sem implementar) (Criadas pelo agenet cursor.) Atualizar o anexo S5 (ainda fala 06\_manuais; plano já usa 07\_doc\_academica/manuais). Incluir docs/07\_doc\_academica/ (ou /manuais/) em PRODUCT\_OWNED do upgrade-into.sh antes de gerar conteúdo. estilo-ricardo-david não substitui “Linguagem Simples” de manual de emergência — usar com critério ou adaptar o brief. Para validar a árvore GLPI: gerar JSON via glpi-retro-scan ou rodar --remote fora do sandbox/rede bloqueada.

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 23 segundos

Processo de Raciocínio

# Piloto: Manual do Contato de Confiança, com os achados do Cursor incorporados

Olá, professor Ricardo! O inventário do Cursor corrigiu alguns pontos da minha proposta anterior. Primeiro os ajustes, depois o manual-piloto.


## 1. Ajustes causados pelo inventário

| \# | Achado do Cursor | Consequência | Ação |
| :-: | :-: | :-: | :-: |
| 1 | O gesto real é: **pressionar o botão e ter 3 s para cancelar**. Não é segurar 3 s. | O anexo antigo está errado. Isso afeta o manual do Titular, não o do Contato. | Corrigir no anexo e no P1 |
| 2 | O **Portal `/portal/app` exige login** (`RequireAuth`). | Ele não é público. O "download público" precisa de outro caminho. | Manuais públicos em estático: `apps/web/public/manuais/` → `https://panico.franca.sp.gov.br/manuais/...` (nginx serve antes do SPA, como já ocorre com `politicas/` e `termos/`). Link "Ajuda" na tela de login. O Portal ganha o cartão do perfil depois do login. |
| 3 | O manual do **Operador não pode ficar no `dist/`**, porque o bundle é público. | Risco de vazamento do POP (procedimento operacional padrão). | Servir por endpoint do backend protegido por perfil (`OPERADOR` e `ADMIN\_MASTER`), no mesmo padrão do áudio com token. Não usar `public/`. |
| 4 | **Não existe "Fale conosco" nem Ouvidoria** no app. `\{\{URL\_CANAL\_FEEDBACK\}\}` não tem destino. | A cláusula de homologação aponta para um canal inexistente. | Criar a **P14** (abaixo). Até lá, usar o e-mail institucional definido pelo senhor. **Não inventei endereço.** |
| 5 | `upgrade-into.sh` só preserva pastas da lista `PRODUCT\_OWNED`. O `bootstrap-into.sh` faz `rsync` sobre `07\_doc\_academica/`. | A pasta dos manuais pode ser sobrescrita. | **Primeiro passo da P6:** incluir `docs/07\_doc\_academica/manuais/` em `PRODUCT\_OWNED` (no repositório-molde `toolkit-agentes-skills`) |
| 6 | `estilo-ricardo-david` é voz ensaística (fato → analogia → formalização), não Linguagem Simples. | Não serve para manual de emergência. | Criar o brief `ESTILO\_MANUAIS.md` com as regras da seção 3. Essa skill fica só para textos de divulgação |
| 7 | Sem `pandoc` nem `weasyprint` no WSL. Sem Playwright. O `adb` só existe como `adb.exe` do Windows. | O pipeline precisa de instalação. | P7: `apt install pandoc weasyprint`, Playwright em pasta própria (`tools/manuais/`, para não poluir `apps/web`) e `ADB=/mnt/c/.../adb.exe` no script. O CI atual é um placeholder, então o build local vem primeiro |
| 8 | Tooltips hoje são `title=""`. Não há Radix nem pacote Lucide. | `title` não funciona em toque nem em leitor de tela. | P12/P13 criam um `AjudaIcone` próprio e leve (botão com `aria-expanded` e balão). Sem dependência nova |
| 9 | `RECORD\_SECONDS = 30` no APK, enquanto o backend tem 45 s para a Saúde. | Há divergência de código. | O manual diz **"cerca de 30 segundos"**. Abrir pendência para o Cursor verificar se o APK deve ler `HEALTH\_AUDIO\_DURATION\_S` |
| 10 | `glpi-tree-validate` falhou por rede e porque espera JSON. | Árvore GLPI não validada. | Rodar `glpi-retro-scan` e depois o validate com rede liberada. Não bloqueia o texto |
| 11 | O nome do produto aparece como **VitaGuard** (APK), **SafeVida** (painel, segundo o senhor) e "Calorias Fácil" (camuflagem). | Os manuais precisam de um nome único. | Usei `\{\{NOME\_APP\}\}`. **Decisão D11 para o senhor.** |

**Nova tarefa sugerida (P14), a encaixar antes da P9:**

```
Copiar

`- \[ \] \*\*S5.P14\*\* Canal de feedback publico (Sobre / Fale conosco)`

`  Criterio: pagina ou bloco "Fale conosco" acessivel sem login (e em /admin/sobre); canal definido pelo PO`

`  (e-mail institucional ou formulario); parametros \`manual\`, \`versao\` e \`secao\` prefilled; URL substitui`

`  \`\{\{URL\_CANAL\_FEEDBACK\}\}\` nos manuais; sem coleta de dado pessoal alem do necessario (LGPD).`

`  \<!-- glpi: code="S5.P14" plan\_start="2026-12-08 09:00" plan\_end="2026-12-08 13:00" --\>`
```

Se a P14 entrar, a P9 passa para 13:00–17:00 do mesmo dia e a P11 para 09/12. Ajusto as janelas quando o senhor aprovar.


## 2. Template de frontmatter (P6)

Cabeçalho de todo manual em `docs/07\_doc\_academica/manuais/`:

```
Copiar

`---`

`id: contato-de-confianca          \# slug estavel (vira URL e chave no index.json)`

`titulo: "Guia do Contato de Confiança"   \# neutro, sem "pânico" nem "violência"`

`perfil: CONTATO\_CONFIANCA         \# TITULAR\_PANICO | TITULAR\_SAUDE | CONTATO\_CONFIANCA | CUIDADOR | OPERADOR`

`publico: true                     \# false = servido so por endpoint autenticado`

`versao\_manual: 0.1.0-homologacao`

`status: homologacao`

`versao\_minima\_app: "A CONFIRMAR"  \# preencher com a versao do APK testado`

`atualizado\_em: 2026-10-16`

`rn: \[RN-041, RN-042, RN-033\]`

`sugs: \[SUG-025, SUG-026\]`

`revisores: \[\]                     \# preencher na revisao`

`fontes: \_fontes.md`

`---`
```

Significado dos campos principais:

- **`id`** (identificador): nome estável do manual. O `index.json` e as âncoras dependem dele.

- **`publico`**: define o canal de entrega (estático público ou endpoint autenticado).

- **`rn`** (regras de negócio) e **`sugs`** (sugestões da auditoria): ligam o texto às regras de origem.


## 3. Brief de estilo (resumo do `ESTILO\_MANUAIS.md`)

1. Frases de até 20 palavras e voz ativa. Uma ideia por frase.

2. Linguagem Simples (leitura de Ensino Fundamental II).

3. Instruções em verbos no imperativo, como "Toque em…" e "Abra…".

4. Texto exato dos botões entre **negrito**, copiado do código, sem aspas decorativas.

5. Sigla ou termo técnico só com explicação entre parênteses na primeira vez.

6. Sem culpar a vítima nem o contato. Nada de "você deveria ter…".

7. Não prometer tempo, entrega nem funcionalidade que não existe. Usar "por padrão", "pode" e "ainda não".

8. **"Se não funcionar" no topo e no fim**, com 190 e 192.

9. Marcador `\<!-- VERIFICAR: ... --\>` em tudo que depende de confirmação no código.

10. Blocos `\<!-- ajuda: id --\>` para os textos que viram balão de ajuda.


## 4. Rascunho do manual: Contato de Confiança

Este é o texto para `docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md`. Os marcadores `VERIFICAR` são tarefa do Cursor (seção 5).

```
Copiar

`---`

`id: contato-de-confianca`

`titulo: "Guia do Contato de Confiança"`

`perfil: CONTATO\_CONFIANCA`

`publico: true`

`versao\_manual: 0.1.0-homologacao`

`status: homologacao`

`versao\_minima\_app: "A CONFIRMAR"`

`atualizado\_em: 2026-10-16`

`rn: \[RN-041, RN-042, RN-033\]`

`sugs: \[SUG-025, SUG-026\]`

`fontes: \_fontes.md`

`---`


`\> \*\*Documentação em fase de validação.\*\* O sistema está em homologação e este material`

`\> pode ser alterado sem aviso prévio. Se encontrar erros ou tiver sugestões, fale conosco`

`\> pelo canal oficial: \{\{URL\_CANAL\_FEEDBACK\}\} (Sobre → Fale conosco / Ouvidoria).`

`\> Em emergência, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU). Este guia não substitui o atendimento.`


`\# Guia do Contato de Confiança`


`\*\*Para quem é:\*\* para você, que foi escolhida ou escolhido por alguém para receber um aviso de ajuda.`

`\*\*Tempo de leitura:\*\* 3 minutos.`


`\#\# Em perigo agora? Ligue antes de ler`


`- \*\*190\*\*: Polícia`

`- \*\*192\*\*: SAMU (urgência de saúde)`


`O aplicativo ajuda a avisar pessoas, mas \*\*não substitui\*\* a Polícia nem o SAMU.`


`---`


`\#\# 1. O que o aplicativo faz por você`


`Uma pessoa que você conhece usa o \{\{NOME\_APP\}\} para pedir ajuda. Ela escolheu você como`

`\*\*Contato de Confiança\*\* (pessoa que recebe o aviso).`


`Quando ela pede ajuda, você recebe:`


`- um aviso no celular (notificação) e uma mensagem de texto (SMS);`

`- no aplicativo, o \*\*local aproximado\*\* dela e, se ela permitiu, um \*\*áudio curto\*\*.`


`\<!-- ajuda: contato-o-que-faz --\>`

`Você não precisa fazer nada até receber um aviso. Quando receber, abra o aplicativo e escolha`

`uma resposta: ajudar ou informar que não pode agora.`

`\<!-- /ajuda --\>`


`\#\# 2. Antes de uma emergência (faça uma vez)`


`1. \*\*Aceite o convite.\*\* Você recebe um convite para ser contato. Só depois de aceitar você passa`

`   a receber avisos. \<!-- VERIFICAR: texto e fluxo exatos do convite/aceite no APK --\>`

`2. \*\*Entre no aplicativo\*\* com seu e-mail, CPF ou celular. Se aparecer "Aguarde aprovação`

`   administrativa", sua conta está em análise. Espere a liberação.`

`3. \*\*Permita as notificações\*\* quando o celular pedir. Sem isso, o aviso pode não chegar.`

`4. \*\*Mantenha o celular com som ligado e com internet\*\* sempre que puder.`

`5. \*\*Celular Xiaomi / Poco?\*\* Abra \*\*Perfil → Permissões de alerta → Proteção do aparelho\*\* e`

`   siga os passos. \<!-- VERIFICAR: caminho exato de menu até device-protection --\>`


`\<!-- ajuda: contato-xiaomi --\>`

`Em alguns celulares (Xiaomi, Poco), o sistema fecha o aplicativo para economizar bateria. Isso pode`

`atrasar o aviso. O guia \*\*Proteção do aparelho\*\* mostra o que ajustar.`

`\*\*Importante:\*\* mesmo com os ajustes, o alarme com o aplicativo totalmente fechado \*\*ainda não é`

`garantido\*\* nesses aparelhos. Não conte só com ele.`

`\<!-- /ajuda --\>`


`\#\# 3. Quando você recebe um aviso`


`1. \*\*Abra o aplicativo\*\* pela notificação ou pelo ícone.`

`2. \*\*Veja o local e, se houver, ouça o áudio.\*\* Abrir a tela só registra que você \*\*viu\*\*.`

`   Isso \*\*não\*\* avisa que você vai ajudar.`

`3. \*\*Escolha uma resposta:\*\*`

`   - \*\*Estou indo ajudar\*\*: você avisa que vai atender.`

`   - \*\*Não posso atender agora\*\*: você avisa que não consegue. Isso ajuda a central a`

`     procurar outra pessoa mais rápido.`


`\<!-- ajuda: contato-ver-vs-responder --\>`

`\*\*Ver não é responder.\*\* Quando você só abre a tela, a central sabe que você viu, mas \*\*não sabe\*\*`

`se você vai ajudar. Toque em \*\*Estou indo ajudar\*\* ou \*\*Não posso atender agora\*\*.`

`\<!-- /ajuda --\>`


`4. \*\*Se for ajudar, avise a Polícia ou o SAMU.\*\* Não vá sozinha ou sozinho se houver risco.`

`   Em dúvida, ligue \*\*190\*\*.`


`\#\# 4. O que acontece depois`


`- A pessoa que pediu ajuda vê que o aviso foi enviado. Se você respondeu, ela vê isso.`

`- A \*\*central de atendimento\*\* acompanha o pedido. Por padrão, se ninguém confirma dentro do tempo`

`  definido pela central, ela recebe um alerta e os contatos podem ser avisados de novo.`

`  \<!-- VERIFICAR: o tempo e a forma do segundo aviso; dizer "por padrão", nunca um número fixo --\>`

`- Se todos os contatos escolherem \*\*Não posso atender agora\*\*, a central assume o acompanhamento.`

`- Quando a central \*\*encerra\*\* o pedido, você recebe um aviso por \*\*SMS e e-mail\*\*.`

`  \<!-- VERIFICAR: texto do aviso de encerramento recebido pelo contato --\>`


`\#\# 5. Se não funcionar`


`| Situação | O que fazer |`

`|---|---|`

`| Recebi só o SMS e não abre o aplicativo | Abra o aplicativo manualmente. Se não carregar, \*\*ligue 190\*\* ou \*\*192\*\* |`

`| Não recebi aviso nenhum, mas a pessoa disse que pediu ajuda | Ligue para ela. Se não atender, \*\*ligue 190\*\* |`

`| O aplicativo diz "Conta indisponível" ou "Conta pendente" | Sua conta está em análise ou inativa. Fale com a pessoa que te convidou. Por enquanto, use \*\*190\*\* ou \*\*192\*\* |`

`| O alarme não tocou com o celular bloqueado | Veja o guia de Proteção do aparelho (item 2). Em caso de dúvida, confira as mensagens do celular |`

`| Quero responder pelo SMS | \*\*Ainda não é possível.\*\* O SMS é só um aviso para abrir o aplicativo |`


`\*\*Emergência: 190 (Polícia) · 192 (SAMU).\*\*`


`\#\# 6. Privacidade: o que você vê e o que não vê`


`\<!-- ajuda: contato-privacidade --\>`

`- Você vê \*\*apenas pedidos feitos depois que você aceitou o convite\*\*. Pedidos antigos não aparecem.`

`- Você vê o \*\*nome e o telefone\*\* da pessoa. \*\*Não\*\* vê CPF nem e-mail dela.`

`- Cada vez que alguém ouve um áudio, isso fica \*\*registrado\*\*.`

`- O áudio só existe se a pessoa \*\*autorizou\*\* a gravação.`

`- \*\*Não compartilhe\*\* localização, áudio ou prints com quem não precisa saber.`

`\<!-- /ajuda --\>`


`Os dados são tratados conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).`

`\<!-- VERIFICAR: link da política de privacidade em /politicas/ e prazo de retenção do áudio (padrão 365 dias) --\>`


`\#\# 7. Perguntas frequentes`


`\*\*A pessoa sabe que eu vi o pedido?\*\*`

`O sistema registra a visualização, e a pessoa pode ver o status das respostas. \<!-- VERIFICAR: o que o titular enxerga e quando --\>`


`\*\*Posso recusar?\*\*`

`Pode. Toque em \*\*Não posso atender agora\*\*. Isso não é falha sua: a central procura outra pessoa.`


`\*\*Posso sair da lista de contatos?\*\*`

`\<!-- VERIFICAR: existe a função de desvincular no APK do contato? Se não, escrever "ainda não" e indicar o canal de feedback --\>`


`\*\*E se eu estiver longe?\*\*`

`Responda com sinceridade. Se puder, \*\*ligue 190\*\* e informe o local que aparece no aplicativo.`


`\*\*O aviso pode ser falso ou ter engano?\*\*`

`Pode ocorrer. Se estiver em dúvida, tente ligar para a pessoa. Se não conseguir contato, \*\*ligue 190\*\*.`


`\*\*Por que o aviso às vezes vem com outro texto?\*\*`

`Em alguns casos a pessoa usa um modo discreto no próprio celular. Isso não muda o aviso que \*\*você\*\*`

`recebe como contato. \<!-- VERIFICAR: confirmar que o aviso ao contato nunca e camuflado (RN-033 trata do titular) --\>`


`---`


`\*Versão 0.1.0-homologação · 16/10/2026 · Dúvidas ou erros neste guia: \{\{URL\_CANAL\_FEEDBACK\}\}\*`
```


## 5. Mapa de fontes para o Cursor (`\_fontes.md` inicial)

Tarefa de leitura que o Cursor deve devolver em tabela: afirmação, arquivo e trecho, e OK ou DIVERGE.

| \# | Afirmação do manual | Onde o Cursor deve conferir |
| :-: | :-: | :-: |
| 1 | Contato recebe push e SMS | `panic-escalation.worker.ts`, `panic-events.service.ts` (notificação aos contatos) |
| 2 | Vê local e áudio | `apps/mobile/app/(tabs)/received/\[id\].tsx`, `PanicAudioService` |
| 3 | Abrir a tela só registra visualização | `panic-ack-semantics.spec.ts`, `markAsRead` (S2.P1) |
| 4 | Botões **Estou indo ajudar** / **Não posso atender agora** | `received/\[id\].tsx:238,245` (já confirmado) |
| 5 | Se todos recusam, a central assume (volta a OPEN e escala) | S2.P1 e `escalation-policy.ts` |
| 6 | Aviso de encerramento por SMS e e-mail ao grupo | `operator-close.service` e RN-042 |
| 7 | Vê só eventos após aceitar o vínculo; só nome e telefone | RN-041, `contactFacingSelect` (S3.P1) |
| 8 | Escuta de áudio registrada | `panic\_audio\_listened` (S1.P2) |
| 9 | Áudio só com consentimento | RN-014 e `audio-consent.spec.ts` |
| 10 | Mensagens "Conta pendente de aprovação" e "Conta indisponível" | `auth.service.ts:331`, `jwt-auth.guard.ts:35` (já confirmado) |
| 11 | Resposta por SMS não existe | PEND-20261015-001 |
| 12 | Convite: fluxo e texto de aceite | `contacts/` (backend) e telas do APK |
| 13 | Existe função de sair da lista de contatos? | `contacts.service` e telas do APK |
| 14 | Aviso ao contato nunca é camuflado | RN-033 e `camouflage-copy.ts` |
| 15 | Caminho de menu até "Proteção do aparelho" | `\_layout.tsx:220`, `alert-permissions` |


## 6. Capturas necessárias (para o P8)

Todas com dados fictícios (por exemplo "José da Silva") e círculos numerados:

1. Tela do convite para ser contato.

2. Notificação de aviso recebido.

3. Detalhe do alerta recebido, com local, áudio e os dois botões.

4. Status "Avisado por app e SMS" e a variante de falha.

5. Tela **Proteção do aparelho** (guia Xiaomi).

6. Aviso de encerramento (SMS e e-mail com texto de exemplo).


## 7. Decisões para fechar o piloto

| \# | Decisão | Minha recomendação |
| :-: | :-: | :-: |
| D11 | Nome do produto nos manuais | Um nome público único. Se ainda não houver, usar "o aplicativo" no texto e `\{\{NOME\_APP\}\}` apenas na capa |
| D12 | Canal de feedback provisório (P14) | E-mail institucional da equipe até existir o "Fale conosco". **Informe o endereço** que posso usar |
| D13 | Incluir a P14 e mover a P9 e a P11 | Sim |
| D14 | O piloto fica só em Markdown até a P7, ou já gero a primeira versão HTML? | Só Markdown agora. O HTML vem quando o pipeline existir |


## 8. O que vai para o Cursor agora

Peça ao Cursor, **em duas etapas separadas** (a segunda só depois da sua aprovação):

**Etapa A (leitura):** confira a tabela da seção 5 e devolva "afirmação → fonte → OK/DIVERGE". Responda também: (a) o contato pode se desvincular no APK? (b) o texto do aviso de encerramento que o contato recebe; (c) a versão do APK testada.

**Etapa B (escrita, só após o senhor aprovar):**

1. Incluir `docs/07\_doc\_academica/manuais/` em `PRODUCT\_OWNED` (`upgrade-into.sh`).

2. Atualizar o anexo S5 (`06\_manuais` → `07\_doc\_academica/manuais`; correção do gesto: pressionar e ter 3 s para **cancelar**).

3. Aplicar a edição do plano (seção 5 da resposta anterior, mais a P14).

4. Criar `ESTILO\_MANUAIS.md`, o template e o `manual.md` piloto com as correções da etapa A.

Posso também reescrever o anexo S5 completo agora, com D1–D14, o contrato de `index.json` e `ajuda.json`, o `capturas.yml` e este piloto incorporado. Prefere que eu faça isso já, ou aguardamos a resposta do Cursor à etapa A?

D11. Nome Público Único por decidir. Usar "o aplicativo" e \{\{NOME\_APP\}\} provisório = "Sistema de Socorro Integrado PMF" D12. Usar provisoriamente ricardodavid@franca.sp.gov.br - Analista de sistemas responsável. D13. SIM D14. Só Markdown agora Resposta da etapa A: Tabela → afirmação → fonte → OK/DIVERGE Afirmação (anexo) Fonte no código / RN Veredito Visualizar ≠ reconhecer (abrir a tela não basta) DOMINIO\_REGRAS\_NEGOCIO.md RN-009; botões Estou indo ajudar / Nao posso atender agora em received/\[id\].tsx OK Status de entrega: vítima lê “não conseguimos avisar” delivery-status.ts: ✗ Nao conseguimos avisar \{nome\} OK Camuflagem: push “A sua pizza esta a caminho!” RN-033; notifyOwnerOfReadReceipt / DOMINIO\_…md:487-497 OK Áudio de 30 s + consentimento APK RECORD\_SECONDS = 30; alert/perfil de consentimento; RN-014. Plano S5.P2 fala 45 s em saúde (HEALTH\_AUDIO\_DURATION\_S) OK no APK atual (30 s); parcial se o manual de saúde afirmar só 30 s sem citar 45 s no backend Perfil de risco LOW/MEDIUM/HIGH muda algo Labels Baixo/Médio/Alto no APK; RN-010: gravado/exibido, não muda roteamento SAMU sozinho OK (existe); manual deve não exagerar o efeito operacional Cuidador só vê HEALTH RN-037 OK para visão; DIVERGE se o manual omitir S4.P6 (cuidador aciona em nome do titular) Contato não vê o passado (pré-vínculo) RN-041 contactAccessSince OK Código público + dígito verificador RN-028 OK Relógio: manter data/hora automáticas SUG-001 / S1.P1 (não recusa alerta) OK como orientação; sistema não bloqueia se o relógio estiver errado Conta em análise: PENDING não aciona; orientar 190/192 Login/cadastro bloqueiam PENDING; textos não citam 190/192 DIVERGE na parte “orientar 190/192” (falta na UI de pending) Cartão A5: “mantenha o botão pressionado por 3 segundos” UI: “pressione… 3 segundos para cancelar” (index.tsx:567) DIVERGE Caminhos docs/06\_manuais/… Plano S5 usa docs/07\_doc\_academica/manuais/; pasta 06\_manuais inexistente DIVERGE (a) O contato pode se desvincular no APK? Sim. Aba Apoio (SupportPanel): lista “Quem eu apoio” → Deixar → modal “Deixar de apoiar \{nome\}” → contacts.leaveAsContact Perfil: “Deixar de ser contato de emergência” / “Deixar papel” Fonte: apps/mobile/components/SupportPanel.tsx:154-169 · apps/mobile/app/(tabs)/profile.tsx:959 · API leaveAsContact. (b) Texto do aviso de encerramento que o contato recebe SMS (e base do e-mail) para membro que não é o titular: Bot Pan: o alerta\{ código \} de \{nomeTitular\} foi encerrado pela central (\{motivo\}). Se ainda houver risco, ligue \{190 (Polícia Militar)|192 (SAMU)\}. Motivos possíveis: a central tentou contato com o titular, os contatos e os cuidadores sem sucesso a central falou com o titular ou com alguém do grupo o alerta ficou sem atividade E-mail acrescenta: “Você recebeu esta mensagem porque faz parte do grupo de apoio de \{nome\} no Bot Pan.” O titular recebe texto neutro (sem motivo/nome), outro template. Fonte: apps/backend/src/panic-events/operator-close.rules.ts:53-83. (c) Versão do APK testada Última build pedida nesta estação: 2.27 / vc68 (app.config.js; artefato bot\_pan\_vitaguard\_v2.27\_vc68\_15-10-26\_14-04.apk). Nos docs de sessão, o aceite S1 ainda apontava APK 2.24 vc65 e o fechamento S1/S2 marca falta de aceite manual — não há registro formal de UAT concluído em 2.27. Conclusão: versão disponível para teste = 2.27 (68); versão com aceite documentado ainda não consolidada (última citada para ciclo S0/S1 = 2.24/65). Considerações Etapa B: 1. Vamos incluir a pasta docs/07\_doc\_academica/manuais como padrão no repositório template "toolkits-agentes-skill"

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 26 segundos

Processo de Raciocínio

# Piloto v0.2: Manual do Contato de Confiança e preparo da Etapa B

Olá, professor Ricardo! D11 a D14 estão registradas. Antes do manual, quatro observações sobre a Etapa A.

## 1. Leitura da Etapa A

**A tabela devolvida pelo Cursor confere as afirmações do anexo antigo, não as 15 do meu `\_fontes.md`.** Cruzei as duas:

| \# (meu `\_fontes.md`) | Afirmação | Situação |
| :-: | :-: | :-: |
| 3 | Visualizar ≠ reconhecer | ✅ OK (RN-009) |
| 4 | Botões **Estou indo ajudar** / **Nao posso atender agora** | ✅ OK |
| 6 | Aviso de encerramento por SMS e e-mail | ✅ OK, texto real obtido (`operator-close.rules.ts:53-83`) |
| 7 | Contato só vê eventos após o aceite | ✅ OK (RN-041) |
| 9 | Áudio só com consentimento | ✅ OK (RN-014) |
| 10 | Mensagens de conta pendente | ✅ OK (confirmado antes) |
| 11 | Resposta por SMS não existe | ✅ OK (PEND-20261015-001) |
| 13 | Contato pode se desvincular | ✅ OK, caminho obtido |
| 1, 2, 5, 8, 12, 14, 15 | Push+SMS ao contato, local/áudio, escalada se todos recusam, auditoria de escuta, fluxo do convite, aviso nunca camuflado, caminho até "Proteção do aparelho" | ⏳ **Ainda sem resposta.** Ficam como `VERIFICAR` |

**Três achados novos que afetam o manual:**

1. **O SMS de encerramento é assinado "Bot Pan:"**, e não pelo nome provisório do produto. O contato pode estranhar. O manual avisa isso, e proponho a pendência **PEND-A** (alinhar a assinatura dos SMS ao nome público quando ele for decidido).

2. **A tela de conta em análise não orienta 190/192.** A tabela do Cursor aponta DIVERGE nesse ponto. O manual pode orientar, mas o ideal é o app orientar também (**PEND-B**).

3. **O APK 2.27 (vc68) não tem UAT formal.** O manual declara essa versão como "testada, sem aceite formal".

**Sobre a D12:** o e-mail do senhor em documento público é aceitável como provisório. Para o definitivo, recomendo uma caixa funcional (por exemplo, `suporte-…@franca.sp.gov.br`). Assim o canal não depende de uma pessoa e o e-mail de um servidor não fica exposto. A P14 resolve isso.

## 2. Pendências a registrar (`inserir-pendencia`)

Não proponho tarefas no S5 para elas, para o escopo não crescer. Elas entram no `CHECKLIST\_PENDENCIAS.md`.

| ID sugerido | Pendência | Origem |
| :-: | :-: | :-: |
| PEND-A | Assinatura dos SMS ("Bot Pan:") divergente do nome público decidido | `operator-close.rules.ts` |
| PEND-B | Tela de conta PENDING sem orientação 190/192 | `login.tsx:66`, `register.tsx:190` |
| PEND-C | APK grava 30 s fixos (`RECORD\_SECONDS`), enquanto o backend prevê 45 s na Saúde | `index.tsx:54` x S4.P4 |
| PEND-D | UAT formal do APK 2.27 (vc68) não concluído | Etapa A (c) |
| PEND-E | Nome público único do produto (D11) | Decisão do PO |

## 3. Manual do Contato de Confiança, versão 0.2

Mudanças em relação à v0.1:

- a desvinculação com o caminho real;

- o texto real do encerramento;

- a versão do APK;

- o aviso sobre a assinatura "Bot Pan";

- `\{\{URL\_CANAL\_FEEDBACK\}\}` provisório;

- um `VERIFICAR` a menos, e os restantes sem resposta ficam marcados.

```
Copiar

`---`

`id: contato-de-confianca`

`titulo: "Guia do Contato de Confiança"`

`perfil: CONTATO\_CONFIANCA`

`publico: true`

`versao\_manual: 0.2.0-homologacao`

`status: homologacao`

`versao\_minima\_app: "2.27 (vc68) - testada, sem aceite formal (PEND-D)"`

`atualizado\_em: 2026-10-16`

`rn: \[RN-009, RN-014, RN-033, RN-041, RN-042\]`

`sugs: \[SUG-025, SUG-026\]`

`revisores: \[\]`

`fontes: \_fontes.md`

`---`


`\> \*\*Documentação em fase de validação.\*\* O sistema está em homologação e este material`

`\> pode ser alterado sem aviso prévio. Se encontrar erros ou tiver sugestões, fale conosco`

`\> pelo canal oficial: \{\{URL\_CANAL\_FEEDBACK\}\} (provisório: ricardodavid@franca.sp.gov.br).`

`\> Em emergência, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU). Este guia não substitui o atendimento.`


`\# Guia do Contato de Confiança`


`\*\*Para quem é:\*\* para você, que foi escolhida ou escolhido por alguém para receber um aviso de ajuda.`

`\*\*Tempo de leitura:\*\* 3 minutos.`

`\*\*Nome do aplicativo neste guia:\*\* \{\{NOME\_APP\}\} (provisório: "Sistema de Socorro Integrado PMF").`


`\#\# Em perigo agora? Ligue antes de ler`


`- \*\*190\*\*: Polícia`

`- \*\*192\*\*: SAMU (urgência de saúde)`


`O aplicativo ajuda a avisar pessoas, mas \*\*não substitui\*\* a Polícia nem o SAMU.`


`---`


`\#\# 1. O que o aplicativo faz por você`


`Uma pessoa que você conhece usa o aplicativo para pedir ajuda. Ela escolheu você como`

`\*\*Contato de Confiança\*\* (pessoa que recebe o aviso).`


`Quando ela pede ajuda, você recebe:`


`- um aviso no celular (notificação) e uma mensagem de texto (SMS);`

`- no aplicativo, o \*\*local aproximado\*\* dela e, se ela permitiu, um \*\*áudio curto\*\*.`


`\<!-- VERIFICAR: push + SMS ao contato; local e audio na tela received/\[id\] --\>`


`\<!-- ajuda: contato-o-que-faz --\>`

`Você não precisa fazer nada até receber um aviso. Quando receber, abra o aplicativo e escolha`

`uma resposta: ajudar ou informar que não pode agora.`

`\<!-- /ajuda --\>`


`\#\# 2. Antes de uma emergência (faça uma vez)`


`1. \*\*Aceite o convite.\*\* Só depois de aceitar você passa a receber avisos.`

`   \<!-- VERIFICAR: texto e fluxo exatos do convite/aceite no APK --\>`

`2. \*\*Entre no aplicativo\*\* com seu e-mail, CPF ou celular. Se aparecer "Aguarde aprovação`

`   administrativa", sua conta está em análise. Espere a liberação.`

`3. \*\*Permita as notificações\*\* quando o celular pedir. Sem isso, o aviso pode não chegar.`

`4. \*\*Mantenha o celular com som ligado e com internet\*\* sempre que puder.`

`5. \*\*Celular Xiaomi / Poco?\*\* Abra o guia \*\*Proteção do aparelho\*\* (em \*\*Permissões de alerta\*\*,`

`   no seu perfil) e siga os passos. \<!-- VERIFICAR: caminho de menu exato ate device-protection --\>`


`\<!-- ajuda: contato-xiaomi --\>`

`Em alguns celulares (Xiaomi, Poco), o sistema fecha o aplicativo para economizar bateria. Isso pode`

`atrasar o aviso. O guia \*\*Proteção do aparelho\*\* mostra o que ajustar.`

`\*\*Importante:\*\* mesmo com os ajustes, o alarme com o aplicativo totalmente fechado \*\*ainda não é`

`garantido\*\* nesses aparelhos. Não conte só com ele.`

`\<!-- /ajuda --\>`


`\#\# 3. Quando você recebe um aviso`


`1. \*\*Abra o aplicativo\*\* pela notificação ou pelo ícone.`

`2. \*\*Veja o local e, se houver, ouça o áudio.\*\* Abrir a tela só registra que você \*\*viu\*\*.`

`   Isso \*\*não\*\* avisa que você vai ajudar.`

`3. \*\*Escolha uma resposta:\*\*`

`   - \*\*Estou indo ajudar\*\*: você avisa que vai atender.`

`   - \*\*Não posso atender agora\*\*: você avisa que não consegue. Isso ajuda a central a`

`     procurar outra pessoa mais rápido.`


`\<!-- ajuda: contato-ver-vs-responder --\>`

`\*\*Ver não é responder.\*\* Quando você só abre a tela, a central sabe que você viu, mas \*\*não sabe\*\*`

`se você vai ajudar. Toque em \*\*Estou indo ajudar\*\* ou \*\*Não posso atender agora\*\*.`

`\<!-- /ajuda --\>`


`4. \*\*Se for ajudar, avise a Polícia ou o SAMU.\*\* Não vá sozinha ou sozinho se houver risco.`

`   Em dúvida, ligue \*\*190\*\*.`


`\#\# 4. O que acontece depois`


`- A pessoa que pediu ajuda pode ver que o aviso foi enviado e, se você respondeu, a sua resposta.`

`  \<!-- VERIFICAR: o que o titular enxerga e quando --\>`

`- A \*\*central de atendimento\*\* acompanha o pedido. Por padrão, se ninguém confirma dentro do tempo`

`  definido pela central, ela recebe um alerta e os contatos podem ser avisados de novo.`

`  \<!-- VERIFICAR: forma do segundo aviso. Dizer "por padrao", nunca numero fixo --\>`

`- Se todos os contatos escolherem \*\*Não posso atender agora\*\*, o pedido volta para a central.`

`- Quando a central \*\*encerra\*\* o pedido, você recebe um aviso por \*\*SMS e e-mail\*\*. O texto diz`

`  quem era a pessoa, informa que o alerta foi encerrado pela central e dá o motivo:`

`  a central não conseguiu falar com ninguém do grupo, a central conseguiu falar com a pessoa ou`

`  com alguém do grupo, ou o alerta ficou parado sem atividade. O aviso lembra: \*\*se ainda houver`

`  risco, ligue 190 ou 192.\*\*`


`\<!-- ajuda: contato-sms-assinatura --\>`

`\*\*Atenção à assinatura.\*\* Neste período de testes, o SMS de encerramento pode aparecer assinado como`

`\*\*"Bot Pan"\*\*. É o mesmo sistema. O nome público ainda será definido.`

`\<!-- /ajuda --\>`


`\#\# 5. Se não funcionar`


`| Situação | O que fazer |`

`|---|---|`

`| Recebi só o SMS e não abre o aplicativo | Abra o aplicativo manualmente. Se não carregar, \*\*ligue 190\*\* ou \*\*192\*\* |`

`| Não recebi aviso nenhum, mas a pessoa disse que pediu ajuda | Ligue para ela. Se não atender, \*\*ligue 190\*\* |`

`| Aparece "Conta pendente de aprovação" ou "Conta indisponível" | Sua conta está em análise ou inativa. Fale com a pessoa que te convidou. Por enquanto, use \*\*190\*\* ou \*\*192\*\* |`

`| O alarme não tocou com o celular bloqueado | Veja o guia \*\*Proteção do aparelho\*\* (item 2). Em dúvida, abra o aplicativo de tempos em tempos |`

`| Quero responder pelo SMS | \*\*Ainda não é possível.\*\* O SMS é só um aviso para abrir o aplicativo |`


`\*\*Emergência: 190 (Polícia) · 192 (SAMU).\*\*`


`\#\# 6. Privacidade: o que você vê e o que não vê`


`\<!-- ajuda: contato-privacidade --\>`

`- Você vê \*\*apenas pedidos feitos depois que você aceitou o convite\*\*. Pedidos antigos não aparecem.`

`- Você vê o \*\*nome e o telefone\*\* da pessoa. \*\*Não\*\* vê CPF nem e-mail dela.`

`- Cada vez que alguém ouve um áudio, isso fica \*\*registrado\*\*.`

`- O áudio só existe se a pessoa \*\*autorizou\*\* a gravação.`

`- \*\*Não compartilhe\*\* localização, áudio ou prints com quem não precisa saber.`

`\<!-- /ajuda --\>`


`Os dados são tratados conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).`

`\<!-- VERIFICAR: link da politica de privacidade em /politicas/ e prazo de retencao do audio (padrao 365 dias, configuravel) --\>`


`\#\# 7. Perguntas frequentes`


`\*\*A pessoa sabe que eu vi o pedido?\*\*`

`O sistema registra a visualização. \<!-- VERIFICAR: o que o titular enxerga e quando --\>`


`\*\*Posso recusar?\*\*`

`Pode. Toque em \*\*Não posso atender agora\*\*. Isso não é falha sua: a central procura outra pessoa.`


`\*\*Posso sair da lista de contatos?\*\*`

`Sim. Abra a aba \*\*Apoio\*\*, procure a pessoa em \*\*Quem eu apoio\*\*, toque em \*\*Deixar\*\* e confirme em`

`\*\*Deixar de apoiar\*\*. Outro caminho: \*\*Perfil → Deixar de ser contato de emergência\*\*.`

`Depois de sair, você deixa de receber os avisos dela.`

`\<!-- VERIFICAR: a pessoa e avisada quando o contato sai? --\>`


`\*\*E se eu estiver longe?\*\*`

`Responda com sinceridade. Se puder, \*\*ligue 190\*\* e informe o local que aparece no aplicativo.`


`\*\*O aviso pode ser falso ou ter engano?\*\*`

`Pode ocorrer. Se estiver em dúvida, tente ligar para a pessoa. Se não conseguir contato, \*\*ligue 190\*\*.`


`\*\*Por que o aviso às vezes vem com outro texto?\*\*`

`Em alguns casos a pessoa usa um modo discreto no próprio celular. \<!-- VERIFICAR: confirmar que o aviso ao contato nunca e camuflado (RN-033 trata do titular) --\>`


`---`


`\*Versão 0.2.0-homologação · 16/10/2026 · Testado com o aplicativo 2.27 (68), sem aceite formal ·`

`Dúvidas ou erros neste guia: \{\{URL\_CANAL\_FEEDBACK\}\}\*`
```

**Itens do manual que ainda dependem de confirmação do Cursor:** a primeira linha de cada `VERIFICAR` acima. São 8 no total.

## 4. Etapa B: dois repositórios, nesta ordem

A ordem importa. Se a pasta nascer só no Bot\_Pan, o próximo `atualizar-kit` pode apagá-la. Por isso o molde vem primeiro, e o Bot\_Pan recebe a pasta pelo mecanismo oficial de sincronização.

### B1. Repositório `toolkit-agentes-skills` (molde)

Só conteúdo **genérico**: estrutura, estilo e modelo. Nada do VitaGuard ou do Bot\_Pan.

- `docs/07\_doc\_academica/manuais/README.md`: explica o propósito (fonte única Markdown, saídas HTML e PDF).

- `\_modelo/manual.md`: template com o frontmatter e a cláusula de homologação com variável.

- `ESTILO\_MANUAIS.md`: o brief das 10 regras da seção 3 da resposta anterior, em versão genérica.

- `\_fontes.md` modelo: tabela vazia "afirmação → arquivo/trecho → verificação".

- Incluir `docs/07\_doc\_academica/manuais/` em `PRODUCT\_OWNED` (`upgrade-into.sh`) e conferir se o `bootstrap-into.sh` respeita a pasta quando ela já existe (comportamento do `rsync`).

- Registrar no `GUIA\_USO\_SKILLS.md` e nos docs do kit que a pasta é padrão.

### B2. Repositório Bot\_Pan

- Sincronizar o molde por `./scripts/atualizar-kit` (primeiro `--check-only`).

- Criar `docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md` com o texto da seção 3 e o `\_fontes.md` preenchido.

- Atualizar o anexo S5 (pasta `06\_manuais` → `07\_doc\_academica/manuais`; correção do gesto do acionamento: **pressionar e ter 3 segundos para cancelar**).

- Aplicar a edição do plano (seção 5 desta resposta).

- Registrar as pendências PEND-A a PEND-E.

### Prompt para o Cursor (Etapa B, escrita autorizada)

```
Copiar

`Tarefa de ESCRITA autorizada para S5. Siga a ordem. Commits pequenos, um por passo.`

`Nao inventar RN, nao inserir real\_\* no plano, nao commitar secrets.`


`PASSO 1 (repo toolkit-agentes-skills):`

` a) Criar docs/07\_doc\_academica/manuais/\{README.md,ESTILO\_MANUAIS.md,\_modelo/manual.md,\_modelo/\_fontes.md\}`

`    com conteudo GENERICO (sem nomes do Bot\_Pan). Clausula de homologacao com \{\{URL\_CANAL\_FEEDBACK\}\}.`

` b) Incluir docs/07\_doc\_academica/manuais/ em PRODUCT\_OWNED (upgrade-into.sh) e verificar o rsync do`

`    bootstrap-into.sh para que NAO sobrescreva a pasta existente.`

` c) Documentar no GUIA\_USO\_SKILLS.md.`

` Pare e mostre o diff antes do commit.`


`PASSO 2 (repo Bot\_Pan), apos o PASSO 1 aprovado:`

` a) ./scripts/atualizar-kit --check-only e depois sync; confirmar que a pasta chegou.`

` b) Criar contato-de-confianca/manual.md (texto fornecido pelo PO) e \_fontes.md preenchendo,`

`    para cada VERIFICAR, a tabela "afirmacao -\> arquivo:trecho -\> OK/DIVERGE".`

`    Itens pendentes: push+SMS ao contato; local/audio em received/\[id\]; escalada se todos recusam;`

`    auditoria de escuta de audio; fluxo do convite; aviso ao contato nunca camuflado (RN-033);`

`    caminho de menu ate device-protection; o que o titular ve apos leitura/resposta;`

`    se o titular e avisado quando o contato sai; link e retencao da politica de privacidade.`

` c) Atualizar o anexo S5 (06\_manuais -\> 07\_doc\_academica/manuais; gesto = pressionar + 3 s para CANCELAR;`

`    cuidador aciona em nome do titular (S4.P6); aviso de encerramento (RN-042); audio ~30 s no APK atual).`

` d) Registrar PEND-A..PEND-E com a skill inserir-pendencia.`

` e) Aplicar a edicao do plano (blocos aprovados pelo PO) e atualizar planos\_ativos/README.md.`

` Ao final: rodar revisar-docs (links/indices) e devolver lista de arquivos alterados.`
```

## 5. Edição do plano: ajustes pós-D11–D14

Só o que muda em relação à proposta anterior. As demais tarefas permanecem como aprovadas.

```
Copiar

`| S5.P6  | Fundacao: molde, template, clausula e mapa de fontes | \[ \]  | 2026-11-24 09:00 | 2026-11-24 13:00 |`

`| S5.P14 | Canal de feedback publico (Sobre / Fale conosco)     | \[ \]  | 2026-12-08 09:00 | 2026-12-08 13:00 |`

`| S5.P9  | Publicacao e descoberta por perfil                   | \[ \]  | 2026-12-08 13:00 | 2026-12-08 17:00 |`

`| S5.P11 | Ajuda contextual: catalogo ajuda.json e ancoras      | \[ \]  | 2026-12-09 09:00 | 2026-12-09 13:00 |`

`| S5.P12 | Ajuda contextual: icones no painel web               | \[ \]  | 2026-12-09 13:00 | 2026-12-09 17:00 |`

`| S5.P13 | Ajuda contextual: icones no APK (codigo)             | \[ \]  | 2026-12-10 09:00 | 2026-12-10 13:00 |`

`| S5.P10 | Aceite de homologacao e encerramento                 | \[ \]  | 2026-12-10 13:00 | 2026-12-11 18:00 |`
```

Texto do P6, com o molde incluído:

```
Copiar

`  - \[ \] \*\*S5.P6\*\* Fundacao: molde, template, clausula e mapa de fontes`

`    Criterio: pasta \`docs/07\_doc\_academica/manuais/\` incluida como padrao no repositorio-molde`

`    \`toolkit-agentes-skills\` (README, ESTILO\_MANUAIS.md, \_modelo/) e em \`PRODUCT\_OWNED\`, sincronizada ao`

`    Bot\_Pan por \`atualizar-kit\`; template com frontmatter (perfil, versao do manual, versao minima do app,`

`    RN, revisores, status \`homologacao\`); clausula padrao; glossario; \`\_fontes.md\`; piloto`

`    "Contato de Confianca" (v0.2) como prova de estilo. Decisoes D1-D14 no anexo.`

`    \<!-- glpi: code="S5.P6" plan\_start="2026-11-24 09:00" plan\_end="2026-11-24 13:00" --\>`
```

**Sobre as datas:** o piloto é antecipado em relação ao cronograma de 24/11. Não coloquei `real\_\*` em nada. Quando o Cursor fizer o primeiro commit do P6, a skill pede mudar para `\[~\]` com `real\_start` = horário real do commit. A janela de plano continua em 24/11, porque o senhor combinou a pausa antes da S5.

## 6. Próximos passos

1. **O senhor:** cole o prompt da seção 4 no Cursor. Se preferir, comece só pelo **Passo 1** (repositório-molde) e valide o diff.

2. **Eu:** com o retorno do `\_fontes.md` do Cursor, fecho o manual v0.3 sem `VERIFICAR`. Depois escrevo o anexo S5 completo, com o contrato de `index.json` e `ajuda.json` e o `capturas.yml`.

3. **Decisão adicional (D15):** o piloto deve ter versão em **cartão A5** (1 página, para impressão) já no P3, ou deixamos para quando o pipeline PDF existir (P7)? Sugiro deixar para o P7 e manter o piloto só em Markdown, como o senhor decidiu na D14.

Precisa incluir nos manuais a sessão de Cadastramento na plataforma web, Download e instalação e de upgrade do aplicativo, no estilo passo-a-passo. No caso do "Gua do contato de confiança", como item 7 alterando as "Perguntas frequentes" para item 8. 

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 19 segundos

Processo de Raciocínio

# Seção "Cadastro, download, instalação e atualização" (Guia do Contato de Confiança, v0.3)

Olá, professor Ricardo! Ela entra como **item 7**, e as "Perguntas frequentes" passam a ser o **item 8**. Antes do texto, três decisões de estrutura e três cuidados de segurança.

## 1. Decisões de estrutura

**Fonte única.** A parte comum fica num módulo só, `\_comum/cadastro-instalacao.md`. O build inclui esse módulo nos cinco manuais, com pequenas variações por perfil (tabela 4). Quando o fluxo mudar, corrige-se um arquivo, e não cinco.

**Lacunas.** Não conheço as telas reais de cadastro web e de instalação, então não inventei campos nem nomes de botões. Os pontos incertos têm `VERIFICAR` (seção 6) ou variável `\{\{...\}\}`. O que veio do inventário do Cursor está confirmado:

- o endereço do Portal de Download (`/portal/app`);

- o Portal exige login;

- o SMS de aprovação traz o link;

- os textos "Conta pendente de aprovação" e "Aguarde aprovação administrativa";

- o login por e-mail, CPF ou celular.

**Impacto no plano.** Crio a tarefa **S5.P15** para o módulo comum (seção 5). Ela vem antes do Manual do Titular Pânico, que passa a depender dela.

**Cuidados de segurança:**

- O aplicativo é instalado fora da loja oficial (arquivo APK, o pacote de instalação do Android). O manual precisa dizer que **só se baixa pelo endereço oficial**, nunca por link recebido de terceiros. É a defesa contra um falso aplicativo.

- O Portal de Download exige login, então **não existe link público do APK**. O manual deve dizer isso com clareza, para ninguém procurar o arquivo em outro lugar.

- Nos manuais do **Titular**, vale um aviso extra: instalar o aplicativo num celular que outra pessoa vigia pode ser perigoso. Isso pede orientação da rede de atendimento, e não entra no manual do Contato.

## 2. Item 7 do Guia do Contato de Confiança

```
Copiar

`\#\# 7. Cadastro, download, instalação e atualização`


`Esta seção explica como \*\*criar sua conta\*\*, \*\*baixar e instalar\*\* o aplicativo e \*\*mantê-lo`

`atualizado\*\*. Faça uma vez e depois só atualize quando houver versão nova.`


`\> \*\*Atenção:\*\* o aplicativo \*\*não está na loja do celular\*\* (Google Play). Baixe \*\*somente\*\* pelo`

`\> endereço oficial indicado abaixo. \*\*Nunca\*\* instale um arquivo recebido por mensagem de`

`\> desconhecido. Isso pode ser um aplicativo falso.`


`\*\*Antes de começar, tenha:\*\*`

`- um celular \*\*Android\*\* \<!-- VERIFICAR: ha versao para iPhone (iOS)? Se nao, escrever "ainda nao ha versao para iPhone" --\>;`

`- \*\*internet\*\* (Wi-Fi ou dados móveis);`

`- seu \*\*e-mail\*\* ou \*\*celular\*\* e, se for pedido, seu \*\*CPF\*\*.`


`\#\#\# 7.1 Criar sua conta (cadastro na plataforma web)`


`1. No navegador do computador ou do celular, abra o endereço de cadastro: \{\{URL\_CADASTRO\}\}.`

`   \<!-- VERIFICAR: URL real do cadastro web e se o contato se cadastra sozinho ou apenas pelo convite --\>`

`2. Toque ou clique em \*\*Cadastrar\*\* \<!-- VERIFICAR: texto exato do botao --\>.`

`3. Preencha seus dados: nome, e-mail ou celular, CPF (se for pedido) e senha.`

`   \<!-- VERIFICAR: campos obrigatorios e opcionais para o perfil Contato de Confianca; regra da senha --\>`

`4. Leia e marque a caixa de aceite dos \*\*Termos de uso e da Política de Privacidade\*\*.`

`   Sem marcar, não é possível continuar.`

`5. Toque em \*\*Enviar\*\* \<!-- VERIFICAR: texto exato --\>.`

`6. Vai aparecer uma mensagem dizendo que seu cadastro está \*\*pendente de aprovação\*\*.`

`   Isso é normal: uma pessoa da central precisa liberar sua conta.`

`7. \*\*Espere a aprovação.\*\* Quando a conta for liberada, você recebe um \*\*SMS\*\* com o link para baixar o`

`   aplicativo. \<!-- VERIFICAR: prazo medio de aprovacao e se tambem chega e-mail --\>`


`\<!-- ajuda: contato-cadastro --\>`

`Depois de se cadastrar, sua conta fica \*\*em análise\*\* até a central aprovar. Antes disso, você não`

`consegue entrar nem receber avisos. Se precisar de ajuda urgente nesse período, ligue \*\*190\*\* ou \*\*192\*\*.`

`\<!-- /ajuda --\>`


`\*\*Guarde o e-mail ou o celular e a senha que você cadastrou.\*\* Você vai usá-los para entrar.`


`\#\#\# 7.2 Baixar o aplicativo`


`1. Quando receber o SMS de aprovação, toque no link. Ou, no navegador, abra:`

`   \*\*https://panico.franca.sp.gov.br/portal/app\*\*`

`2. \*\*Entre com sua conta\*\* (e-mail, CPF ou celular, e senha). O download só aparece depois do login.`

`3. Na página, toque em \*\*Baixar\*\* \<!-- VERIFICAR: texto do botao e se aparece o numero da versao --\>.`

`4. Espere terminar. O arquivo termina em \*\*.apk\*\* e fica na pasta \*\*Downloads\*\* do celular.`

`   \<!-- VERIFICAR: nome tipico do arquivo e tamanho aproximado --\>`

`5. Confira se a \*\*versão\*\* que aparece é a mais recente da página.`


`\#\#\# 7.3 Instalar o aplicativo (primeira vez)`


`1. Abra o arquivo baixado: toque na notificação de download ou procure o arquivo em \*\*Arquivos →`

`   Downloads\*\*.`

`2. O celular pode avisar: \*\*"Por segurança, o telefone não está autorizado a instalar apps de fontes`

`   desconhecidas"\*\*. Isso é esperado, porque o aplicativo não vem da loja.`

`   - Toque em \*\*Configurações\*\*.`

`   - Ative a opção \*\*Permitir desta fonte\*\* para o aplicativo que você usou para baixar`

`     (por exemplo, o navegador).`

`   - Volte e toque em \*\*Instalar\*\*.`

`   \<!-- VERIFICAR: nomes variam por marca. Capturas de tela no Poco F5 (MIUI) e um modelo Samsung/Motorola --\>`

`3. Se aparecer um aviso de segurança do tipo \*\*"Verificação de segurança"\*\* ou \*\*"Play Protect"\*\*,`

`   confirme apenas se você baixou pelo endereço oficial. Toque em \*\*Instalar mesmo assim\*\*`

`   \<!-- VERIFICAR: se o aviso aparece com a assinatura de release atual --\>.`

`4. Quando terminar, toque em \*\*Abrir\*\*.`

`5. \*\*Entre\*\* com seu e-mail, CPF ou celular e a senha cadastrada.`

`6. Aceite as \*\*permissões\*\* que o celular pedir, principalmente \*\*Notificações\*\* e \*\*Localização\*\*.`

`   Sem as notificações, os avisos podem não chegar.`

`   \<!-- VERIFICAR: quais permissoes o contato precisa (microfone e so do titular?) --\>`

`7. Se o seu celular for \*\*Xiaomi ou Poco\*\*, siga também o guia \*\*Proteção do aparelho\*\*`

`   (veja o item 2).`

`8. Por segurança, depois de instalar, \*\*desligue\*\* a permissão de instalar de fontes desconhecidas para o`

`   navegador. \<!-- VERIFICAR: recomendar ou nao --\>`


`\#\#\# 7.4 Aceitar o convite`


`Depois de entrar, aceite o convite da pessoa que escolheu você. Só depois do aceite você passa a receber`

`avisos (veja o item 2).`


`\#\#\# 7.5 Atualizar o aplicativo`


`\*\*Por que atualizar?\*\* As versões novas corrigem falhas e liberam recursos. Por exemplo, versões antigas`

`\*\*deixam de tocar o áudio\*\* do pedido de ajuda. Mantenha o aplicativo atualizado.`


`\<!-- ajuda: contato-atualizar --\>`

`Atualize quando houver versão nova. Baixe pelo endereço oficial e instale \*\*por cima\*\* da versão`

`antiga, \*\*sem desinstalar\*\*. Seu cadastro continua na conta.`

`\<!-- /ajuda --\>`


`1. Descubra a versão que você usa: \<!-- VERIFICAR: onde aparece a versao no APK (Perfil? Sobre?) --\>.`

`2. Abra \*\*https://panico.franca.sp.gov.br/portal/app\*\* e entre com sua conta.`

`3. Veja se a versão da página é \*\*mais nova\*\* que a do seu celular.`

`   \<!-- VERIFICAR: o app avisa sozinho quando ha versao nova? Se nao, escrever que a verificacao e manual --\>`

`4. Se for mais nova, toque em \*\*Baixar\*\* e depois abra o arquivo.`

`5. Toque em \*\*Atualizar\*\* ou \*\*Instalar\*\*. \*\*Não desinstale\*\* o aplicativo antes.`

`   \<!-- VERIFICAR: a atualizacao por cima funciona com a mesma assinatura? Se o app antigo foi assinado com outra chave, o Android exige desinstalar primeiro. Informar o caso --\>`

`6. Abra o aplicativo e confira se continua entrando na sua conta.`


`\#\#\# 7.6 Se algo der errado na instalação`


`| Situação | O que fazer |`

`|---|---|`

`| Não encontro o botão \*\*Baixar\*\* | Confira se você entrou com sua conta. Se aparecer "conta pendente", ela ainda não foi aprovada |`

`| O celular não deixa instalar | Ative \*\*Permitir desta fonte\*\* (item 7.3, passo 2) |`

`| Aparece "Aplicativo não instalado" | Libere espaço no celular e tente de novo. Se continuar, \<!-- VERIFICAR: orientar desinstalar a versao antiga e reinstalar --\> |`

`| Não recebi o SMS de aprovação | Espere um pouco e abra o endereço do download direto. Se continuar sem acesso, fale com a pessoa que te convidou |`

`| Esqueci minha senha | \<!-- VERIFICAR: fluxo "Esqueci a senha" (recuperacao por e-mail, CPF ou celular existe no backend) --\> |`

`| Não consegui instalar e preciso de ajuda agora | \*\*Ligue 190\*\* (Polícia) ou \*\*192\*\* (SAMU). O aplicativo não substitui a ligação |`


`Se nada disso resolver, escreva para \{\{URL\_CANAL\_FEEDBACK\}\} informando o \*\*modelo do celular\*\* e a`

`\*\*versão do Android\*\*. Não envie senha nem CPF.`
```

**O item 8** (Perguntas frequentes) é o conteúdo atual do item 7 da v0.2, sem mudanças. Duas alterações menores no resto do manual:

- no item 2 (Antes de uma emergência), o passo 1 ganha a nota "Ainda não tem o aplicativo? Veja o **item 7**";

- a cláusula "Versão" no rodapé passa para `0.3.0-homologacao`.

## 3. Módulo comum e inclusão nos manuais

Estrutura da pasta:

```
Copiar

`docs/07\_doc\_academica/manuais/`

`├── \_comum/`

`│   └── cadastro-instalacao.md      \<- fonte única (seção 7.1 a 7.6 genérica)`

`├── contato-de-confianca/manual.md`

`├── titular-panico/manual.md`

`└── ...`
```

Em cada manual, no ponto onde a seção deve aparecer, uma linha de inclusão:

```
Copiar

`\<!-- include: \_comum/cadastro-instalacao.md perfil=CONTATO\_CONFIANCA --\>`
```

O script de build (P7) substitui essa linha pelo módulo, ajustando as partes marcadas por perfil, e numera o item conforme a posição. Para o **piloto em Markdown**, o texto do item 7 acima já vale: ao criar o módulo comum, o Cursor extrai a base dele e deixa só as variações dentro de cada manual.

## 4. Variações por perfil

| Manual | O que muda na seção |
| :-: | :-: |
| **Contato de Confiança** | Texto acima. O item 7.4 é "Aceitar o convite" |
| **Titular Pânico** | Cadastro **exige CPF**. A conta pode ser criada pela central (cadastro assistido). Inclui permissões de **microfone** e **localização**, consentimento do áudio, o modo discreto (nome e ícone do aplicativo) e um **aviso de segurança** sobre celular vigiado. Texto a validar com a rede de atendimento |
| **Titular Saúde** | Igual ao Pânico, mais o vínculo com o SIGS e o perfil de saúde |
| **Cuidador** | Cadastro assistido pela central ou pelo titular, e vínculo com o assistido como 7.4 |
| **Operador/Admin** | **Não usa o aplicativo.** A seção vira "Acessar o painel web": endereço, primeiro acesso, senha, aprovação de contas. É restrita, no manual autenticado |

## 5. Edição proposta do plano

**Nova tarefa S5.P15**, a ser inserida entre a P8 e a P1. Reajustei a janela da P1 (começa em 26/11, sem alterar o fim). O piloto continua com o conteúdo do P6.

```
Copiar

`| S5.P8  | Kit de capturas e ilustracoes                          | \[ \]  | 2026-11-25 09:00 | 2026-11-25 13:00 |`

`| S5.P15 | Modulo comum: cadastro, download, instalacao, upgrade  | \[ \]  | 2026-11-25 13:00 | 2026-11-25 17:00 |`

`| S5.P1  | Manual Titular Panico + cartao A5                      | \[ \]  | 2026-11-26 09:00 | 2026-11-27 18:00 |`

Copiar

`  - \[ \] \*\*S5.P15\*\* Modulo comum: cadastro web, download, instalacao e atualizacao`

`    Criterio: \`\_comum/cadastro-instalacao.md\` em passo a passo (cadastro na plataforma web, aprovacao,`

`    download autenticado em \`/portal/app\`, instalacao do APK com permissao de fonte desconhecida,`

`    permissoes, atualizacao por cima, problemas comuns); capturas com dados ficticios em pelo menos 2`

`    modelos (Poco F5 e um Samsung ou Motorola); variacoes por perfil documentadas; aviso de seguranca de`

`    celular vigiado validado com a rede de atendimento; nenhum link publico do APK; atualizado quando o`

`    fluxo mudar (versao do modulo no frontmatter).`

`    \<!-- glpi: code="S5.P15" plan\_start="2026-11-25 13:00" plan\_end="2026-11-25 17:00" --\>`
```

No bloco S5 geral, acrescente ao final do aceite: "cada manual de usuario final inclui a secao de cadastro, download, instalacao e atualizacao (modulo comum)". A ordem de execução fica: P6 → P7 → P8 → P15 → P1..P5 → P14 → P9 → P11 → P12/P13 → P10.

## 6. Perguntas para o Cursor (somente leitura)

```
Copiar

`Tarefa SOMENTE LEITURA. Responda em tabela "afirmacao -\> arquivo:trecho -\> OK/DIVERGE".`

`1. Cadastro web: URL real (rota em apps/web/src/main.tsx), campos exigidos por perfil, botoes, regra`

`   de senha, aceite de termos, mensagem final. Contato se cadastra sozinho ou so por convite?`

`2. Aprovacao: o SMS (account-approval-notice.service.ts) traz o link /portal/app? Chega e-mail tambem?`

`3. Portal de Download (/portal/app, app-download-page.tsx): textos dos botoes, mostra versao,`

`   tamanho, SHA-256? Nome do arquivo gerado?`

`4. APK: ha versao iOS? Texto das permissoes pedidas no primeiro uso (notificacao, localizacao,`

`   microfone); o app pergunta algo na primeira abertura?`

`5. O app avisa sozinho de versao nova? Onde a versao do APK aparece (Perfil, Sobre)?`

`6. Assinatura: o APK 2.27 e compativel para atualizar "por cima" das versoes anteriores (mesma chave)?`

`   Dados e login permanecem?`

`7. Fluxo "Esqueci minha senha": telas, texto e canais.`

`8. Modo camuflado: nome e icone do aplicativo mudam ("Calorias Facil")? Afeta a instalacao ou o`

`   guia de atualizacao do titular?`

`9. Aviso do Android/MIUI/Play Protect esperado na instalacao do release assinado.`
```

## 7. Decisões para o senhor

| \# | Decisão | Minha recomendação |
| :-: | :-: | :-: |
| D15 | Aviso de celular vigiado no Titular | Validar o texto com a rede de atendimento antes de publicar. Até lá, só um aviso genérico no manual público do Titular |
| D16 | Cadastro por perfil | Confirmar se o **Contato** se cadastra sozinho ou só por convite. Isso muda o item 7.1 |
| D17 | Versão para iPhone | Confirmar se existe ou está planejada |
| D18 | Link do APK | Manter **só atrás do login** (como está). O manual não publica link direto |

Se o senhor concordar com as decisões, eu consolido o **Guia do Contato de Confiança v0.3** completo, com os itens 1–8, e o encaminho ao Cursor junto das perguntas da seção 6. Quer que eu faça isso já, ou prefere esperar as respostas do Cursor para eliminar mais `VERIFICAR`?

Refinamento: Incluir controle de versões no processo de geração/edição dos manuais, exibir caminho para o arquivo base na arvores de diretórios do repositório junto ao rodapé com descritivo de versioanmento

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 2 segundos

# Controle de versões dos manuais e rodapé de rastreabilidade

Olá, professor Ricardo! Proponho três camadas, para o versionamento não depender da memória de ninguém: o Git guarda a história, o frontmatter guarda a versão declarada e o build injeta o rodapé automaticamente.

**Aviso de segurança:** o rodapé mostrará o caminho do arquivo-fonte no repositório. Isso é aceitável nos manuais públicos se o repositório for público. O repositório é público, então não há segredo no caminho. Para o **manual do Operador**, que é restrito, o rodapé deve mostrar só versão e data, sem caminho nem hash. Isso evita revelar a estrutura interna.


## 1. Esquema de versões (SemVer adaptado)

Formato: `MAIOR.MENOR.PATCH-estado`

| Parte | Quando sobe | Exemplo |
| :-: | :-: | :-: |
| **MAIOR** | O fluxo ou o comportamento do sistema mudou e o manual antigo ficou errado | 0.x → 1.0 (fim da homologação) |
| **MENOR** | Seção nova, passo novo ou mudança de conteúdo relevante | 0.2 → 0.3 (seção de instalação) |
| **PATCH** | Correção de texto, link, erro de digitação, captura trocada | 0.3.0 → 0.3.1 |
| **estado** | `homologacao` agora; `estavel` após a aceitação | `0.3.1-homologacao` |

O **estado** (`homologacao` ou `estavel`) vem no sufixo, e a cláusula de homologação some quando o estado muda.

Cada manual tem versão própria. O módulo comum (`\_comum/cadastro-instalacao.md`) também tem versão, e **uma alteração nele sobe o PATCH ou o MENOR de todos os manuais que o incluem**.


## 2. O que fica registrado, e onde

| Elemento | Onde | Quem atualiza |
| :-: | :-: | :-: |
| Versão declarada | Frontmatter de cada `manual.md` | Quem edita (Cursor, com sua aprovação) |
| Histórico de mudanças | `CHANGELOG.md` ao lado de cada manual | Quem edita, na mesma alteração |
| Versão de código base (hash do commit) | Injetada no build (`git rev-parse --short HEAD`) | Automático |
| Data de geração | Injetada no build | Automático |
| Etiqueta de versão (tag Git) | `manual-\<id\>-v0.3.1` | Cursor, ao publicar |
| Versão mínima do APK | Frontmatter (`versao\_minima\_app`) | Quem edita, após testar |
| Impressão digital do arquivo (SHA-256) | `index.json` | Automático |

**Regra de ouro:** nenhuma publicação sem entrada no `CHANGELOG.md` e sem versão nova no frontmatter. O build **falha** se esses dois não conferem.


## 3. Frontmatter ampliado (acrescenta ao template)

```
Copiar

`---`

`id: contato-de-confianca`

`titulo: "Guia do Contato de Confiança"`

`perfil: CONTATO\_CONFIANCA`

`publico: true`

`versao\_manual: 0.3.0-homologacao`

`status: homologacao`

`versao\_minima\_app: "2.27 (68) - sem aceite formal"`

`atualizado\_em: 2026-10-16`

`arquivo\_fonte: docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md`

`modulos\_comuns:`

`  - arquivo: \_comum/cadastro-instalacao.md`

`    versao: 0.1.0`

`changelog: docs/07\_doc\_academica/manuais/contato-de-confianca/CHANGELOG.md`

`rn: \[RN-009, RN-014, RN-033, RN-041, RN-042\]`

`sugs: \[SUG-025, SUG-026\]`

`revisores: \[\]`

`fontes: \_fontes.md`

`---`
```

Significado dos campos novos:

- **`arquivo\_fonte`**: caminho do arquivo base no repositório. O build confere se ele existe de verdade.

- **`modulos\_comuns`**: lista dos módulos incluídos e a versão de cada um.

- **`changelog`**: caminho do histórico de mudanças deste manual.


## 4. Modelo do `CHANGELOG.md`

Pasta `contato-de-confianca/CHANGELOG.md`:

```
Copiar

`\# Histórico de versões: Guia do Contato de Confiança`


`Formato: versão · data · tipo · resumo · quem alterou · referência (commit/PR/plano)`


`| Versão | Data | Tipo | Resumo | Autor | Referência |`

`|---|---|---|---|---|---|`

`| 0.3.0-homologacao | 2026-10-16 | MENOR | Item 7 (cadastro, download, instalação e atualização); FAQ passa a item 8 | Professor Ricardo / Monica / Cursor | S5.P15 |`

`| 0.2.0-homologacao | 2026-10-16 | MENOR | Desvinculação, texto real do encerramento, versão do APK 2.27 | Professor Ricardo / Monica / Cursor | S5.P6 |`

`| 0.1.0-homologacao | 2026-10-16 | MENOR | Rascunho piloto | Monica | S5.P6 |`
```

**Tipo** pode ser MAIOR, MENOR ou PATCH, como no esquema da seção 1.


## 5. Rodapé padrão (gerado pelo build)

O rodapé aparece no HTML, em cada página do PDF e no verso do cartão A5. O build preenche as variáveis. Os manuais públicos mostram a versão completa:

```
Copiar

`---`

`\*\*Sobre este documento\*\*`

`Guia do Contato de Confiança · versão \*\*0.3.0-homologacao\*\* · atualizado em \*\*16/10/2026\*\*`

`Testado com o aplicativo \*\*2.27 (68)\*\*, sem aceite formal.`

`Arquivo-fonte no repositório: \`docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md\``

`Módulos comuns incluídos: \`\_comum/cadastro-instalacao.md\` (v0.1.0)`

`Histórico de mudanças: \`docs/07\_doc\_academica/manuais/contato-de-confianca/CHANGELOG.md\``

`Geração: commit \`a1b2c3d\` · 2026-10-16 12:30 · SHA-256 \`e3b0c442…\``

`Dúvidas ou erros: \{\{URL\_CANAL\_FEEDBACK\}\}`

`---`
```

No **manual do Operador**, o rodapé reduz a:

```
Copiar

`\*\*Sobre este documento\*\* · Manual do Operador · versão 0.1.0-homologacao · atualizado em 16/10/2026 · uso interno`
```

No **cartão A5 impresso**, o rodapé é compacto, com a versão e a data. O impresso envelhece, e a data permite ao usuário saber se está desatualizado:

```
Copiar

`v0.3.0-hml · 16/10/2026 · Veja a versão atual: \{\{URL\_MANUAIS\}\}`
```


## 6. Árvore de diretórios exibida no rodapé? Proposta de duas formas

Para atender ao pedido de "exibir o caminho na árvore de diretórios do repositório", sugiro:

**a) No rodapé**, só o caminho do arquivo-fonte (uma linha), como mostrado acima.

**b) No README dos manuais**, uma árvore completa e atualizada pelo build:

```
Copiar

`docs/07\_doc\_academica/manuais/`

`├── README.md                          \<- esta árvore + regras de versão`

`├── ESTILO\_MANUAIS.md`

`├── \_modelo/`

`│   ├── manual.md`

`│   └── \_fontes.md`

`├── \_comum/`

`│   ├── cadastro-instalacao.md         v0.1.0`

`│   └── CHANGELOG.md`

`├── contato-de-confianca/`

`│   ├── manual.md                      v0.3.0-homologacao   \<- você está aqui`

`│   ├── CHANGELOG.md`

`│   ├── \_fontes.md`

`│   └── capturas/`

`├── titular-panico/        (manual.md  v— em elaboração)`

`├── titular-saude/`

`├── cuidador/`

`└── operador/              (restrito: publico: false)`
```

O build lê o frontmatter de cada manual e **regenera** a árvore com as versões entre `\<!-- ARVORE:INICIO --\>` e `\<!-- ARVORE:FIM --\>`. Assim, a árvore nunca fica desatualizada.

Um tamanho de rodapé grande no PDF seria incômodo. Por isso, no **PDF**, o caminho do arquivo-fonte e o histórico ficam na **última página** ("Sobre este documento"), e o rodapé de cada página mostra só `título · versão · página X de Y`.


## 7. Fluxo de edição com controle de versões (os três atores)

| Etapa | Quem | O que faz | Controle |
| :-: | :-: | :-: | :-: |
| 1. Mudança identificada | Professor Ricardo | Pede alteração ou nova funcionalidade foi publicada (S1–S4 etc.) | Plano S5 |
| 2. Rascunho | Monica | Redige a mudança e propõe a versão (MAIOR/MENOR/PATCH) e a linha do CHANGELOG | Texto no chat |
| 3. Verificação | Cursor | Confere afirmações no código e preenche `\_fontes.md` | Tabela OK/DIVERGE |
| 4. Aprovação | Professor Ricardo | Autoriza gravação | Registro no chat |
| 5. Gravação | Cursor | Edita `manual.md`, frontmatter, CHANGELOG | **Commit pequeno**: `docs(manuais): contato-de-confianca 0.3.1 - \<resumo\>` |
| 6. Validação automática | `build-manuais.sh --check` | Confere versão, changelog, caminho, links, âncoras | Falha bloqueia |
| 7. Publicação | Cursor | Gera HTML/PDF, `index.json`, cria tag, faz deploy | Tag `manual-\<id\>-vX.Y.Z` |

**Padrão de commit** (acrescenta ao fluxo do repositório): `docs(manuais): \<id\> \<versão\> - \<resumo\> (S5.Pn)`. Assim o `glpi-commit-harvest` associa o commit à tarefa.


## 8. Verificações do build (`build-manuais.sh --check`)

O script, que entra na P7, deve **falhar** nestes casos:

1. Falta de `versao\_manual`, `arquivo\_fonte` ou `changelog` no frontmatter.

2. `arquivo\_fonte` não corresponde ao caminho real do arquivo.

3. Versão no frontmatter diferente da primeira linha do `CHANGELOG.md`.

4. Mudança no `manual.md` ou em módulo comum sem entrada nova no changelog (compara com o commit anterior).

5. Módulo comum com versão diferente da registrada em `modulos\_comuns`.

6. `status: estavel` com cláusula de homologação ainda presente (ou o contrário).

7. Link ou âncora quebrados (lychee).

8. Marcador `\<!-- VERIFICAR --\>` restante em manual com `status: estavel`.


## 9. Proposta de edição do plano

**P6** ganha o controle de versões como critério, e a **P7** ganha as verificações. As janelas não mudam, pois as duas já cabem em 4 h.

```
Copiar

`  - \[ \] \*\*S5.P6\*\* Fundacao: molde, template, clausula, mapa de fontes e controle de versoes`

`    Criterio: pasta \`docs/07\_doc\_academica/manuais/\` incluida como padrao no repositorio-molde`

`    \`toolkit-agentes-skills\` (README com arvore e regras de versao, ESTILO\_MANUAIS.md, \_modelo/) e em`

`    \`PRODUCT\_OWNED\`, sincronizada ao Bot\_Pan por \`atualizar-kit\`; frontmatter com \`versao\_manual\`,`

`    \`arquivo\_fonte\`, \`modulos\_comuns\`, \`changelog\`; esquema SemVer adaptado (MAIOR.MENOR.PATCH-estado);`

`    \`CHANGELOG.md\` por manual; rodape padrao (publico completo, Operador reduzido, A5 compacto); padrao de`

`    commit \`docs(manuais): \<id\> \<versao\> - \<resumo\> (S5.Pn)\`; piloto "Contato de Confianca" como prova.`

`    \<!-- glpi: code="S5.P6" plan\_start="2026-11-24 09:00" plan\_end="2026-11-24 13:00" --\>`

`  - \[ \] \*\*S5.P7\*\* Pipeline zero custo e CI`

`    Criterio: \`scripts/build-manuais.sh\` gera HTML, PDF A4/A5 e \`index.json\` (com versao e SHA-256) em um`

`    comando; injeta rodape (commit, data, caminho-fonte); regenera a arvore do README; \`--check\` falha nas`

`    8 verificacoes de versao/changelog/links; markdownlint, Vale e lychee; roda local (WSL); saida`

`    gitignored; tag \`manual-\<id\>-vX.Y.Z\` na publicacao.`

`    \<!-- glpi: code="S5.P7" plan\_start="2026-11-24 13:00" plan\_end="2026-11-24 17:00" --\>`
```

No aceite geral do S5, acrescente: "todo manual tem versao declarada, CHANGELOG e rodape de rastreabilidade com caminho do arquivo-fonte".


## 10. Prompt para o Cursor (somente leitura, antes de gravar)

```
Copiar

`Tarefa SOMENTE LEITURA. Responda em tabela "item -\> achado -\> arquivo:trecho".`

`1. Repositorio e publico ou privado? (define se o caminho-fonte no rodape publico e aceitavel)`

`2. Padrao atual de commit/tag do Bot\_Pan (CONTRIBUTING, skill commit). Ja existem tags de versao?`

`   O gate de plano S/P do commit aceita prefixo "docs(manuais)"?`

`3. glpi-commit-harvest: como associa commit a P (regex de code no assunto)? Aceita "(S5.P6)"?`

`4. Ha script existente que injeta versao/commit em builds (deploy-\*.sh) para reaproveitar o padrao?`

`5. .gitignore: onde ficariam as saidas geradas (HTML/PDF) e o index.json publicado?`

`6. Viabilidade de \`git diff --name-only HEAD~1\` para a verificacao 4 do build (mudanca sem changelog).`
```


## 11. Decisões para o senhor

| \# | Decisão | Minha recomendação |
| :-: | :-: | :-: |
| D19 | Esquema de versão `MAIOR.MENOR.PATCH-estado` | Aceitar |
| D20 | Mostrar o caminho do arquivo-fonte no rodapé dos manuais públicos | Sim, em 1 linha no HTML e na última página do PDF. No cartão A5, só versão e data |
| D21 | Operador: rodapé reduzido, sem caminho nem hash | Sim, por ser documento restrito |
| D22 | Tag Git por publicação de manual | Sim (`manual-\<id\>-vX.Y.Z`) |
| D23 | Módulo comum sobe a versão de todos os manuais que o incluem | Sim, no mínimo PATCH |

Se aprovar D19–D23, eu consolido o **Guia do Contato de Confiança v0.3** com frontmatter ampliado, rodapé e CHANGELOG, e devolvo o pacote completo (manual, CHANGELOG, `\_fontes.md` e modelo do README com árvore) para o Cursor gravar. Posso seguir assim?

D19- Aceito: D20, D21, D22 e D23- Sim; 

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 12 segundos

Processo de Raciocínio

# Pacote consolidado: Guia do Contato de Confiança v0.3.0-homologação

Olá, professor Ricardo! D19 a D23 estão aprovadas. Abaixo estão os cinco arquivos para o Cursor gravar, o prompt de escrita e os próximos passos.

## 1. Decisões registradas (para o anexo S5)

| \# | Decisão | Valor |
| :-: | :-: | :-: |
| D11 | Nome do produto | Provisório: "Sistema de Socorro Integrado PMF" (`\{\{NOME\_APP\}\}`). Nome público único por decidir (PEND-E) |
| D12 | Canal de feedback provisório | `ricardodavid@franca.sp.gov.br`. Será substituído pela P14 |
| D13 | Incluir P14 e mover P9 e P11 | Sim |
| D14 | Piloto | Só Markdown |
| D19 | Versão | `MAIOR.MENOR.PATCH-estado` |
| D20 | Caminho-fonte no rodapé público | Sim (1 linha no HTML e última página do PDF; no A5, só versão e data) |
| D21 | Operador | Rodapé reduzido, sem caminho nem hash |
| D22 | Tag Git | `manual-\<id\>-vX.Y.Z` |
| D23 | Módulo comum | Mudança nele sobe, no mínimo, o PATCH de todos os manuais que o incluem |

## 2. Arquivos do pacote

Pasta de destino: `docs/07\_doc\_academica/manuais/`

### 2.1. `contato-de-confianca/manual.md`

```
Copiar

`---`

`id: contato-de-confianca`

`titulo: "Guia do Contato de Confiança"`

`perfil: CONTATO\_CONFIANCA`

`publico: true`

`versao\_manual: 0.3.0-homologacao`

`status: homologacao`

`versao\_minima\_app: "2.27 (68) - testada, sem aceite formal (PEND-D)"`

`atualizado\_em: 2026-10-16`

`arquivo\_fonte: docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md`

`modulos\_comuns:`

`  - arquivo: \_comum/cadastro-instalacao.md`

`    versao: 0.1.0`

`changelog: docs/07\_doc\_academica/manuais/contato-de-confianca/CHANGELOG.md`

`rn: \[RN-009, RN-014, RN-033, RN-041, RN-042\]`

`sugs: \[SUG-025, SUG-026\]`

`revisores: \[\]`

`fontes: \_fontes.md`

`---`


`\> \*\*Documentação em fase de validação.\*\* O sistema está em homologação e este material`

`\> pode ser alterado sem aviso prévio. Se encontrar erros ou tiver sugestões, fale conosco`

`\> pelo canal oficial: \{\{URL\_CANAL\_FEEDBACK\}\} (provisório: ricardodavid@franca.sp.gov.br).`

`\> Em emergência, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU). Este guia não substitui o atendimento.`


`\# Guia do Contato de Confiança`


`\*\*Para quem é:\*\* para você, que foi escolhida ou escolhido por alguém para receber um aviso de ajuda.`

`\*\*Tempo de leitura:\*\* 5 minutos.`

`\*\*Nome do aplicativo neste guia:\*\* \{\{NOME\_APP\}\} (provisório: "Sistema de Socorro Integrado PMF").`


`\#\# Em perigo agora? Ligue antes de ler`


`- \*\*190\*\*: Polícia`

`- \*\*192\*\*: SAMU (urgência de saúde)`


`O aplicativo ajuda a avisar pessoas, mas \*\*não substitui\*\* a Polícia nem o SAMU.`


`---`


`\#\# 1. O que o aplicativo faz por você`


`Uma pessoa que você conhece usa o aplicativo para pedir ajuda. Ela escolheu você como`

`\*\*Contato de Confiança\*\* (pessoa que recebe o aviso).`


`Quando ela pede ajuda, você recebe:`


`- um aviso no celular (notificação) e uma mensagem de texto (SMS);`

`- no aplicativo, o \*\*local aproximado\*\* dela e, se ela permitiu, um \*\*áudio curto\*\*.`


`\<!-- VERIFICAR: push + SMS ao contato; local e audio na tela received/\[id\] --\>`


`\<!-- ajuda: contato-o-que-faz --\>`

`Você não precisa fazer nada até receber um aviso. Quando receber, abra o aplicativo e escolha`

`uma resposta: ajudar ou informar que não pode agora.`

`\<!-- /ajuda --\>`


`\#\# 2. Antes de uma emergência (faça uma vez)`


`1. \*\*Instale o aplicativo e aceite o convite.\*\* Ainda não tem o aplicativo? Veja o \*\*item 7\*\*.`

`   Só depois de aceitar o convite você passa a receber avisos.`

`   \<!-- VERIFICAR: texto e fluxo exatos do convite/aceite no APK --\>`

`2. \*\*Entre no aplicativo\*\* com seu e-mail, CPF ou celular. Se aparecer "Aguarde aprovação`

`   administrativa", sua conta está em análise. Espere a liberação.`

`3. \*\*Permita as notificações\*\* quando o celular pedir. Sem isso, o aviso pode não chegar.`

`4. \*\*Mantenha o celular com som ligado e com internet\*\* sempre que puder.`

`5. \*\*Celular Xiaomi / Poco?\*\* Abra o guia \*\*Proteção do aparelho\*\* (em \*\*Permissões de alerta\*\*,`

`   no seu perfil) e siga os passos. \<!-- VERIFICAR: caminho de menu exato ate device-protection --\>`


`\<!-- ajuda: contato-xiaomi --\>`

`Em alguns celulares (Xiaomi, Poco), o sistema fecha o aplicativo para economizar bateria. Isso pode`

`atrasar o aviso. O guia \*\*Proteção do aparelho\*\* mostra o que ajustar.`

`\*\*Importante:\*\* mesmo com os ajustes, o alarme com o aplicativo totalmente fechado \*\*ainda não é`

`garantido\*\* nesses aparelhos. Não conte só com ele.`

`\<!-- /ajuda --\>`


`\#\# 3. Quando você recebe um aviso`


`1. \*\*Abra o aplicativo\*\* pela notificação ou pelo ícone.`

`2. \*\*Veja o local e, se houver, ouça o áudio.\*\* Abrir a tela só registra que você \*\*viu\*\*.`

`   Isso \*\*não\*\* avisa que você vai ajudar.`

`3. \*\*Escolha uma resposta:\*\*`

`   - \*\*Estou indo ajudar\*\*: você avisa que vai atender.`

`   - \*\*Não posso atender agora\*\*: você avisa que não consegue. Isso ajuda a central a`

`     procurar outra pessoa mais rápido.`


`\<!-- ajuda: contato-ver-vs-responder --\>`

`\*\*Ver não é responder.\*\* Quando você só abre a tela, a central sabe que você viu, mas \*\*não sabe\*\*`

`se você vai ajudar. Toque em \*\*Estou indo ajudar\*\* ou \*\*Não posso atender agora\*\*.`

`\<!-- /ajuda --\>`


`4. \*\*Se for ajudar, avise a Polícia ou o SAMU.\*\* Não vá sozinha ou sozinho se houver risco.`

`   Em dúvida, ligue \*\*190\*\*.`


`\#\# 4. O que acontece depois`


`- A pessoa que pediu ajuda pode ver que o aviso foi enviado e, se você respondeu, a sua resposta.`

`  \<!-- VERIFICAR: o que o titular enxerga e quando --\>`

`- A \*\*central de atendimento\*\* acompanha o pedido. Por padrão, se ninguém confirma dentro do tempo`

`  definido pela central, ela recebe um alerta e os contatos podem ser avisados de novo.`

`  \<!-- VERIFICAR: forma do segundo aviso. Dizer "por padrao", nunca numero fixo --\>`

`- Se todos os contatos escolherem \*\*Não posso atender agora\*\*, o pedido volta para a central.`

`- Quando a central \*\*encerra\*\* o pedido, você recebe um aviso por \*\*SMS e e-mail\*\*. O texto diz`

`  quem era a pessoa, informa que o alerta foi encerrado pela central e dá o motivo: a central não`

`  conseguiu falar com ninguém do grupo, a central conseguiu falar com a pessoa ou com alguém do`

`  grupo, ou o alerta ficou parado sem atividade. O aviso lembra: \*\*se ainda houver risco, ligue`

`  190 ou 192.\*\*`


`\<!-- ajuda: contato-sms-assinatura --\>`

`\*\*Atenção à assinatura.\*\* Neste período de testes, o SMS de encerramento pode aparecer assinado como`

`\*\*"Bot Pan"\*\*. É o mesmo sistema. O nome público ainda será definido.`

`\<!-- /ajuda --\>`


`\#\# 5. Se não funcionar`


`| Situação | O que fazer |`

`|---|---|`

`| Recebi só o SMS e não abre o aplicativo | Abra o aplicativo manualmente. Se não carregar, \*\*ligue 190\*\* ou \*\*192\*\* |`

`| Não recebi aviso nenhum, mas a pessoa disse que pediu ajuda | Ligue para ela. Se não atender, \*\*ligue 190\*\* |`

`| Aparece "Conta pendente de aprovação" ou "Conta indisponível" | Sua conta está em análise ou inativa. Fale com a pessoa que te convidou. Por enquanto, use \*\*190\*\* ou \*\*192\*\* |`

`| O alarme não tocou com o celular bloqueado | Veja o guia \*\*Proteção do aparelho\*\* (item 2). Em dúvida, abra o aplicativo de tempos em tempos |`

`| Quero responder pelo SMS | \*\*Ainda não é possível.\*\* O SMS é só um aviso para abrir o aplicativo |`


`\*\*Emergência: 190 (Polícia) · 192 (SAMU).\*\*`


`\#\# 6. Privacidade: o que você vê e o que não vê`


`\<!-- ajuda: contato-privacidade --\>`

`- Você vê \*\*apenas pedidos feitos depois que você aceitou o convite\*\*. Pedidos antigos não aparecem.`

`- Você vê o \*\*nome e o telefone\*\* da pessoa. \*\*Não\*\* vê CPF nem e-mail dela.`

`- Cada vez que alguém ouve um áudio, isso fica \*\*registrado\*\*.`

`- O áudio só existe se a pessoa \*\*autorizou\*\* a gravação.`

`- \*\*Não compartilhe\*\* localização, áudio ou prints com quem não precisa saber.`

`\<!-- /ajuda --\>`


`Os dados são tratados conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).`

`\<!-- VERIFICAR: link da politica de privacidade em /politicas/ e prazo de retencao do audio (padrao 365 dias, configuravel) --\>`


`\<!-- include:inicio \_comum/cadastro-instalacao.md versao=0.1.0 perfil=CONTATO\_CONFIANCA --\>`

`\#\# 7. Cadastro, download, instalação e atualização`


`Esta seção explica como \*\*criar sua conta\*\*, \*\*baixar e instalar\*\* o aplicativo e \*\*mantê-lo`

`atualizado\*\*. Faça uma vez e depois só atualize quando houver versão nova.`


`\> \*\*Atenção:\*\* o aplicativo \*\*não está na loja do celular\*\* (Google Play). Baixe \*\*somente\*\* pelo`

`\> endereço oficial indicado abaixo. \*\*Nunca\*\* instale um arquivo recebido por mensagem de`

`\> desconhecido. Isso pode ser um aplicativo falso.`


`\*\*Antes de começar, tenha:\*\*`

`- um celular \*\*Android\*\* \<!-- VERIFICAR: ha versao para iPhone (iOS)? Se nao, escrever "ainda nao ha versao para iPhone" --\>;`

`- \*\*internet\*\* (Wi-Fi ou dados móveis);`

`- seu \*\*e-mail\*\* ou \*\*celular\*\* e, se for pedido, seu \*\*CPF\*\*.`


`\#\#\# 7.1 Criar sua conta (cadastro na plataforma web)`


`1. No navegador do computador ou do celular, abra o endereço de cadastro: \{\{URL\_CADASTRO\}\}.`

`   \<!-- VERIFICAR: URL real do cadastro web e se o contato se cadastra sozinho ou apenas pelo convite --\>`

`2. Toque ou clique em \*\*Cadastrar\*\* \<!-- VERIFICAR: texto exato do botao --\>.`

`3. Preencha seus dados: nome, e-mail ou celular, CPF (se for pedido) e senha.`

`   \<!-- VERIFICAR: campos obrigatorios e opcionais para o perfil Contato de Confianca; regra da senha --\>`

`4. Leia e marque a caixa de aceite dos \*\*Termos de uso e da Política de Privacidade\*\*.`

`   Sem marcar, não é possível continuar.`

`5. Toque em \*\*Enviar\*\* \<!-- VERIFICAR: texto exato --\>.`

`6. Vai aparecer uma mensagem dizendo que seu cadastro está \*\*pendente de aprovação\*\*.`

`   Isso é normal: uma pessoa da central precisa liberar sua conta.`

`7. \*\*Espere a aprovação.\*\* Quando a conta for liberada, você recebe um \*\*SMS\*\* com o link para baixar o`

`   aplicativo. \<!-- VERIFICAR: prazo medio de aprovacao e se tambem chega e-mail --\>`


`\<!-- ajuda: contato-cadastro --\>`

`Depois de se cadastrar, sua conta fica \*\*em análise\*\* até a central aprovar. Antes disso, você não`

`consegue entrar nem receber avisos. Se precisar de ajuda urgente nesse período, ligue \*\*190\*\* ou \*\*192\*\*.`

`\<!-- /ajuda --\>`


`\*\*Guarde o e-mail ou o celular e a senha que você cadastrou.\*\* Você vai usá-los para entrar.`


`\#\#\# 7.2 Baixar o aplicativo`


`1. Quando receber o SMS de aprovação, toque no link. Ou, no navegador, abra:`

`   \*\*https://panico.franca.sp.gov.br/portal/app\*\*`

`2. \*\*Entre com sua conta\*\* (e-mail, CPF ou celular, e senha). O download só aparece depois do login.`

`3. Na página, toque em \*\*Baixar\*\* \<!-- VERIFICAR: texto do botao e se aparece o numero da versao --\>.`

`4. Espere terminar. O arquivo termina em \*\*.apk\*\* e fica na pasta \*\*Downloads\*\* do celular.`

`   \<!-- VERIFICAR: nome tipico do arquivo e tamanho aproximado --\>`

`5. Confira se a \*\*versão\*\* que aparece é a mais recente da página.`


`\#\#\# 7.3 Instalar o aplicativo (primeira vez)`


`1. Abra o arquivo baixado: toque na notificação de download ou procure o arquivo em \*\*Arquivos →`

`   Downloads\*\*.`

`2. O celular pode avisar que não está autorizado a instalar aplicativos de \*\*fontes desconhecidas\*\*.`

`   Isso é esperado, porque o aplicativo não vem da loja.`

`   - Toque em \*\*Configurações\*\*.`

`   - Ative a opção \*\*Permitir desta fonte\*\* para o programa que você usou para baixar`

`     (por exemplo, o navegador).`

`   - Volte e toque em \*\*Instalar\*\*.`

`   \<!-- VERIFICAR: nomes variam por marca. Capturas no Poco F5 (MIUI) e em um modelo Samsung/Motorola --\>`

`3. Se aparecer um aviso de segurança (como \*\*Play Protect\*\*), confirme \*\*apenas se\*\* você baixou pelo`

`   endereço oficial. Toque em \*\*Instalar mesmo assim\*\*.`

`   \<!-- VERIFICAR: se o aviso aparece com a assinatura de release atual --\>`

`4. Quando terminar, toque em \*\*Abrir\*\*.`

`5. \*\*Entre\*\* com seu e-mail, CPF ou celular e a senha cadastrada.`

`6. Aceite as \*\*permissões\*\* que o celular pedir, principalmente \*\*Notificações\*\* e \*\*Localização\*\*.`

`   Sem as notificações, os avisos podem não chegar.`

`   \<!-- VERIFICAR: quais permissoes o contato precisa (microfone e so do titular?) --\>`

`7. Se o seu celular for \*\*Xiaomi ou Poco\*\*, siga também o guia \*\*Proteção do aparelho\*\* (item 2).`

`8. Depois de instalar, \*\*desligue\*\* a permissão de instalar de fontes desconhecidas para o navegador.`

`   \<!-- VERIFICAR: recomendar ou nao --\>`


`\#\#\# 7.4 Aceitar o convite`


`Depois de entrar, aceite o convite da pessoa que escolheu você. Só depois do aceite você passa a receber`

`avisos (veja o item 2).`


`\#\#\# 7.5 Atualizar o aplicativo`


`\*\*Por que atualizar?\*\* As versões novas corrigem falhas e liberam recursos. Por exemplo, versões antigas`

`\*\*deixam de tocar o áudio\*\* do pedido de ajuda. Mantenha o aplicativo atualizado.`


`\<!-- ajuda: contato-atualizar --\>`

`Atualize quando houver versão nova. Baixe pelo endereço oficial e instale \*\*por cima\*\* da versão`

`antiga, \*\*sem desinstalar\*\*. Seu cadastro continua na conta.`

`\<!-- /ajuda --\>`


`1. Descubra a versão que você usa: \<!-- VERIFICAR: onde aparece a versao no APK (Perfil? Sobre?) --\>.`

`2. Abra \*\*https://panico.franca.sp.gov.br/portal/app\*\* e entre com sua conta.`

`3. Veja se a versão da página é \*\*mais nova\*\* que a do seu celular.`

`   \<!-- VERIFICAR: o app avisa sozinho quando ha versao nova? Se nao, escrever que a verificacao e manual --\>`

`4. Se for mais nova, toque em \*\*Baixar\*\* e depois abra o arquivo.`

`5. Toque em \*\*Atualizar\*\* ou \*\*Instalar\*\*. \*\*Não desinstale\*\* o aplicativo antes.`

`   \<!-- VERIFICAR: atualizar por cima exige a mesma assinatura (chave). Se a chave mudou, o Android exige desinstalar antes. Informar o caso --\>`

`6. Abra o aplicativo e confira se continua entrando na sua conta.`


`\#\#\# 7.6 Se algo der errado na instalação`


`| Situação | O que fazer |`

`|---|---|`

`| Não encontro o botão \*\*Baixar\*\* | Confira se você entrou com sua conta. Se aparecer "conta pendente", ela ainda não foi aprovada |`

`| O celular não deixa instalar | Ative \*\*Permitir desta fonte\*\* (item 7.3, passo 2) |`

`| Aparece "Aplicativo não instalado" | Libere espaço no celular e tente de novo. \<!-- VERIFICAR: orientar desinstalar a versao antiga e reinstalar --\> |`

`| Não recebi o SMS de aprovação | Espere um pouco e abra o endereço do download direto. Se continuar sem acesso, fale com a pessoa que te convidou |`

`| Esqueci minha senha | \<!-- VERIFICAR: fluxo "Esqueci a senha" (recuperacao por e-mail, CPF ou celular existe no backend) --\> |`

`| Não consegui instalar e preciso de ajuda agora | \*\*Ligue 190\*\* (Polícia) ou \*\*192\*\* (SAMU). O aplicativo não substitui a ligação |`


`Se nada disso resolver, escreva para \{\{URL\_CANAL\_FEEDBACK\}\} informando o \*\*modelo do celular\*\* e a`

`\*\*versão do Android\*\*. Não envie senha nem CPF.`

`\<!-- include:fim \_comum/cadastro-instalacao.md --\>`


`\#\# 8. Perguntas frequentes`


`\*\*A pessoa sabe que eu vi o pedido?\*\*`

`O sistema registra a visualização. \<!-- VERIFICAR: o que o titular enxerga e quando --\>`


`\*\*Posso recusar?\*\*`

`Pode. Toque em \*\*Não posso atender agora\*\*. Isso não é falha sua: a central procura outra pessoa.`


`\*\*Posso sair da lista de contatos?\*\*`

`Sim. Abra a aba \*\*Apoio\*\*, procure a pessoa em \*\*Quem eu apoio\*\*, toque em \*\*Deixar\*\* e confirme em`

`\*\*Deixar de apoiar\*\*. Outro caminho: \*\*Perfil → Deixar de ser contato de emergência\*\*.`

`Depois de sair, você deixa de receber os avisos dela.`

`\<!-- VERIFICAR: a pessoa e avisada quando o contato sai? --\>`


`\*\*E se eu estiver longe?\*\*`

`Responda com sinceridade. Se puder, \*\*ligue 190\*\* e informe o local que aparece no aplicativo.`


`\*\*O aviso pode ser falso ou ter engano?\*\*`

`Pode ocorrer. Se estiver em dúvida, tente ligar para a pessoa. Se não conseguir contato, \*\*ligue 190\*\*.`


`\*\*Por que o aviso às vezes vem com outro texto?\*\*`

`Em alguns casos a pessoa usa um modo discreto no próprio celular.`

`\<!-- VERIFICAR: confirmar que o aviso ao contato nunca e camuflado (RN-033 trata do titular) --\>`


`---`


`\*\*Sobre este documento\*\*`

`Guia do Contato de Confiança · versão \*\*0.3.0-homologacao\*\* · atualizado em \*\*16/10/2026\*\*`

`Testado com o aplicativo \*\*2.27 (68)\*\*, sem aceite formal.`

`Arquivo-fonte no repositório: \`docs/07\_doc\_academica/manuais/contato-de-confianca/manual.md\``

`Módulos comuns incluídos: \`\_comum/cadastro-instalacao.md\` (v0.1.0)`

`Histórico de mudanças: \`docs/07\_doc\_academica/manuais/contato-de-confianca/CHANGELOG.md\``

`Geração: commit \`\{\{GIT\_COMMIT\}\}\` · \`\{\{DATA\_BUILD\}\}\` · SHA-256 \`\{\{SHA256\}\}\` (preenchidos pelo build)`

`Dúvidas ou erros: \{\{URL\_CANAL\_FEEDBACK\}\}`
```

**Observação para o Cursor:** no modo só Markdown, o rodapé fica com as três variáveis (`\{\{GIT\_COMMIT\}\}`, `\{\{DATA\_BUILD\}\}` e `\{\{SHA256\}\}`) sem preencher. Não invente valores. O build da P7 as preencherá.

### 2.2. `contato-de-confianca/CHANGELOG.md`

```
Copiar

`\# Histórico de versões: Guia do Contato de Confiança`


`Formato: versão · data · tipo (MAIOR/MENOR/PATCH) · resumo · autor · referência.`

`A primeira linha da tabela deve ser igual a \`versao\_manual\` do \`manual.md\`.`


`| Versão | Data | Tipo | Resumo | Autor | Referência |`

`|---|---|---|---|---|---|`

`| 0.3.0-homologacao | 2026-10-16 | MENOR | Item 7 (cadastro, download, instalação e atualização, módulo comum 0.1.0); FAQ passa a item 8; rodapé de rastreabilidade | Professor Ricardo / Monica / Cursor | S5.P6, S5.P15 |`

`| 0.2.0-homologacao | 2026-10-16 | MENOR | Desvinculação do contato, texto real do encerramento, versão do APK 2.27 (68), aviso sobre assinatura "Bot Pan" | Professor Ricardo / Monica / Cursor | S5.P6 |`

`| 0.1.0-homologacao | 2026-10-16 | MENOR | Rascunho piloto | Monica | S5.P6 |`
```

### 2.3. `contato-de-confianca/\_fontes.md`

Fontes já confirmadas pelo Cursor. As demais ficam pendentes, e nenhuma será dada como verificada sem o retorno.

```
Copiar

`\# Mapa de fontes: Guia do Contato de Confiança (v0.3.0-homologacao)`


`Regra: nenhuma afirmação sem fonte. Situações: OK (confirmada), PENDENTE (a conferir), DIVERGE.`


`| \# | Afirmação | Fonte (arquivo:trecho) | Situação |`

`|---|---|---|---|`

`| 1 | Abrir a tela só registra visualização, não reconhece | DOMINIO\_REGRAS\_NEGOCIO.md RN-009; \`panic-ack-semantics.spec.ts\` | OK |`

`| 2 | Botões \*\*Estou indo ajudar\*\* / \*\*Nao posso atender agora\*\* | \`apps/mobile/app/(tabs)/received/\[id\].tsx:238,245\` | OK |`

`| 3 | Contato só vê eventos após aceitar o vínculo | RN-041 (\`contactAccessSince\`) | OK |`

`| 4 | Contato vê nome e telefone, não CPF nem e-mail | \`contactFacingSelect\` (S3.P1) | OK (confirmar no código) |`

`| 5 | Áudio só com consentimento | RN-014; \`audio-consent.spec.ts\` | OK |`

`| 6 | Texto do aviso de encerramento (SMS) e motivos | \`apps/backend/src/panic-events/operator-close.rules.ts:53-83\` | OK |`

`| 7 | Encerramento avisa o grupo por SMS e e-mail | RN-042 | OK |`

`| 8 | Mensagens "Conta pendente de aprovação" / "Conta indisponível" | \`auth.service.ts:331\`; \`jwt-auth.guard.ts:35\` | OK |`

`| 9 | Resposta por SMS não existe | PEND-20261015-001 | OK |`

`| 10 | Desvincular: aba Apoio \> Quem eu apoio \> Deixar \> Deixar de apoiar | \`apps/mobile/components/SupportPanel.tsx:154-169\` | OK |`

`| 11 | Desvincular: Perfil \> Deixar de ser contato de emergência | \`apps/mobile/app/(tabs)/profile.tsx:959\` | OK |`

`| 12 | Portal de download em \`/portal/app\`, exige login | \`apps/web/src/main.tsx:211-215\`; \`app-download-page.tsx:40\` | OK |`

`| 13 | SMS de aprovação traz o link de download | \`account-approval-notice.service.ts:11\` | OK (confirmar texto) |`

`| 14 | Login por e-mail, CPF ou celular | \`auth/identity.ts\` (S3.P3) | OK |`

`| 15 | SMS de encerramento assinado "Bot Pan" | \`operator-close.rules.ts\` | OK (PEND-A) |`

`| 16 | Push e SMS ao contato; local e áudio na tela | \`panic-escalation.worker.ts\`; \`received/\[id\].tsx\` | PENDENTE |`

`| 17 | Se todos recusam, o pedido volta para a central | S2.P1; \`escalation-policy.ts\` | PENDENTE |`

`| 18 | Escuta de áudio é registrada | \`panic\_audio\_listened\` (S1.P2) | PENDENTE |`

`| 19 | Fluxo e texto do convite/aceite | \`contacts/\` e telas do APK | PENDENTE |`

`| 20 | Aviso ao contato nunca é camuflado | RN-033; \`camouflage-copy.ts\` | PENDENTE |`

`| 21 | Caminho de menu até "Proteção do aparelho" | \`\_layout.tsx:220\`; \`device-protection.tsx\` | PENDENTE |`

`| 22 | O que o titular vê após leitura e resposta | \`getNotificationStatus\` (S2.P2) | PENDENTE |`

`| 23 | Titular é avisado quando o contato sai? | \`leaveAsContact\` (backend) | PENDENTE |`

`| 24 | Link da política e retenção do áudio | \`apps/web/public/politicas/\`; \`AUDIO\_RETENTION\_DAYS\` | PENDENTE |`

`| 25 | URL e campos do cadastro web; contato se cadastra sozinho? | \`apps/web/src/main.tsx\`; telas de registro | PENDENTE |`

`| 26 | Versão iOS existe? | \`apps/mobile/app.config.js\` | PENDENTE |`

`| 27 | App avisa de versão nova? Onde aparece a versão? | \`apps/mobile\` (Perfil/Sobre) | PENDENTE |`

`| 28 | Atualização por cima mantém a assinatura (APK 2.27) | \`with-android-release-signing.js\` | PENDENTE |`

`| 29 | Fluxo "Esqueci minha senha" | \`auth.service\` (recuperação) e telas | PENDENTE |`

`| 30 | Permissões que o contato precisa (microfone só do titular?) | \`apps/mobile/lib/permissions.ts\` | PENDENTE |`
```

### 2.4. `README.md` da pasta de manuais (modelo, com árvore regenerável)

```
Copiar

`\# Manuais de usuário`


`Fonte única em Markdown. Saídas: HTML (leitura principal) e PDF A4/A5, geradas por`

`\`scripts/build-manuais.sh\`. Plano: \`docs/05\_progresso/planos\_ativos/\` (onda S5).`


`\#\# Árvore (regenerada pelo build)`


`\<!-- ARVORE:INICIO --\>`

`docs/07\_doc\_academica/manuais/`

`├── README.md`

`├── ESTILO\_MANUAIS.md`

`├── \_modelo/`

`│   ├── manual.md`

`│   └── \_fontes.md`

`├── \_comum/`

`│   ├── cadastro-instalacao.md         v0.1.0 (em elaboração)`

`│   └── CHANGELOG.md`

`├── contato-de-confianca/`

`│   ├── manual.md                      v0.3.0-homologacao`

`│   ├── CHANGELOG.md`

`│   ├── \_fontes.md`

`│   └── capturas/`

`├── titular-panico/                    (em elaboração)`

`├── titular-saude/                     (em elaboração)`

`├── cuidador/                          (em elaboração)`

`└── operador/                          (restrito: publico: false)`

`\<!-- ARVORE:FIM --\>`


`\#\# Regras de versão`


`- Formato \`MAIOR.MENOR.PATCH-estado\`. MAIOR: o fluxo mudou. MENOR: seção ou passo novo. PATCH: correção`

`  de texto, link ou captura. Estado: \`homologacao\` ou \`estavel\`.`

`- Cada manual tem \`CHANGELOG.md\`. A primeira linha dele é igual a \`versao\_manual\`.`

`- Mudança em \`\_comum/\` sobe, no mínimo, o PATCH de todos os manuais que o incluem.`

`- Commit: \`docs(manuais): \<id\> \<versao\> - \<resumo\> (S5.Pn)\`. Tag na publicação: \`manual-\<id\>-vX.Y.Z\`.`

`- Operador: rodapé reduzido, sem caminho nem hash (documento restrito).`

`- Nenhuma publicação sem versão nova e entrada no CHANGELOG. \`build-manuais.sh --check\` falha se faltar.`


`\#\# Fluxo de edição`


`Pedido (PO) → rascunho e versão proposta (Monica) → verificação no código e \`\_fontes.md\` (Cursor) →`

`aprovação (PO) → gravação em commit pequeno (Cursor) → \`--check\` → publicação e tag (Cursor).`
```

### 2.5. `\_comum/cadastro-instalacao.md` (esqueleto)

Instrução ao Cursor, sem inventar conteúdo novo:

```
Copiar

`---`

`id: modulo-cadastro-instalacao`

`versao\_modulo: 0.1.0`

`atualizado\_em: 2026-10-16`

`incluido\_por: \[contato-de-confianca\]`

`---`

`\<!-- Base: copiar a secao "7. Cadastro, download, instalacao e atualizacao" de`

`contato-de-confianca/manual.md (entre include:inicio e include:fim). Marcar com`

`\<!-- perfil:CONTATO\_CONFIANCA ... --\> os trechos que variam por perfil (item 7.4 e permissoes).`

`Titular/Cuidador/Operador: ver tabela de variacoes no anexo S5. Nao inventar campos nem telas. --\>`
```

## 3. Prompt para o Cursor (escrita autorizada)

```
Copiar

`Tarefa de ESCRITA autorizada para S5, em passos com aprovacao. Commits pequenos.`

`Nao inventar RN, nao inserir real\_\* no plano, nao commitar secrets. Nao preencher \{\{GIT\_COMMIT\}\},`

`\{\{DATA\_BUILD\}\} e \{\{SHA256\}\}: sao do build (P7). Nao marcar PENDENTE como OK sem prova no codigo.`


`PASSO 1 (repo toolkit-agentes-skills): criar docs/07\_doc\_academica/manuais/ com README.md (arvore e`

` regras de versao), ESTILO\_MANUAIS.md (10 regras), \_modelo/manual.md (frontmatter ampliado: versao\_manual,`

` arquivo\_fonte, modulos\_comuns, changelog, clausula de homologacao com variaveis), \_modelo/\_fontes.md.`

` Conteudo GENERICO. Incluir a pasta em PRODUCT\_OWNED (upgrade-into.sh) e verificar o rsync do`

` bootstrap-into.sh para nao sobrescrever. Documentar no GUIA\_USO\_SKILLS.md. Mostrar diff antes do commit.`


`PASSO 2 (repo Bot\_Pan), apos aprovacao do PASSO 1:`

` a) ./scripts/atualizar-kit --check-only e depois o sync; confirmar que a pasta chegou.`

` b) Gravar contato-de-confianca/\{manual.md, CHANGELOG.md, \_fontes.md\} e o README com a arvore, conforme`

`    o pacote do PO (v0.3.0-homologacao). Criar \_comum/cadastro-instalacao.md (esqueleto) e`

`    \_comum/CHANGELOG.md (0.1.0).`

` c) Conferir as linhas PENDENTE de \_fontes.md (itens 16 a 30) e devolver tabela`

`    "afirmacao -\> arquivo:trecho -\> OK/DIVERGE". NAO editar o manual por conta propria: propor o diff.`

` d) Atualizar o anexo S5: 06\_manuais -\> 07\_doc\_academica/manuais; gesto = pressionar e ter 3 s para`

`    CANCELAR; cuidador aciona em nome do titular (S4.P6); RN-042; audio ~30 s no APK; decisoes D1-D23.`

` e) Registrar PEND-A..PEND-E (inserir-pendencia).`

` f) Aplicar a edicao do plano aprovada (P6, P7, P14, P15 e janelas) e atualizar planos\_ativos/README.md.`

` g) revisar-docs (links/indices). Devolver lista de arquivos alterados.`
```

## 4. Itens a observar

- **Manual ainda não publicável.** São cerca de 20 marcadores `VERIFICAR` e 15 linhas `PENDENTE` em `\_fontes.md`. Quando o Cursor devolver o item (c), eu reviso o texto e emito a **v0.3.1** apenas com PATCHes.

- **Cadastro e atualização por cima** são os pontos de maior risco. Se o APK 2.27 estiver assinado com chave diferente da anterior, a atualização por cima falha. Isso afeta todos os manuais.

- **PEND-B** (tela de conta pendente sem orientação 190/192): o manual já orienta, mas o ideal é o aplicativo orientar também.

- **D15 a D18** continuam abertas (aviso de celular vigiado, cadastro do contato, iOS, link do APK). O manual do **Titular** só avança depois delas.

## 5. Próximo passo

Quando o senhor trouxer a resposta do Cursor ao item (c), eu faço a v0.3.1. Depois escrevo o **anexo S5 completo** (contratos de `index.json` e `ajuda.json`, `capturas.yml`, variações por perfil) e o rascunho do **Manual do Titular Pânico**, que depende das decisões D15 a D18.

Qual dessas decisões o senhor consegue fechar agora?

Exemplo mais realístico do passo-a-passo de cadastro: ''' Parte Um - cadastro e instalação do Aplicativo móvel: Acesse o site panico.franca.sp.gov.br; 2. Não possui acesso? Clique em "Solicitar cadastro"; 3. Preencha as informações solicitadas - Nome completo, E-mail, Telefone, CPF, Perfil. - Perfil entre \{\[Usuário pânico\] ou \[Usuário saúde\] ou \[Usuário pânico & Saúde\]\}. Demais perfis, cadastro apenas interno por administradores do sistema. 3.1. Crie uma Senha e guarde em local seguro (Imprescindível para uso do sistema) Exemplo: \# Glaucia Machado Quinhão; \# glaucia@teste.com \# 16 92345 1234 \# 99999999999 \# \[usuário pânico & Saúde\] \# teste123 4. Clique em "Solicitar cadastro" A mensagem: "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." Em seguida deverá aguardar até que um operador aprove sua solicitação de cadastro. (Normalmente a aprovação é quase imediata, mas pode demorar até 24 horas) Você deverá receber um SMS (no. Celular cadastrado) e e-mail (no e-mail cadastrado), informando a sua aprovação com as informações adicionais necessárias para prosseguir. Verifique seu e-mail regularmente. 5. Após confirmada a aprovação: 5.1 A partir do celular com o no. cadastrado, siga o link enviado por SMS ou por E-mail, ou use o digite a URL "panico.franca.sp.gov.br" no Browser do celular para acessar novamente a tela de login no sistema. 5.1.2 Entre com seu e-mail, senha cadastrados e clique em "Entrar" Você será encaminhado(a) para a página de "Download do App". Escolha a versão recomendada para o seu celular Android ou IOS. (No Momento só disponível para Android) 5.1.3 Clique Baixar APK (Mais tarde será "Baixar Android" ou "Baixar IOS", quando disponível) 5.2 OU A partir do celular com o no. cadastrado, siga o link enviado por SMS ou por E-mail Para a Loja de aplicativos Android ou IOS (quando disponível) 6.Sigas as instruções para instalar o Aplicativo no seu Celular. (Clique em "\> Como instalar no Android." ou "\> como instalar no IOS." (quando disponível)) 7. Após instalado no celular, acesse o aplicativo VitaGuard: Entre com seu e-mail e senha. Leia e aceite os termos de uso do sistema (link no texto do checkbox) Clique em entrar. Aceite todos as solicitações e permissões de uso dos recursos do celular necessários para o funcionamento integral do aplicativo 8. entre em configurações: 8.1 Clique em "Gerenciar permissões de alerta" siga a lista e clique em "Permitir" em todos os itens de recurso que estiverem exibindo "Negada ou pendente" (em vermelho) Autorizando o serviço. Se quiser clique em revisar para verificar a autorização dos demais recursos (eventualmente ja autorizados) 8.2 Clique em "\<" para retorna para o menu de configurações. Escolha se deseja exibir o atalho flutuante Defina suas preferências Se desejar, edite dados Pessoais 8.3 Em endereço: Clique em "Importar dados", se quiser que o aplicativo importe seus dados do seu cadastro na prefeitura Edite ou digite manualmente todas as informações de cadastro (alterações aqui não espelham alterações no cadastro da prefeitura) Ou clique a opção " NÃO quero informar dados cadastrais de endereço agora" (Não recomendado) Clique em "Salvar endereço" para registrar as alterações. 9. Clique em "Saúde" para acessar a janela padrão de pedido de ajuda. Pronto você está pronto para operar. '''

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 21 segundos

Processo de Raciocínio

# Passo a passo realista do cadastro: módulo comum v0.2.0

Olá, professor Ricardo! Seu exemplo substitui as minhas suposições e é bem melhor. Ele traz os textos reais das telas, o prazo de aprovação, a entrega por SMS e e-mail, as permissões e a configuração inicial, que eu não tinha previsto. Reescrevi o módulo com base nele.

## 1. O que mudou em relação à v0.1.0

| Ponto | Minha v0.1.0 | Seu exemplo (vale este) |
| :-: | :-: | :-: |
| Início do cadastro | Botão "Cadastrar" em URL a descobrir | Site `panico.franca.sp.gov.br` → **Solicitar cadastro** |
| Campos | Genéricos | Nome completo, e-mail, telefone, CPF, **perfil** e senha |
| Perfis no autocadastro | Não previstos | Usuário pânico, Usuário saúde ou Usuário pânico & Saúde. Os demais perfis são criados só por administradores |
| Mensagem de envio | Texto genérico | "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." |
| Aprovação | Só SMS | **SMS e e-mail**, normalmente quase imediata, até 24 h |
| Download | Só pelo portal | Portal ("Baixar APK") **ou** loja de aplicativos (quando houver) |
| Instalação | Passos genéricos | O portal tem o link "Como instalar no Android" |
| Primeiro acesso | Só login | Login → aceitar os termos (checkbox com link) → permissões do sistema |
| Pós-instalação | Ausente | **Gerenciar permissões de alerta**, atalho flutuante, preferências, dados pessoais, endereço |
| Nome do app | "o aplicativo" | O app aparece como **VitaGuard** |

**Quatro cuidados:**

1. **Senha de exemplo.** O manual não deve mostrar `teste123`. Quem copia exemplos reaproveita a senha. Uso "crie uma senha forte, só sua" e deixo a senha de exemplo só no ambiente de capturas, nunca no texto.

2. **Dados de exemplo.** O CPF `99999999999` é inválido, e o nome e o e-mail lembram os de uma testadora real (`glaucia@teste.com`). Nas capturas, use uma pessoa totalmente fictícia (por exemplo, "Maria Exemplo", `maria@exemplo.invalid`, CPF de teste válido gerado).

3. **Seu texto fala em "Parte Um".** Pergunta: existe uma **Parte Dois** (uso do botão, rotina)? Se existir, ela vira o corpo do manual do Titular.

4. **Contato de Confiança não aparece como perfil de autocadastro.** Isso reabre a D16 (seção 5).

## 2. Módulo `\_comum/cadastro-instalacao.md` v0.2.0

Os `VERIFICAR` marcam o que seu exemplo não cobre. Os trechos `perfil:` variam por manual.

```
Copiar

`---`

`id: modulo-cadastro-instalacao`

`versao\_modulo: 0.2.0`

`atualizado\_em: 2026-10-16`

`incluido\_por: \[contato-de-confianca\]`

`---`


`\#\# 7. Cadastro, download, instalação e primeiros passos`


`Esta seção leva você da \*\*solicitação de cadastro\*\* até o \*\*aplicativo pronto para usar\*\*. Faça uma`

`vez. Depois, só atualize o aplicativo quando houver versão nova (item 7.8).`


`\> \*\*Atenção:\*\* o aplicativo \*\*não está na loja do celular\*\* (Google Play). Baixe \*\*somente\*\* pelo`

`\> endereço oficial: \*\*panico.franca.sp.gov.br\*\*. \*\*Nunca\*\* instale arquivo recebido de desconhecido.`

`\> Pode ser um aplicativo falso.`


`\*\*Antes de começar, tenha:\*\*`

`- um celular \*\*Android\*\* (por enquanto, ainda não há versão para iPhone/iOS);`

`- \*\*internet\*\* (Wi-Fi ou dados móveis);`

`- seu \*\*nome completo\*\*, \*\*e-mail\*\*, \*\*telefone (celular)\*\* e \*\*CPF\*\*.`


`\#\#\# 7.1 Solicitar o cadastro (no site)`


`1. No navegador, abra \*\*panico.franca.sp.gov.br\*\*.`

`2. Não tem acesso ainda? Toque em \*\*Solicitar cadastro\*\*.`

`3. Preencha as informações pedidas:`

`   - \*\*Nome completo\*\*`

`   - \*\*E-mail\*\*`

`   - \*\*Telefone\*\* (o celular que você vai usar)`

`   - \*\*CPF\*\*`

`   - \*\*Perfil\*\* (escolha um):`

`     - \*\*Usuário pânico\*\*`

`     - \*\*Usuário saúde\*\*`

`     - \*\*Usuário pânico & saúde\*\*`


`   Outros perfis (como operador e administrador) só são criados pela administração do sistema.`

`   \<!-- perfil:CONTATO\_CONFIANCA`

`   VERIFICAR: qual perfil o Contato de Confianca escolhe no autocadastro? Ou ele so entra por convite? --\>`

`4. \*\*Crie uma senha\*\* forte, só sua, e \*\*guarde em local seguro\*\*. Sem ela você não entra no sistema.`

`   Não use data de nascimento nem a senha de outros serviços.`

`   \<!-- VERIFICAR: regra de senha (tamanho minimo, caracteres) --\>`

`5. Toque em \*\*Solicitar cadastro\*\*.`

`6. Vai aparecer a mensagem: \*\*"Solicitação enviada. Após aprovação, faça login para acessar o portal`

`   em /portal/app."\*\* Isso é normal.`


`\<!-- ajuda: cadastro-aguardando --\>`

`Seu cadastro fica \*\*em análise\*\* até um operador aprovar. Antes disso, você não consegue entrar nem`

`usar o sistema. Se precisar de ajuda urgente nesse período, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU).`

`\<!-- /ajuda --\>`


`\#\#\# 7.2 Aguardar a aprovação`


`- Um operador da central analisa o seu pedido.`

`- Normalmente a aprovação é \*\*muito rápida\*\*, mas \*\*pode levar até 24 horas\*\*.`

`  \<!-- VERIFICAR: prazo e compromisso operacional (nao e garantia do sistema; dizer "normalmente") --\>`

`- Quando for aprovado, você recebe \*\*um SMS\*\* (no celular cadastrado) \*\*e um e-mail\*\* (no e-mail`

`  cadastrado), com as informações para continuar.`

`- \*\*Olhe seu e-mail com frequência\*\*, inclusive a caixa de \*\*spam\*\*.`


`\#\#\# 7.3 Entrar e baixar o aplicativo`


`Depois da aprovação, use o \*\*celular com o número cadastrado\*\*:`


`1. Toque no \*\*link do SMS ou do e-mail\*\*. Ou abra \*\*panico.franca.sp.gov.br\*\* no navegador do celular.`

`2. Digite seu \*\*e-mail\*\* e sua \*\*senha\*\* e toque em \*\*Entrar\*\*.`

`3. Você vai para a página \*\*Download do App\*\*. Escolha a versão do seu celular. \*\*No momento, só há`

`   versão para Android.\*\*`

`4. Toque em \*\*Baixar APK\*\*. (Mais tarde o botão será \*\*Baixar Android\*\* ou \*\*Baixar iOS\*\*, quando`

`   houver.)`

`5. Se o link recebido levar a uma \*\*loja de aplicativos\*\* (quando existir), instale por ela.`

`   Nesse caso, pule os itens 7.3 (passo 4) e 7.4.`


`\<!-- VERIFICAR: nome e tamanho aproximado do arquivo; se a pagina mostra o numero da versao --\>`


`\#\#\# 7.4 Instalar o aplicativo no celular`


`1. Na própria página de download, toque em \*\*Como instalar no Android\*\* e siga as instruções.`

`   (Quando houver, o mesmo vale para \*\*Como instalar no iOS\*\*.)`

`2. Abra o arquivo baixado (notificação de download ou \*\*Arquivos → Downloads\*\*).`

`3. Se o celular avisar sobre \*\*fontes desconhecidas\*\*, é esperado, porque o aplicativo não vem da loja:`

`   - Toque em \*\*Configurações\*\*.`

`   - Ative \*\*Permitir desta fonte\*\* para o programa que você usou para baixar (por exemplo, o`

`     navegador).`

`   - Volte e toque em \*\*Instalar\*\*.`

`   \<!-- VERIFICAR: nomes variam por marca. Capturas no Poco F5 (MIUI) e em um Samsung/Motorola --\>`

`4. Se aparecer um aviso de segurança do tipo \*\*Play Protect\*\*, toque em \*\*Instalar mesmo assim\*\*`

`   \*\*somente se\*\* você baixou pelo endereço oficial.`

`   \<!-- VERIFICAR: se o aviso aparece com a assinatura de release atual --\>`

`5. Toque em \*\*Abrir\*\*. O aplicativo se chama \*\*VitaGuard\*\*.`

`   \<!-- VERIFICAR: nome e icone em modo normal; ha troca de nome no modo discreto? --\>`

`6. Depois de instalar, \*\*desligue\*\* a permissão de instalar de fontes desconhecidas para o navegador.`


`\#\#\# 7.5 Primeiro acesso no aplicativo`


`1. Abra o aplicativo \*\*VitaGuard\*\*.`

`2. Digite seu \*\*e-mail\*\* e sua \*\*senha\*\*.`

`3. \*\*Leia e aceite os Termos de uso.\*\* O link está no texto da caixa de seleção. Sem marcar a caixa,`

`   não dá para continuar.`

`4. Toque em \*\*Entrar\*\*.`

`5. \*\*Aceite todas as solicitações e permissões\*\* que o celular pedir, para o aplicativo funcionar`

`   por completo. Principalmente \*\*Notificações\*\* e \*\*Localização\*\*.`

`   \<!-- VERIFICAR: lista exata de permissoes pedidas no primeiro uso e se o Contato precisa de microfone --\>`


`\#\#\# 7.6 Ajustar as configurações (faça uma vez)`


`\*\*a) Permissões de alerta\*\*`


`1. Abra \*\*Configurações\*\* e toque em \*\*Gerenciar permissões de alerta\*\*.`

`2. Percorra a lista. Em todo item marcado em \*\*vermelho\*\* como \*\*"Negada ou pendente"\*\*, toque em`

`   \*\*Permitir\*\*.`

`3. Se quiser, toque em \*\*Revisar\*\* para conferir os demais itens (alguns podem já estar autorizados).`

`4. Toque em \*\*\<\*\* para voltar ao menu de configurações.`


`\*\*b) Preferências\*\*`


`- Escolha se quer ver o \*\*atalho flutuante\*\*.`

`- Defina as outras preferências do seu jeito.`

`- Se quiser, edite seus \*\*Dados pessoais\*\*.`


`\*\*c) Endereço\*\*`


`- Toque em \*\*Importar dados\*\* se quiser trazer os dados do seu \*\*cadastro na prefeitura\*\*.`

`- Ou digite as informações manualmente. \*\*Atenção:\*\* o que você mudar aqui \*\*não altera\*\* o cadastro`

`  da prefeitura.`

`- Se não quiser informar agora, toque em \*\*"NÃO quero informar dados cadastrais de endereço agora"\*\*.`

`  \*\*Não é recomendado:\*\* o endereço ajuda a central a chegar até você.`

`  \<!-- VERIFICAR: de onde vem a importacao (SIGS?), quais campos, e se o endereco e obrigatorio --\>`

`- Toque em \*\*Salvar endereço\*\* para registrar.`


`\<!-- ajuda: config-endereco --\>`

`O endereço ajuda a central a chegar até você. Mudar o endereço no aplicativo \*\*não muda\*\* seu cadastro`

`na prefeitura. Você pode importar os dados do cadastro ou digitar tudo à mão.`

`\<!-- /ajuda --\>`


`\#\#\# 7.7 Pronto para usar`


`\<!-- perfil:TITULAR\_PANICO`

`Toque em \*\*Saúde\*\* para abrir a janela padrão de pedido de ajuda. Voce esta pronto(a) para operar.`

`VERIFICAR: qual aba/tela o Titular Panico usa; "Saude" vale para o perfil panico? --\>`


`\<!-- perfil:CONTATO\_CONFIANCA --\>`

`\*\*Aceite o convite\*\* da pessoa que escolheu você. Só depois do aceite você passa a receber avisos.`

`Pronto: agora, quando alguém pedir ajuda, você recebe o aviso no celular (veja o item 3).`

`\<!-- VERIFICAR: onde aparece o convite (aba Apoio?) e o texto dele --\>`


`\#\#\# 7.8 Atualizar o aplicativo`


`\*\*Por que atualizar?\*\* As versões novas corrigem falhas e liberam recursos. Versões antigas podem`

`\*\*deixar de funcionar em partes\*\*, como a escuta do áudio de um pedido.`


`\<!-- ajuda: app-atualizar --\>`

`Atualize quando houver versão nova. Baixe pelo endereço oficial e instale \*\*por cima\*\* da versão`

`antiga, \*\*sem desinstalar\*\*. Seu cadastro continua na conta.`

`\<!-- /ajuda --\>`


`1. Descubra a versão que você usa: \<!-- VERIFICAR: onde aparece a versao no APK --\>.`

`2. Abra \*\*panico.franca.sp.gov.br\*\*, entre e vá para \*\*Download do App\*\*.`

`3. Se a versão da página for \*\*mais nova\*\*, toque em \*\*Baixar APK\*\* e abra o arquivo.`

`   \<!-- VERIFICAR: o app avisa sozinho de versao nova? Se nao, a conferencia e manual --\>`

`4. Toque em \*\*Atualizar\*\* ou \*\*Instalar\*\*. \*\*Não desinstale\*\* antes.`

`   \<!-- VERIFICAR: atualizar por cima exige a mesma assinatura; se mudou, o Android exige desinstalar antes --\>`

`5. Abra o aplicativo e confira se continua entrando na sua conta.`


`\#\#\# 7.9 Se algo der errado`


`| Situação | O que fazer |`

`|---|---|`

`| Não chegou o SMS nem o e-mail de aprovação | Espere até 24 h, olhe o spam e tente entrar em \*\*panico.franca.sp.gov.br\*\* |`

`| Aparece "Conta pendente de aprovação" | Sua conta ainda está em análise. Para urgência, ligue \*\*190\*\* ou \*\*192\*\* |`

`| Não aparece o botão \*\*Baixar APK\*\* | Confira se você entrou com a conta aprovada |`

`| O celular não deixa instalar | Ative \*\*Permitir desta fonte\*\* (item 7.4, passo 3) |`

`| "Aplicativo não instalado" | Libere espaço e tente de novo. \<!-- VERIFICAR: orientar desinstalar a versao antiga? --\> |`

`| Esqueci minha senha | \<!-- VERIFICAR: fluxo "Esqueci a senha" existe no backend (e-mail, CPF ou celular); texto da tela --\> |`

`| Item de permissão continua em vermelho | Abra as configurações do celular, procure o aplicativo e permita manualmente |`

`| Preciso de ajuda agora | \*\*Ligue 190\*\* (Polícia) ou \*\*192\*\* (SAMU). O aplicativo não substitui a ligação |`


`Se nada resolver, escreva para \{\{URL\_CANAL\_FEEDBACK\}\} com o \*\*modelo do celular\*\* e a \*\*versão do`

`Android\*\*. Não envie senha nem CPF.`
```

## 3. Versões e CHANGELOG (D19 e D23)

Aplicando a regra aprovada: o módulo mudou de conteúdo relevante, então sobe de **0.1.0 para 0.2.0**, e o Guia do Contato sobe como **MENOR**, para **0.4.0-homologacao**, porque o item 7 mudou de estrutura. O item 7 ganha novas subseções (7.1–7.9), e as referências internas "item 7.3, passo 2" passam a "item 7.4, passo 3".

```
Copiar

`| Versão | Data | Tipo | Resumo | Autor | Referência |`

`|---|---|---|---|---|---|`

`| 0.4.0-homologacao | 2026-10-16 | MENOR | Item 7 reescrito com passo a passo real (Solicitar cadastro, aprovação por SMS e e-mail, Baixar APK, termos, permissões de alerta, endereço); módulo comum 0.2.0 | Professor Ricardo / Monica / Cursor | S5.P15 |`
```

Em `\_comum/CHANGELOG.md`:

```
Copiar

`| 0.2.0 | 2026-10-16 | MENOR | Passo a passo baseado no fluxo real informado pelo PO; adição de configuração inicial (permissões de alerta, preferências, endereço) | Professor Ricardo / Monica | S5.P15 |`

`| 0.1.0 | 2026-10-16 | MENOR | Esqueleto inicial | Monica | S5.P15 |`
```

No frontmatter do manual: `modulos\_comuns\[0\].versao: 0.2.0` e `versao\_manual: 0.4.0-homologacao`.

## 4. Novas linhas para o `\_fontes.md`

| \# | Afirmação | Fonte a conferir | Situação |
| :-: | :-: | :-: | :-: |
| 31 | Autocadastro com Nome, e-mail, telefone, CPF e perfil; botão **Solicitar cadastro** | `apps/web/src/` (tela de registro) | Informado pelo PO; PENDENTE no código |
| 32 | Perfis do autocadastro: pânico, saúde, pânico & saúde; demais só internos | `register.dto.ts`, `auth.service.ts` | PENDENTE |
| 33 | Mensagem "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." | tela de registro web | Informado pelo PO; PENDENTE |
| 34 | Aprovação avisa por SMS e e-mail | `account-approval-notice.service.ts` | PENDENTE (SMS confirmado antes; e-mail a conferir) |
| 35 | Prazo normal "quase imediato, até 24 h" | Política da central | Compromisso operacional, não do código |
| 36 | Botão **Baixar APK** e link "Como instalar no Android" | `app-download-page.tsx` | Informado pelo PO; PENDENTE |
| 37 | Aplicativo se chama **VitaGuard** | `app.config.js` | Informado pelo PO; PENDENTE |
| 38 | Termos: caixa de seleção com link, antes de **Entrar** | `login.tsx` | Informado pelo PO; PENDENTE |
| 39 | **Gerenciar permissões de alerta**, itens "Negada ou pendente" em vermelho, botões **Permitir** e **Revisar** | `alert-permissions.ts`, `profile.tsx` | Informado pelo PO; PENDENTE |
| 40 | Endereço: **Importar dados**, "NÃO quero informar dados cadastrais de endereço agora", **Salvar endereço** | `profile.tsx` (endereço) | Informado pelo PO; PENDENTE |
| 41 | Atalho flutuante e preferências | `profile.tsx` | Informado pelo PO; PENDENTE |
| 42 | A aba **Saúde** é a janela padrão de pedido de ajuda | `(tabs)/` | Informado pelo PO; PENDENTE para Pânico |

"Informado pelo PO" é fonte válida para o rascunho, mas o Cursor deve confirmar a redação exata de cada botão no código antes de o manual deixar de ser rascunho.

## 5. Perguntas que ficaram em aberto

| \# | Pergunta | Por que importa |
| :-: | :-: | :-: |
| D16 | O **Contato de Confiança** se cadastra pelo mesmo "Solicitar cadastro" (qual perfil?) ou só entra por convite de um titular? | O passo 3 do item 7.1 e todo o item 2 do manual dependem disso |
| D24 | Existe uma **Parte Dois** do seu texto (uso diário)? | Define o conteúdo do manual do Titular |
| D25 | Para o perfil **pânico** sem saúde, a janela inicial também é a aba **Saúde**? | Define o item 7.7 do Titular Pânico |
| D26 | O **endereço** é obrigatório para quem é só Contato? | Pode ser reduzido no manual do Contato |

## 6. Prompt para o Cursor (leitura)

```
Copiar

`Tarefa SOMENTE LEITURA. Responda em tabela "afirmacao -\> arquivo:trecho -\> OK/DIVERGE".`

`Confira as linhas 31 a 42 do \_fontes.md (autocadastro, perfis, mensagem de envio, e-mail de aprovacao,`

`botoes do portal, nome VitaGuard, termos, permissoes de alerta, endereco, atalho flutuante, aba Saude).`

`Responda tambem: (a) existe perfil proprio para Contato de Confianca no autocadastro? (b) ha tela de`

`convite e onde? (c) o endereco e obrigatorio para algum perfil? (d) texto do e-mail de aprovacao.`

`Nao altere arquivos.`
```

## 7. Próximo passo

Se o senhor concordar, o Cursor grava esta versão no lugar do item 7 do pacote anterior (o resto do pacote não muda). Com as respostas do Cursor e de D16, D24, D25 e D26, eu emito a **v0.4.1** do Contato e abro o rascunho do **Manual do Titular Pânico**, com o item 7 já pronto por este módulo.

Qual destas perguntas o senhor consegue responder agora? A D16 é a mais urgente.

Onde crio o módulo: \_comum/cadastro-instalacao.md?

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 3 segundos

# Onde criar o módulo `\_comum/cadastro-instalacao.md`

Olá, professor Ricardo! O módulo vai na pasta de manuais, **no repositório Bot\_Pan**, ao lado das pastas dos perfis:

```
Copiar

`docs/07\_doc\_academica/manuais/\_comum/cadastro-instalacao.md`
```

## 1. Caminho completo na árvore

```
Copiar

`Bot\_Pan/                                  \<- raiz do repositório`

`└── docs/`

`    └── 07\_doc\_academica/`

`        └── manuais/`

`            ├── README.md`

`            ├── ESTILO\_MANUAIS.md`

`            ├── \_modelo/`

`            ├── \_comum/                   \<- CRIAR esta pasta`

`            │   ├── cadastro-instalacao.md   \<- CRIAR este arquivo (v0.2.0)`

`            │   └── CHANGELOG.md             \<- CRIAR (histórico do módulo)`

`            └── contato-de-confianca/`

`                ├── manual.md`

`                ├── CHANGELOG.md`

`                └── \_fontes.md`
```

O prefixo `\_` em `\_comum` e `\_modelo` indica pasta de apoio. Ela não é um manual publicado, e o build não gera saída própria para ela.

## 2. Como criar (duas formas)

**Forma A: pelo Cursor (recomendada).** No prompt da Etapa B, o passo 2(b) já manda criar `\_comum/cadastro-instalacao.md` e `\_comum/CHANGELOG.md`. Basta colar o texto do módulo v0.2.0 (da minha resposta anterior, seção 2) e pedir:

```
Copiar

`Crie docs/07\_doc\_academica/manuais/\_comum/cadastro-instalacao.md com o conteudo`

`fornecido (modulo v0.2.0) e docs/07\_doc\_academica/manuais/\_comum/CHANGELOG.md com as`

`linhas 0.2.0 e 0.1.0. Nao preencha nem altere nada alem disso. Commit:`

`docs(manuais): \_comum 0.2.0 - passo a passo de cadastro e instalacao (S5.P15)`
```

**Forma B: manualmente, no terminal (WSL).** Na raiz do repositório:

```
Copiar

`mkdir -p docs/07\_doc\_academica/manuais/\_comum`

`nano docs/07\_doc\_academica/manuais/\_comum/cadastro-instalacao.md`

`nano docs/07\_doc\_academica/manuais/\_comum/CHANGELOG.md`
```

Cole o conteúdo, salve (`Ctrl+O`, Enter, `Ctrl+X`) e confira com:

```
Copiar

`git status`
```

## 3. Pontos de atenção

1. **Ordem.** O Passo 1 do prompt anterior (molde `toolkit-agentes-skills`) deve vir antes. Assim a pasta `manuais/` já existe e está protegida no `atualizar-kit`. Se o senhor criar o módulo antes, o próximo sync do molde pode sobrescrever o conteúdo.

2. **Módulo comum não é publicado sozinho.** Ele só aparece dentro dos manuais que o incluem, pela linha `\<!-- include: ... --\>`. No piloto em Markdown, o item 7 do manual do Contato é uma **cópia** do módulo. Por isso, a regra D23 vale: ao mudar um, o Cursor sincroniza o outro e sobe a versão dos dois.

3. **Frontmatter.** O arquivo começa com o bloco `---` (id, `versao\_modulo: 0.2.0`, data e `incluido\_por`). Sem ele, o build não confere a versão.

4. **Commit.** Use o padrão aprovado: `docs(manuais): \_comum 0.2.0 - \<resumo\> (S5.P15)`.

Se preferir, posso entregar o conteúdo já em um único bloco, pronto para colar, com o item 7 do Contato atualizado (v0.4.0) para o Cursor sincronizar os dois de uma vez. Quer que eu faça isso?

gere as novas linhas para o \_fontes no formato .md

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 1 segundos

# Novas linhas para o `\_fontes.md` (itens 31 a 42)

Olá, professor Ricardo! Segue o trecho no formato `.md`, para anexar ao fim da tabela de `contato-de-confianca/\_fontes.md`. Acrescentei uma coluna **Origem**, que diferencia o que veio do seu texto do que já foi provado no código. Também incluí as perguntas (a) a (d) do prompt anterior como itens 43 a 46, para o Cursor responder e fechar a rastreabilidade.

Caminho: `docs/07\_doc\_academica/manuais/contato-de-confianca/\_fontes.md`

```
Copiar

`\<!-- Acrescentar ao final da tabela principal. Itens 1 a 30 permanecem como estão. --\>`

`\<!-- Origem: PO = informado pelo Professor Ricardo (passo a passo de 16/10/2026); CODIGO = provado no repositório. --\>`

`\<!-- Regra: "PO" é fonte válida para rascunho. Só vira OK depois que o Cursor confirmar o texto exato no código. --\>`


`| \# | Afirmação | Fonte a conferir (arquivo:trecho) | Origem | Situação |`

`|---|---|---|---|---|`

`| 31 | Autocadastro pelo botão \*\*Solicitar cadastro\*\*, com Nome completo, E-mail, Telefone, CPF e Perfil | \`apps/web/src/\` (tela de registro) | PO | PENDENTE |`

`| 32 | Perfis disponíveis no autocadastro: Usuário pânico, Usuário saúde e Usuário pânico & saúde. Demais perfis só criados por administradores | \`register.dto.ts\`; \`auth.service.ts\` | PO | PENDENTE |`

`| 33 | Mensagem ao enviar: "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." | tela de registro web | PO | PENDENTE |`

`| 34 | Aprovação avisa por \*\*SMS e e-mail\*\* | \`account-approval-notice.service.ts\` | PO (SMS já confirmado no item 13) | PENDENTE (e-mail) |`

`| 35 | Prazo da aprovação: normalmente quase imediata, até 24 h | Política operacional da central | PO | Compromisso operacional, não do código. Redigir como "normalmente" |`

`| 36 | Portal \*\*Download do App\*\* com botão \*\*Baixar APK\*\* e link "Como instalar no Android" | \`apps/web/src/app-download-page.tsx\` | PO | PENDENTE |`

`| 37 | O aplicativo aparece com o nome \*\*VitaGuard\*\* | \`apps/mobile/app.config.js\` | PO | PENDENTE |`

`| 38 | No primeiro acesso, os Termos de uso têm caixa de seleção com link, antes de \*\*Entrar\*\* | \`apps/mobile/app/login.tsx\` | PO | PENDENTE |`

`| 39 | \*\*Gerenciar permissões de alerta\*\*: itens "Negada ou pendente" em vermelho, botões \*\*Permitir\*\* e \*\*Revisar\*\* | \`alert-permissions.ts\`; \`profile.tsx\` | PO | PENDENTE |`

`| 40 | Endereço: \*\*Importar dados\*\*, "NÃO quero informar dados cadastrais de endereço agora" e \*\*Salvar endereço\*\*; alterações não espelham o cadastro da prefeitura | \`profile.tsx\` (seção de endereço) | PO | PENDENTE |`

`| 41 | Configurações: atalho flutuante, preferências e edição de dados pessoais | \`profile.tsx\` | PO | PENDENTE |`

`| 42 | A aba \*\*Saúde\*\* abre a janela padrão de pedido de ajuda | \`apps/mobile/app/(tabs)/\` | PO | PENDENTE (conferir para o perfil Pânico) |`

`| 43 | Existe perfil próprio de Contato de Confiança no autocadastro? (decisão D16) | \`register.dto.ts\`; telas de registro | A apurar | PENDENTE |`

`| 44 | Há tela de convite do contato e onde ela fica (aba Apoio?) | \`SupportPanel.tsx\`; \`contacts/\` | A apurar | PENDENTE |`

`| 45 | O endereço é obrigatório para algum perfil? (decisão D26) | \`profile.tsx\`; DTO de endereço | A apurar | PENDENTE |`

`| 46 | Texto exato do e-mail de aprovação | \`account-approval-notice.service.ts\`; modelo de e-mail | A apurar | PENDENTE |`


`\<!-- Fim das linhas 31 a 46. --\>`
```

## Observações

1. **Cabeçalho da tabela.** A tabela original do `\_fontes.md` tem quatro colunas (`\#`, `Afirmação`, `Fonte`, `Situação`). As novas linhas têm cinco, com **Origem**. O mais simples é o Cursor acrescentar a coluna **Origem** também às linhas 1 a 30, com "CODIGO" nas já confirmadas e "A apurar" nas pendentes. Se preferir manter quatro colunas, posso devolver o trecho sem a coluna Origem.

2. **Versão.** Como `\_fontes.md` é apoio e não é publicado, a mudança não sobe a versão do manual. Ela entra no commit do módulo: `docs(manuais): contato-de-confianca 0.4.0 - fontes 31 a 46 (S5.P15)`.

3. **Referências cruzadas.** Os itens 43 e 45 correspondem às decisões D16 e D26. Quando o Cursor responder, eu atualizo a coluna **Situação** e emito a **v0.4.1**.

Quer que eu devolva o `\_fontes.md` completo (itens 1 a 46, com a coluna Origem), para o Cursor gravar de uma vez?

Respostas perguntas 5: D16 Contato de confiança se cadastra pelo mesmo sistema; D24 Não. D25 Nâo. É específica de Pânico D26 SIM

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 1 segundos

# Decisões D16, D24, D25 e D26 registradas

Olá, professor Ricardo! Com as suas respostas, fecho quatro pendências. Uma delas pede um esclarecimento antes de eu emitir a v0.4.1.

## 1. Decisões e consequências

| \# | Resposta | Consequência nos manuais |
| :-: | :-: | :-: |
| D16 | O Contato de Confiança se cadastra pelo mesmo sistema | O item 7.1 vale para ele. Falta saber **qual perfil ele escolhe** (ver seção 2) |
| D24 | Não há "Parte Dois" | O manual do Titular terá o item 7 do módulo comum e, depois dele, o uso do botão. O texto do uso virá do código e das RNs, não de um texto seu |
| D25 | A janela inicial é específica do perfil Pânico | O item 7.7 do Titular Pânico não pode usar a aba **Saúde**. Falta saber qual é a aba inicial do perfil Pânico |
| D26 | O endereço é obrigatório | Muda o item 7.6c (ver seção 3) |

## 2. Pergunta nova (D16 continua incompleta)

O autocadastro só oferece três perfis: **Usuário pânico**, **Usuário saúde** e **Usuário pânico & saúde**. Não existe "Contato de Confiança" na lista. Então, qual é o caminho do Contato?

- **Opção 1:** ele escolhe **Usuário pânico** (ou outro) no cadastro, e o vínculo de contato vem depois, pelo convite.

- **Opção 2:** existe outra forma que não conheço.

Tenho uma hipótese, que ainda não conferi no código: o contato pode ser cadastrado com qualquer perfil e só passa a ser "contato" ao aceitar o convite. Peço ao Cursor que confirme (item 43 do `\_fontes.md`).

## 3. Ajuste do item 7.6c (endereço obrigatório)

Como o endereço é obrigatório, a opção "NÃO quero informar dados cadastrais de endereço agora" parece contradizer a regra. Pode haver duas leituras:

- O endereço é obrigatório **para pedir ajuda**, e a opção de adiar permite entrar no aplicativo sem ele; ou

- O endereço é obrigatório para **concluir o cadastro**, e a opção de adiar é só uma etapa temporária.

Redação provisória, que vale para as duas leituras:

```
Copiar

`\*\*c) Endereço (obrigatório)\*\*`


`- Toque em \*\*Importar dados\*\* se quiser trazer os dados do seu \*\*cadastro na prefeitura\*\*.`

`- Ou digite as informações manualmente. \*\*Atenção:\*\* o que você mudar aqui \*\*não altera\*\* o cadastro`

`  da prefeitura.`

`- O endereço é \*\*obrigatório\*\*: ele ajuda a central a chegar até você.`

`  \<!-- VERIFICAR: o que acontece se o usuario tocar em "NAO quero informar dados cadastrais de`

`  endereco agora"? Bloqueia algum recurso (ex.: pedido de ajuda)? Ajustar o texto conforme o codigo --\>`

`- Toque em \*\*Salvar endereço\*\* para registrar.`
```

Mantive a opção de adiar fora do texto, porque a frase "Não recomendado" não combina com "obrigatório". O Cursor deve dizer o que a opção faz de fato.

## 4. Atualização do `\_fontes.md`

| \# | Situação anterior | Nova situação |
| :-: | :-: | :-: |
| 43 | A apurar | Resposta parcial do PO: o contato se cadastra pelo mesmo sistema. **Perfil escolhido: a apurar** |
| 44 | PENDENTE | Sem mudança |
| 45 | PENDENTE | **PO: sim, obrigatório.** Cursor deve confirmar no código e dizer o que a opção de adiar faz |
| 42 | PENDENTE | PO: a aba inicial é específica do Pânico. **Nome da aba do Pânico: a apurar** |

Nova linha:

| \# | Afirmação | Fonte a conferir | Origem | Situação |
| :-: | :-: | :-: | :-: | :-: |
| 47 | Qual é a janela/aba padrão de pedido de ajuda do perfil Pânico | `apps/mobile/app/(tabs)/` | A apurar | PENDENTE |

## 5. Versões

Esta etapa só registra decisões. O módulo **não muda** de versão ainda, porque a mudança do item 7.6c será gravada junto com as respostas do Cursor. Quando eu emitir o texto final, aplico:

- módulo comum: **0.2.1** (PATCH, ajuste de redação);

- Guia do Contato: **0.4.1-homologacao**.

## 6. Prompt de complemento para o Cursor (somente leitura)

```
Copiar

`Tarefa SOMENTE LEITURA. Tabela "afirmacao -\> arquivo:trecho -\> OK/DIVERGE".`

`1. Qual perfil o Contato de Confianca escolhe no "Solicitar cadastro"? O vinculo de contato so`

`   nasce ao aceitar o convite (contacts/)? Um usuario de qualquer perfil pode ser contato?`

`2. Qual e a aba/janela inicial do perfil Pânico apos o primeiro acesso (nome exato da aba e do botao)?`

`3. Endereco: e obrigatorio? Para qual perfil e em que momento (cadastro, primeiro pedido de ajuda)?`

`   O que acontece ao tocar "NAO quero informar dados cadastrais de endereco agora"?`

`4. Conferir os itens 31 a 47 do \_fontes.md.`

`Nao altere arquivos.`
```

Quando o senhor trouxer as respostas do Cursor, eu emito o módulo **0.2.1** e o Guia do Contato **0.4.1**. Se preferir, o senhor já pode me dizer qual perfil o contato costuma escolher na prática. Isso adianta o texto.

sim. devolva o fonte refatorado com coluna origem

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 1 segundos

# `\_fontes.md` refatorado (itens 1 a 47, com coluna Origem)

Olá, professor Ricardo! Segue o arquivo completo, para o Cursor gravar de uma vez. Reclassifiquei os itens 1 a 30 pela **Origem**:

- **CÓDIGO**: o Cursor já provou no repositório.

- **PO**: informado pelo senhor.

- **A apurar**: ainda sem prova.

As situações dos itens 1 a 30 vêm do pacote anterior. Atualizei os itens 42, 43, 45 e 47 com as suas respostas D16, D25 e D26.

Caminho: `docs/07\_doc\_academica/manuais/contato-de-confianca/\_fontes.md`

```
Copiar

`\# Mapa de fontes: Guia do Contato de Confiança (v0.3.0-homologacao, em evolução para 0.4.x)`


`Regra: nenhuma afirmação sem fonte. Nada vira OK sem o texto exato conferido no código.`


`\*\*Legenda de Origem\*\*`

`- CÓDIGO: provado no repositório pelo Cursor.`

`- PO: informado pelo Professor Ricardo (válido para rascunho, não é prova).`

`- A apurar: ainda sem fonte.`


`\*\*Legenda de Situação\*\*`

`- OK: confirmada.`

`- OK (conferir): confirmada em parte; falta checar o texto ou o detalhe indicado.`

`- PENDENTE: a conferir pelo Cursor.`

`- DIVERGE: o código contradiz o manual (corrigir o manual).`

`- OPERACIONAL: compromisso da central, não do código.`


`| \# | Afirmação | Fonte (arquivo:trecho) | Origem | Situação |`

`|---|---|---|---|---|`

`| 1 | Abrir a tela só registra visualização, não reconhece | DOMINIO\_REGRAS\_NEGOCIO.md RN-009; \`panic-ack-semantics.spec.ts\` | CÓDIGO | OK |`

`| 2 | Botões \*\*Estou indo ajudar\*\* e \*\*Nao posso atender agora\*\* | \`apps/mobile/app/(tabs)/received/\[id\].tsx:238,245\` | CÓDIGO | OK |`

`| 3 | Contato só vê eventos após aceitar o vínculo | RN-041 (\`contactAccessSince\`) | CÓDIGO | OK |`

`| 4 | Contato vê nome e telefone, não CPF nem e-mail | \`contactFacingSelect\` (S3.P1) | CÓDIGO | OK (conferir) |`

`| 5 | Áudio só com consentimento | RN-014; \`audio-consent.spec.ts\` | CÓDIGO | OK |`

`| 6 | Texto do aviso de encerramento (SMS) e motivos | \`apps/backend/src/panic-events/operator-close.rules.ts:53-83\` | CÓDIGO | OK |`

`| 7 | Encerramento avisa o grupo por SMS e e-mail | RN-042 | CÓDIGO | OK |`

`| 8 | Mensagens "Conta pendente de aprovação" e "Conta indisponível" | \`auth.service.ts:331\`; \`jwt-auth.guard.ts:35\` | CÓDIGO | OK |`

`| 9 | Resposta por SMS não existe | PEND-20261015-001 | CÓDIGO | OK |`

`| 10 | Desvincular: aba Apoio \> Quem eu apoio \> Deixar \> Deixar de apoiar | \`apps/mobile/components/SupportPanel.tsx:154-169\` | CÓDIGO | OK |`

`| 11 | Desvincular: Perfil \> Deixar de ser contato de emergência | \`apps/mobile/app/(tabs)/profile.tsx:959\` | CÓDIGO | OK |`

`| 12 | Portal de download em \`/portal/app\`, exige login | \`apps/web/src/main.tsx:211-215\`; \`app-download-page.tsx:40\` | CÓDIGO | OK |`

`| 13 | SMS de aprovação traz o link de download | \`account-approval-notice.service.ts:11\` | CÓDIGO | OK (conferir texto) |`

`| 14 | Login por e-mail, CPF ou celular | \`auth/identity.ts\` (S3.P3) | CÓDIGO | OK |`

`| 15 | SMS de encerramento assinado "Bot Pan" | \`operator-close.rules.ts\` | CÓDIGO | OK (PEND-A) |`

`| 16 | Push e SMS ao contato; local e áudio na tela | \`panic-escalation.worker.ts\`; \`received/\[id\].tsx\` | A apurar | PENDENTE |`

`| 17 | Se todos recusam, o pedido volta para a central | S2.P1; \`escalation-policy.ts\` | A apurar | PENDENTE |`

`| 18 | Escuta de áudio é registrada | \`panic\_audio\_listened\` (S1.P2) | A apurar | PENDENTE |`

`| 19 | Fluxo e texto do convite e do aceite | \`contacts/\`; telas do APK | A apurar | PENDENTE |`

`| 20 | Aviso ao contato nunca é camuflado | RN-033; \`camouflage-copy.ts\` | A apurar | PENDENTE |`

`| 21 | Caminho de menu até "Proteção do aparelho" | \`\_layout.tsx:220\`; \`device-protection.tsx\` | A apurar | PENDENTE |`

`| 22 | O que o titular vê após leitura e resposta | \`getNotificationStatus\` (S2.P2) | A apurar | PENDENTE |`

`| 23 | Titular é avisado quando o contato sai? | \`leaveAsContact\` (backend) | A apurar | PENDENTE |`

`| 24 | Link da política e retenção do áudio | \`apps/web/public/politicas/\`; \`AUDIO\_RETENTION\_DAYS\` | A apurar | PENDENTE |`

`| 25 | URL e campos do cadastro web; contato se cadastra sozinho? | \`apps/web/src/main.tsx\`; telas de registro | A apurar | PENDENTE (parte respondida: ver itens 31 e 43) |`

`| 26 | Existe versão iOS? | \`apps/mobile/app.config.js\` | PO (hoje só Android) | PENDENTE |`

`| 27 | App avisa de versão nova? Onde aparece a versão? | \`apps/mobile\` (Perfil ou Sobre) | A apurar | PENDENTE |`

`| 28 | Atualização por cima mantém a assinatura (APK 2.27) | \`with-android-release-signing.js\` | A apurar | PENDENTE |`

`| 29 | Fluxo "Esqueci minha senha" | \`auth.service\` (recuperação); telas | A apurar | PENDENTE |`

`| 30 | Permissões que o contato precisa (microfone só do titular?) | \`apps/mobile/lib/permissions.ts\` | A apurar | PENDENTE |`

`| 31 | Autocadastro pelo botão \*\*Solicitar cadastro\*\*, com Nome completo, E-mail, Telefone, CPF e Perfil | \`apps/web/src/\` (tela de registro) | PO | PENDENTE |`

`| 32 | Perfis do autocadastro: Usuário pânico, Usuário saúde e Usuário pânico & saúde. Demais perfis só por administradores | \`register.dto.ts\`; \`auth.service.ts\` | PO | PENDENTE |`

`| 33 | Mensagem ao enviar: "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." | tela de registro web | PO | PENDENTE |`

`| 34 | Aprovação avisa por \*\*SMS e e-mail\*\* | \`account-approval-notice.service.ts\` | PO (SMS já no item 13) | PENDENTE (e-mail) |`

`| 35 | Prazo da aprovação: normalmente quase imediata, até 24 h | Política da central | PO | OPERACIONAL (redigir como "normalmente") |`

`| 36 | Portal \*\*Download do App\*\* com botão \*\*Baixar APK\*\* e link "Como instalar no Android" | \`apps/web/src/app-download-page.tsx\` | PO | PENDENTE |`

`| 37 | O aplicativo aparece com o nome \*\*VitaGuard\*\* | \`apps/mobile/app.config.js\` | PO | PENDENTE |`

`| 38 | Termos de uso: caixa de seleção com link, antes de \*\*Entrar\*\* | \`apps/mobile/app/login.tsx\` | PO | PENDENTE |`

`| 39 | \*\*Gerenciar permissões de alerta\*\*: itens "Negada ou pendente" em vermelho; botões \*\*Permitir\*\* e \*\*Revisar\*\* | \`alert-permissions.ts\`; \`profile.tsx\` | PO | PENDENTE |`

`| 40 | Endereço: \*\*Importar dados\*\*, "NÃO quero informar dados cadastrais de endereço agora" e \*\*Salvar endereço\*\*; alterações não espelham o cadastro da prefeitura | \`profile.tsx\` (seção de endereço) | PO | PENDENTE |`

`| 41 | Configurações: atalho flutuante, preferências e edição de dados pessoais | \`profile.tsx\` | PO | PENDENTE |`

`| 42 | A aba \*\*Saúde\*\* abre a janela padrão de pedido de ajuda (vale para Saúde; o Pânico tem janela própria, ver item 47) | \`apps/mobile/app/(tabs)/\` | PO | PENDENTE |`

`| 43 | O Contato de Confiança se cadastra pelo mesmo sistema (D16). Perfil que ele escolhe: a apurar | \`register.dto.ts\`; telas de registro | PO (parcial) | PENDENTE |`

`| 44 | Há tela de convite do contato e onde ela fica (aba Apoio?) | \`SupportPanel.tsx\`; \`contacts/\` | A apurar | PENDENTE |`

`| 45 | Endereço é obrigatório (D26). O que faz a opção "NÃO quero informar... agora"? | \`profile.tsx\`; DTO de endereço | PO (obrigatório) | PENDENTE |`

`| 46 | Texto exato do e-mail de aprovação | \`account-approval-notice.service.ts\`; modelo de e-mail | A apurar | PENDENTE |`

`| 47 | Janela ou aba padrão de pedido de ajuda do perfil Pânico (D25) | \`apps/mobile/app/(tabs)/\` | A apurar | PENDENTE |`


`\#\# Pendências ligadas a decisões`


`| Decisão | Itens | Estado |`

`|---|---|---|`

`| D16 (contato se cadastra pelo mesmo sistema) | 25, 43 | Respondida em parte; falta o perfil escolhido |`

`| D25 (janela inicial específica do Pânico) | 42, 47 | Respondida; falta o nome da aba |`

`| D26 (endereço obrigatório) | 40, 45 | Respondida; falta o efeito da opção de adiar |`

`| D24 (sem "Parte Dois") | n/a | Respondida |`


`\#\# Resumo da contagem`


`| Origem | Quantidade |`

`|---|---|`

`| CÓDIGO | 15 (itens 1 a 15) |`

`| PO | 15 (itens 26, 31 a 43, 45; o 43 e o 45 em parte) |`

`| A apurar | 17 |`

`| Total | 47 |`
```

## Observações

1. **Contagem.** Reconto: itens 1 a 15 são CÓDIGO (15). São PO os itens 26, 31 a 43 e 45, num total de 15. Os demais são "A apurar", num total de 17. Se algum item mudar de origem, o Cursor atualiza o resumo.

2. **Commit sugerido:** `docs(manuais): contato-de-confianca 0.4.0 - fontes 1 a 47 com coluna Origem (S5.P15)`. Como `\_fontes.md` é arquivo de apoio, a versão do manual não sobe por causa dele.

3. **Item 26** (iOS) ficou como "PO", pois o senhor informou que hoje só existe Android. O Cursor ainda deve confirmar no código.

Posso seguir com o módulo **0.2.1** e o Guia do Contato **0.4.1** assim que o Cursor devolver as respostas do prompt de complemento?

Linhas 31–42 de \_fontes.md \# Afirmação arquivo:trecho OK/DIVERGE 31 Autocadastro pelo botão Solicitar cadastro, com Nome, E-mail, Telefone, CPF e Perfil signup-page.tsx:90-178 (título/botão + campos); link em login-page.tsx:208 OK com ressalva: ordem real é Nome → Email → CPF → Telefone → Perfil (+ Justificativa, Senha) 32 Perfis no autocadastro só: Usuário pânico / saúde / pânico & saúde; demais só admin signup-page.tsx:15-20; auth.constants.ts:6 PUBLIC\_SIGNUP\_ROLES = TITULAR, CONTATO, CUIDADOR DIVERGE — web oferece também Contato e Cuidador 33 Mensagem: "Solicitação enviada. Após aprovação, faça login… /portal/app." signup-page.tsx:77 OK 34 Aprovação avisa por SMS e e-mail account-approval-notice.service.ts:10-28 (mesmo texto nos dois canais; falha de um não impede o outro) OK 35 Prazo: quase imediata, até 24 h Sem regra/código no repositório DIVERGE (só política operacional; não há fonte no código) 36 Portal Download do App com Baixar APK e "Como instalar no Android" portal-layout.tsx:17; app-download-page.tsx:99,134,145-154 (\<details\>/summary, não link externo) OK 37 App com nome VitaGuard app.config.js:11,28; header \_layout.tsx:129 OK (variante vitaguard) 38 Termos: checkbox + link antes de Entrar login.tsx:78-79,231-249 → [https://panico.franca.sp.gov.br/politicas/](https://panico.franca.sp.gov.br/politicas/) OK 39 Gerenciar permissões de alerta: "Negada ou pendente" vermelho; botões Permitir e Revisar profile.tsx:532; alert-permissions.ts:59-95,139-147 (\#c53030) DIVERGE parcial — FSI/overlay usam Configurar (não "Permitir") quando pendente 40 Endereço: Importar dados, "NÃO quero informar…", Salvar endereço; não espelha cadastro prefeitura/SUS profile.tsx:753-761,843; address-cadastro.ts:1-4 OK 41 Configurações: atalho flutuante, preferências, edição de dados (tabs)/\_layout.tsx:198-203 (aba Configurações); profile.tsx:538-554 (flutuante) + seções nome/endereço/preferências OK 42 Aba Saúde abre janela padrão de pedido de ajuda \_layout.tsx:141-154 (tab Saude → index); index.tsx:554-567 (acionamento) DIVERGE para Contato puro: aba home some (showsAlertHome só se titular ativo); se cair na tela, vê "apenas contato de apoio" (index.tsx:539-548), não o pedido de socorro (a) Existe perfil próprio para Contato de Confiança no autocadastro? Sim. No combo: label Contato (CONTATO), hint “Recebe os alertas dos titulares que o convidarem…”. Backend aceita profileType: CONTATO em PUBLIC\_SIGNUP\_ROLES. → Contraria a afirmação \#32 do \_fontes.md. (b) Há tela de convite e onde? Sim, em dois lados: Contato (receber/aceitar): aba Apoio → SupportPanel — seção Convites (Aceitar/Recusar) + Quem eu apoio. apps/mobile/app/(tabs)/support.tsx · SupportPanel.tsx · tab em \_layout.tsx:181-189. Titular (enviar): aba Contatos — busca + convite manual/SMS. apps/mobile/app/(tabs)/contacts.tsx. Web: /signup?convite=… mostra aviso de convite (signup-page.tsx:92-93). (c) O endereço é obrigatório para algum perfil? No backend, não — campos de endereço no RegisterDto são @IsOptional(). No APK, se o usuário não marcar “NÃO quero informar…”, CEP/rua/número/bairro/cidade/UF passam a ser exigidos na validação local (missingAddressMessage). Com o skip marcado, deixa de ser obrigatório (com aviso de atraso no socorro). Não há regra distinta “só para perfil X” no DTO; a UI de endereço aparece no cadastro/perfil do fluxo de saúde/titular. (d) Texto do e-mail de aprovação Assunto: Cadastro aprovado — Botão do Pânico Corpo (SMS e e-mail iguais): Seu cadastro no Botão do Pânico foi aprovado. Entre em \{origin\}/login e baixe o aplicativo em \{origin\}/portal/app. (origin = URL pública do painel, ex. [https://panico.franca.sp.gov.br](https://panico.franca.sp.gov.br/)) Fonte: apps/backend/src/notifications/account-approval-notice.service.ts:10-14.

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 1 segundos

# Respostas do Cursor incorporadas: `\_fontes.md` v2, módulo 0.3.0 e Guia 0.5.0

Olá, professor Ricardo! O retorno do Cursor corrige quatro pontos do seu passo a passo e muda o rumo do manual. Segue o que mudou e o texto pronto para gravar.

## 1. Resultado da conferência (itens 31 a 46)

| \# | Resultado | Efeito no manual |
| :-: | :-: | :-: |
| 31 | OK com ressalva | A ordem real dos campos é **Nome → E-mail → CPF → Telefone → Perfil**, e há também **Justificativa** e **Senha**. Ajustar o item 7.1 |
| 32 | **DIVERGE** | O autocadastro oferece também **Contato** e **Cuidador**. Isso responde à D16: o Contato escolhe o perfil **Contato** |
| 33 | OK | Sem mudança |
| 34 | OK | SMS e e-mail com o mesmo texto. Se um canal falhar, o outro segue |
| 35 | **DIVERGE** | O prazo de 24 h é só política operacional. Manter "normalmente", sem prometer |
| 36 | OK | "Como instalar no Android" é um bloco que se expande na própria página (não é link externo) |
| 37 | OK | Nome VitaGuard confirmado (variante `vitaguard`) |
| 38 | OK | O link dos Termos leva a `/politicas/` |
| 39 | **DIVERGE parcial** | Alguns itens usam **Configurar**, e não **Permitir**, quando estão pendentes |
| 40 | OK | Sem mudança |
| 41 | OK | Sem mudança |
| 42 | **DIVERGE para Contato** | O Contato puro **não tem** a aba Saúde com o pedido de socorro. Ele vê "apenas contato de apoio" |
| 43 a 46 | Respondidos | Ver abaixo |

**Respostas às perguntas (a) a (d):**

- **(a)** Existe o perfil **Contato** no autocadastro, com a dica "Recebe os alertas dos titulares que o convidarem…".

- **(b)** O convite do Contato fica na aba **Apoio**, na seção **Convites** (**Aceitar** ou **Recusar**). O titular envia pela aba **Contatos**. Também existe o link `/signup?convite=…`, que mostra um aviso de convite no cadastro web.

- **(c)** O endereço **não é obrigatório no servidor**. No aplicativo, é exigido (CEP, rua, número, bairro, cidade e UF) **a menos que** a pessoa marque "NÃO quero informar…". Nesse caso aparece um aviso de **atraso no socorro**.

- **(d)** O e-mail tem o assunto **"Cadastro aprovado — Botão do Pânico"**, e o corpo é igual ao do SMS.

**Duas observações importantes:**

1. **Sobre a D26.** O senhor respondeu "SIM, o endereço é obrigatório". O código mostra que ele é obrigatório **no aplicativo, por padrão**, mas **pode ser dispensado** pela opção "NÃO quero informar…". Em vez de mudar o código, proponho ajustar o texto: "preencha o endereço; é o recomendado" com o aviso do atraso. **Preciso da sua decisão (D27, seção 5).**

2. **Nome do produto.** O e-mail e o SMS dizem **"Botão do Pânico"**, o aplicativo se chama **VitaGuard**, e o SMS de encerramento diz **"Bot Pan"**. São três nomes para o mesmo sistema. Isso agrava a **PEND-E** e o manual precisa avisar o leitor (item 3).

## 2. `\_fontes.md`: linhas atualizadas (31 a 47)

Substitua as linhas 31 a 47 e o quadro de pendências por este trecho:

```
Copiar

`| 31 | Autocadastro pelo botão \*\*Solicitar cadastro\*\*; campos na ordem: Nome, E-mail, CPF, Telefone, Perfil, Justificativa, Senha | \`signup-page.tsx:90-178\`; \`login-page.tsx:208\` | CÓDIGO | OK (ordem corrigida) |`

`| 32 | Autocadastro oferece Usuário pânico, saúde, pânico & saúde, \*\*Contato\*\* e \*\*Cuidador\*\*; demais perfis só por administradores | \`signup-page.tsx:15-20\`; \`auth.constants.ts:6\` (PUBLIC\_SIGNUP\_ROLES = TITULAR, CONTATO, CUIDADOR) | CÓDIGO | OK (corrigido; a versão do PO divergia) |`

`| 33 | Mensagem: "Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app." | \`signup-page.tsx:77\` | CÓDIGO | OK |`

`| 34 | Aprovação avisa por SMS e e-mail, com o mesmo texto; falha de um canal não impede o outro | \`account-approval-notice.service.ts:10-28\` | CÓDIGO | OK |`

`| 35 | Prazo "quase imediato, até 24 h" não tem fonte no código | Política da central | PO | OPERACIONAL (redigir como "normalmente") |`

`| 36 | Portal \*\*Download do App\*\*, botão \*\*Baixar APK\*\*, bloco expansível "Como instalar no Android" | \`portal-layout.tsx:17\`; \`app-download-page.tsx:99,134,145-154\` | CÓDIGO | OK |`

`| 37 | Aplicativo com nome \*\*VitaGuard\*\* (variante \`vitaguard\`) | \`app.config.js:11,28\`; \`\_layout.tsx:129\` | CÓDIGO | OK |`

`| 38 | Termos: caixa de seleção com link para \`/politicas/\`, antes de \*\*Entrar\*\* | \`login.tsx:78-79,231-249\` | CÓDIGO | OK |`

`| 39 | \*\*Gerenciar permissões de alerta\*\*: "Negada ou pendente" em vermelho; \*\*Permitir\*\* e \*\*Revisar\*\*; alguns itens (tela cheia e sobreposição) usam \*\*Configurar\*\* | \`profile.tsx:532\`; \`alert-permissions.ts:59-95,139-147\` | CÓDIGO | OK (com ressalva: texto do botão varia) |`

`| 40 | Endereço: \*\*Importar dados\*\*, "NÃO quero informar…", \*\*Salvar endereço\*\*; não espelha o cadastro da prefeitura ou do SUS | \`profile.tsx:753-761,843\`; \`address-cadastro.ts:1-4\` | CÓDIGO | OK |`

`| 41 | Configurações: atalho flutuante, preferências e dados pessoais | \`(tabs)/\_layout.tsx:198-203\`; \`profile.tsx:538-554\` | CÓDIGO | OK |`

`| 42 | Aba \*\*Saúde\*\* abre a janela de pedido de ajuda \*\*apenas para titular ativo\*\*; Contato puro vê "apenas contato de apoio" | \`\_layout.tsx:141-154\`; \`index.tsx:539-567\` | CÓDIGO | OK (Contato: aba Saúde não se aplica) |`

`| 43 | Existe perfil \*\*Contato\*\* no autocadastro (hint: "Recebe os alertas dos titulares que o convidarem…") | \`signup-page.tsx\`; \`auth.constants.ts:6\` | CÓDIGO | OK |`

`| 44 | Convite: Contato aceita ou recusa na aba \*\*Apoio \> Convites\*\*; titular envia na aba \*\*Contatos\*\*; link \`/signup?convite=…\` | \`support.tsx\`; \`SupportPanel.tsx\`; \`\_layout.tsx:181-189\`; \`contacts.tsx\`; \`signup-page.tsx:92-93\` | CÓDIGO | OK |`

`| 45 | Endereço: não obrigatório no servidor; no APK é exigido (CEP, rua, número, bairro, cidade, UF) salvo se marcar "NÃO quero informar…", com aviso de atraso no socorro | \`RegisterDto\`; \`missingAddressMessage\` (\`profile.tsx\`) | CÓDIGO | OK (D26 a rever: ver D27) |`

`| 46 | E-mail de aprovação: assunto "Cadastro aprovado — Botão do Pânico"; corpo "Seu cadastro no Botão do Pânico foi aprovado. Entre em \{origin\}/login e baixe o aplicativo em \{origin\}/portal/app." | \`account-approval-notice.service.ts:10-14\` | CÓDIGO | OK |`

`| 47 | Janela padrão de pedido de ajuda do perfil Pânico | \`apps/mobile/app/(tabs)/\` | A apurar | PENDENTE (o Cursor confirmou a aba Saúde → index; falta dizer se o rótulo muda para Pânico) |`
```

Atualize também o quadro de pendências: D16 fechada, D25 e D26 em revisão (D27).

## 3. Módulo `\_comum/cadastro-instalacao.md` v0.3.0

Alterações em relação à 0.2.0. Os trechos que não aparecem aqui permanecem iguais.

**Item 7.1, passos 3 e 6 (substituir):**

```
Copiar

`3. Preencha as informações pedidas, \*\*nesta ordem\*\*:`

`   - \*\*Nome\*\*`

`   - \*\*E-mail\*\*`

`   - \*\*CPF\*\*`

`   - \*\*Telefone\*\* (o celular que você vai usar)`

`   - \*\*Perfil\*\* (escolha o que descreve você):`

`     - \*\*Usuário pânico\*\*, \*\*Usuário saúde\*\* ou \*\*Usuário pânico & saúde\*\*: para quem pede ajuda.`

`     - \*\*Contato\*\*: para quem \*\*recebe os alertas\*\* das pessoas que o convidarem.`

`     - \*\*Cuidador\*\*: para quem acompanha ou aciona ajuda em nome de outra pessoa.`

`   - \*\*Justificativa\*\* (explique em poucas palavras por que está pedindo acesso)`

`   - \*\*Senha\*\*`


`   Operadores e administradores são criados só pela administração do sistema.`

`   \<!-- perfil:CONTATO\_CONFIANCA`

`   Se você recebeu um convite por link, o cadastro mostra um aviso de convite. Escolha \*\*Contato\*\*. --\>`
```

O passo 6 permanece com a mensagem original (OK).

**Item 7.2 (substituir o texto do e-mail):**

```
Copiar

`- Quando for aprovado, você recebe \*\*um SMS\*\* e \*\*um e-mail\*\* com o mesmo texto: \*"Seu cadastro no`

`  Botão do Pânico foi aprovado. Entre em … /login e baixe o aplicativo em … /portal/app."\*`

`  Se um dos dois não chegar, o outro deve chegar. O assunto do e-mail é \*\*"Cadastro aprovado —`

`  Botão do Pânico"\*\*.`

`- Normalmente a aprovação é rápida, mas \*\*não há prazo garantido\*\*. Depende da central.`
```

**Item 7.3 e 7.4 (substituir o trecho do "Como instalar"):**

```
Copiar

`Na página de download, toque em \*\*Como instalar no Android\*\*. O bloco se \*\*abre na própria página\*\*`

`e mostra as instruções. (Quando houver iPhone, haverá um bloco igual para iOS.)`
```

**Item 7.5, passo 3 (substituir):**

```
Copiar

`3. \*\*Leia os Termos de uso\*\* (toque no link ao lado da caixa), \*\*marque a caixa\*\* e toque em \*\*Entrar\*\*.`
```

**Item 7.6a, passo 2 (substituir):**

```
Copiar

`2. Percorra a lista. Em todo item marcado em \*\*vermelho\*\* como \*\*"Negada ou pendente"\*\*, toque no`

`   botão do item. Ele pode se chamar \*\*Permitir\*\* ou \*\*Configurar\*\* (este abre uma tela do`

`   celular onde você deve ativar a permissão). Se a permissão continuar em vermelho, volte e repita.`
```

**Item 7.6c, endereço (substituir, aguardando a D27):**

```
Copiar

`\*\*c) Endereço\*\*`


`- Toque em \*\*Importar dados\*\* para trazer os dados do seu \*\*cadastro na prefeitura\*\*, ou digite tudo`

`  à mão. Mudar o endereço aqui \*\*não altera\*\* o cadastro da prefeitura nem do SUS.`

`- Preencha \*\*CEP, rua, número, bairro, cidade e UF\*\*.`

`- Existe a opção \*\*"NÃO quero informar dados cadastrais de endereço agora"\*\*. \*\*Não é recomendada\*\*:`

`  sem endereço, o \*\*socorro pode demorar mais\*\* para chegar até você.`

`- Toque em \*\*Salvar endereço\*\*.`
```

**Item 7.7 (substituir):**

```
Copiar

`\<!-- perfil:CONTATO\_CONFIANCA --\>`

`Como \*\*Contato\*\*, você não tem botão de pedido de ajuda. Abra a aba \*\*Apoio\*\*. Em \*\*Convites\*\*, toque em`

`\*\*Aceitar\*\* no convite da pessoa que escolheu você. Só depois do aceite você passa a receber avisos.`

`Sem convite, o aplicativo mostra que você é "apenas contato de apoio". Isso é normal.`


`\<!-- perfil:TITULAR\_SAUDE`

`Toque em \*\*Saúde\*\* para abrir a janela de pedido de ajuda. --\>`


`\<!-- perfil:TITULAR\_PANICO`

`Abrir a janela de pedido de ajuda. VERIFICAR (item 47): rótulo e aba do perfil Pânico. --\>`
```

**Item 7.8, passo 2 e tabela 7.9 (ajustes):**

- O nome "Botão do Pânico" aparece no SMS e no e-mail. Acrescente à linha da tabela "Não chegou o SMS nem o e-mail": "A mensagem vem com o nome **Botão do Pânico**".

- Item 7.5, passo 1: "Abra o aplicativo **VitaGuard**".

**Aviso novo, logo após a caixa "Atenção" do início do item 7:**

```
Copiar

`\> \*\*Nomes diferentes, o mesmo sistema.\*\* Durante os testes, você pode ver \*\*Botão do Pânico\*\* (SMS e`

`\> e-mail), \*\*VitaGuard\*\* (aplicativo) e \*\*Bot Pan\*\* (aviso de encerramento). O nome público ainda`

`\> será definido.`
```

## 4. Versões e CHANGELOG

Pela regra D19 e D23:

```
Copiar

`| 0.3.0 | 2026-10-16 | MENOR | Ordem real dos campos; perfis Contato e Cuidador no autocadastro; texto real do e-mail; botão Configurar; endereço com aviso de atraso; aviso de nomes diferentes; item 7.7 por perfil | Professor Ricardo / Monica / Cursor | S5.P15 |`

Copiar

`| 0.5.0-homologacao | 2026-10-16 | MENOR | Módulo comum 0.3.0: cadastro como Contato, convite na aba Apoio, texto real do e-mail, endereço sem prometer obrigatoriedade | Professor Ricardo / Monica / Cursor | S5.P15 |`
```

No frontmatter do manual: `versao\_manual: 0.5.0-homologacao` e `modulos\_comuns\[0\].versao: 0.3.0`. No `\_fontes.md`, o cabeçalho passa a "em evolução para 0.5.x".

**Efeito no Guia do Contato (item 2):** o passo 1 hoje diz "Instale e aceite o convite". Passa a dizer: "Crie sua conta escolhendo o perfil **Contato** (item 7) e aceite o convite na aba **Apoio**".

## 5. Decisões para o senhor

| \# | Decisão | Minha recomendação |
| :-: | :-: | :-: |
| D27 | Endereço: obrigatório de fato? Hoje o aplicativo permite adiar | Manter o código e o texto como "recomendado, com aviso de atraso no socorro". Se a regra da central for obrigatório, é preciso mudar o aplicativo, e isso vira pendência de código |
| D28 | Nomes diferentes (Botão do Pânico, VitaGuard, Bot Pan) | Manter o aviso no manual até a PEND-E. Priorizar essa pendência, pois confunde o leitor |
| D29 | Prazo de aprovação | Manter "normalmente rápida, sem prazo garantido", sem citar 24 h |
| D30 | Aviso de atraso: PEND-B ampliada | Registrar como nova pendência: a tela de conta pendente deveria orientar 190/192 |

## 6. Próximo passo

Com a sua resposta à D27, eu consolido o **Guia do Contato v0.5.0** completo (itens 1 a 8) e abro o rascunho do **Manual do Titular Pânico**. Falta ainda o item 47 (rótulo do perfil Pânico), que o Cursor pode responder no próximo retorno. Qual é a sua decisão sobre o endereço (D27)?

D27 à D30: Siga suas recomendações

![](https://assets.monica.im/home-web/_next/static/media/monicaLogo.83e0ae18.png)MonicaClaude Sonnet 5.5

Pensou por 2 segundos

# Decisões D27 a D30 registradas: Guia do Contato v0.5.0-homologação consolidado

Olá, professor Ricardo! Com as suas decisões, fecho o pacote. Segue o registro e o texto completo, para o Cursor gravar.

## 1. Decisões registradas (anexo S5)

| \# | Decisão | Valor aprovado |
| :-: | :-: | :-: |
| D27 | Endereço | Texto "recomendado, com aviso de atraso no socorro". Código não muda |
| D28 | Três nomes (Botão do Pânico, VitaGuard, Bot Pan) | Aviso fixo no manual até a PEND-E, que passa a ter prioridade |
| D29 | Prazo de aprovação | "Normalmente rápida, sem prazo garantido". Sem citar 24 h |
| D30 | Tela de conta pendente | Nova pendência: **PEND-F**. A tela deve orientar 190/192 (amplia a PEND-B) |

**Pendências atualizadas:**

- **PEND-B:** orientação 190/192 na tela de conta PENDING (agora ligada à PEND-F).

- **PEND-E:** nome público do produto, prioridade alta.

- **PEND-F (nova):** revisar a tela de conta pendente e a mensagem pós-cadastro, com orientação de emergência.

## 2. Arquivos a gravar

### 2.1. `\_comum/cadastro-instalacao.md` v0.3.0 (completo)

```
Copiar

`---`

`id: modulo-cadastro-instalacao`

`versao\_modulo: 0.3.0`

`atualizado\_em: 2026-10-16`

`incluido\_por: \[contato-de-confianca\]`

`---`


`\#\# 7. Cadastro, download, instalação e primeiros passos`


`Esta seção leva você da \*\*solicitação de cadastro\*\* até o \*\*aplicativo pronto para usar\*\*. Faça uma`

`vez. Depois, só atualize o aplicativo quando houver versão nova (item 7.8).`


`\> \*\*Atenção:\*\* o aplicativo \*\*não está na loja do celular\*\* (Google Play). Baixe \*\*somente\*\* pelo`

`\> endereço oficial: \*\*panico.franca.sp.gov.br\*\*. \*\*Nunca\*\* instale arquivo recebido de desconhecido.`

`\> Pode ser um aplicativo falso.`


`\> \*\*Nomes diferentes, o mesmo sistema.\*\* Durante os testes, você pode ver \*\*Botão do Pânico\*\* (SMS e`

`\> e-mail), \*\*VitaGuard\*\* (aplicativo) e \*\*Bot Pan\*\* (aviso de encerramento). O nome público ainda`

`\> será definido.`


`\*\*Antes de começar, tenha:\*\*`

`- um celular \*\*Android\*\* (por enquanto, ainda não há versão para iPhone/iOS);`

`- \*\*internet\*\* (Wi-Fi ou dados móveis);`

`- seu \*\*nome\*\*, \*\*e-mail\*\*, \*\*CPF\*\* e \*\*telefone (celular)\*\*.`


`\#\#\# 7.1 Solicitar o cadastro (no site)`


`1. No navegador, abra \*\*panico.franca.sp.gov.br\*\*.`

`2. Não tem acesso ainda? Toque em \*\*Solicitar cadastro\*\*.`

`3. Preencha as informações pedidas, \*\*nesta ordem\*\*:`

`   - \*\*Nome\*\*`

`   - \*\*E-mail\*\*`

`   - \*\*CPF\*\*`

`   - \*\*Telefone\*\* (o celular que você vai usar)`

`   - \*\*Perfil\*\* (escolha o que descreve você):`

`     - \*\*Usuário pânico\*\*, \*\*Usuário saúde\*\* ou \*\*Usuário pânico & saúde\*\*: para quem pede ajuda.`

`     - \*\*Contato\*\*: para quem \*\*recebe os alertas\*\* das pessoas que o convidarem.`

`     - \*\*Cuidador\*\*: para quem acompanha ou aciona ajuda em nome de outra pessoa.`

`   - \*\*Justificativa\*\* (explique em poucas palavras por que está pedindo acesso)`

`   - \*\*Senha\*\*`


`   Operadores e administradores são criados só pela administração do sistema.`

`   \<!-- perfil:CONTATO\_CONFIANCA`

`   Se você recebeu um convite por link, o cadastro mostra um aviso de convite. Escolha \*\*Contato\*\*. --\>`

`4. \*\*Crie uma senha\*\* forte, só sua, e \*\*guarde em local seguro\*\*. Sem ela você não entra no sistema.`

`   Não use data de nascimento nem a senha de outros serviços.`

`   \<!-- VERIFICAR: regra de senha (tamanho minimo, caracteres) --\>`

`5. Toque em \*\*Solicitar cadastro\*\*.`

`6. Vai aparecer a mensagem: \*\*"Solicitação enviada. Após aprovação, faça login para acessar o portal`

`   em /portal/app."\*\* Isso é normal.`


`\<!-- ajuda: cadastro-aguardando --\>`

`Seu cadastro fica \*\*em análise\*\* até um operador aprovar. Antes disso, você não consegue entrar nem`

`usar o sistema. Se precisar de ajuda urgente nesse período, ligue \*\*190\*\* (Polícia) ou \*\*192\*\* (SAMU).`

`\<!-- /ajuda --\>`


`\#\#\# 7.2 Aguardar a aprovação`


`- Um operador da central analisa o seu pedido.`

`- Normalmente a aprovação é rápida, mas \*\*não há prazo garantido\*\*. Depende da central.`

`- Quando for aprovado, você recebe \*\*um SMS\*\* e \*\*um e-mail\*\* com o mesmo texto: \*"Seu cadastro no`

`  Botão do Pânico foi aprovado. Entre em … /login e baixe o aplicativo em … /portal/app."\*`

`  Se um dos dois não chegar, o outro deve chegar. O assunto do e-mail é \*\*"Cadastro aprovado —`

`  Botão do Pânico"\*\*.`

`- \*\*Olhe seu e-mail com frequência\*\*, inclusive a caixa de \*\*spam\*\*.`


`\#\#\# 7.3 Entrar e baixar o aplicativo`


`Depois da aprovação, use o \*\*celular com o número cadastrado\*\*:`


`1. Toque no \*\*link do SMS ou do e-mail\*\*. Ou abra \*\*panico.franca.sp.gov.br\*\* no navegador do celular.`

`2. Digite seu \*\*e-mail\*\* e sua \*\*senha\*\* e toque em \*\*Entrar\*\*.`

`3. Você vai para a página \*\*Download do App\*\*. \*\*No momento, só há versão para Android.\*\*`

`4. Toque em \*\*Baixar APK\*\*. (Mais tarde o botão será \*\*Baixar Android\*\* ou \*\*Baixar iOS\*\*, quando`

`   houver.)`

`5. Se um dia o link levar a uma \*\*loja de aplicativos\*\*, instale por ela e pule o item 7.4.`


`\<!-- VERIFICAR: nome e tamanho aproximado do arquivo; se a pagina mostra o numero da versao --\>`


`\#\#\# 7.4 Instalar o aplicativo no celular`


`1. Na página de download, toque em \*\*Como instalar no Android\*\*. O bloco se \*\*abre na própria página\*\*`

`   e mostra as instruções. (Quando houver iPhone, haverá um bloco igual para iOS.)`

`2. Abra o arquivo baixado (notificação de download ou \*\*Arquivos → Downloads\*\*).`

`3. Se o celular avisar sobre \*\*fontes desconhecidas\*\*, é esperado, porque o aplicativo não vem da loja:`

`   - Toque em \*\*Configurações\*\*.`

`   - Ative \*\*Permitir desta fonte\*\* para o programa que você usou para baixar (por exemplo, o`

`     navegador).`

`   - Volte e toque em \*\*Instalar\*\*.`

`   \<!-- VERIFICAR: nomes variam por marca. Capturas no Poco F5 (MIUI) e em um Samsung/Motorola --\>`

`4. Se aparecer um aviso de segurança do tipo \*\*Play Protect\*\*, toque em \*\*Instalar mesmo assim\*\*`

`   \*\*somente se\*\* você baixou pelo endereço oficial.`

`   \<!-- VERIFICAR: se o aviso aparece com a assinatura de release atual --\>`

`5. Toque em \*\*Abrir\*\*. O aplicativo se chama \*\*VitaGuard\*\*.`

`6. Depois de instalar, \*\*desligue\*\* a permissão de instalar de fontes desconhecidas para o navegador.`


`\#\#\# 7.5 Primeiro acesso no aplicativo`


`1. Abra o aplicativo \*\*VitaGuard\*\*.`

`2. Digite seu \*\*e-mail\*\* e sua \*\*senha\*\*.`

`3. \*\*Leia os Termos de uso\*\* (toque no link ao lado da caixa), \*\*marque a caixa\*\* e toque em \*\*Entrar\*\*.`

`4. \*\*Aceite todas as solicitações e permissões\*\* que o celular pedir, principalmente \*\*Notificações\*\* e`

`   \*\*Localização\*\*.`

`   \<!-- VERIFICAR: lista exata de permissoes pedidas no primeiro uso e se o Contato precisa de microfone --\>`


`\#\#\# 7.6 Ajustar as configurações (faça uma vez)`


`\*\*a) Permissões de alerta\*\*`


`1. Abra \*\*Configurações\*\* e toque em \*\*Gerenciar permissões de alerta\*\*.`

`2. Percorra a lista. Em todo item marcado em \*\*vermelho\*\* como \*\*"Negada ou pendente"\*\*, toque no`

`   botão do item. Ele pode se chamar \*\*Permitir\*\* ou \*\*Configurar\*\* (este abre uma tela do`

`   celular onde você deve ativar a permissão). Se a permissão continuar em vermelho, volte e repita.`

`3. Se quiser, toque em \*\*Revisar\*\* para conferir os demais itens.`

`4. Toque em \*\*\<\*\* para voltar ao menu de configurações.`


`\*\*b) Preferências\*\*`


`- Escolha se quer ver o \*\*atalho flutuante\*\*.`

`- Defina as outras preferências do seu jeito.`

`- Se quiser, edite seus \*\*Dados pessoais\*\*.`


`\*\*c) Endereço\*\*`


`- Toque em \*\*Importar dados\*\* para trazer os dados do seu \*\*cadastro na prefeitura\*\*, ou digite tudo`

`  à mão. Mudar o endereço aqui \*\*não altera\*\* o cadastro da prefeitura nem do SUS.`

`- Preencha \*\*CEP, rua, número, bairro, cidade e UF\*\*.`

`- Existe a opção \*\*"NÃO quero informar dados cadastrais de endereço agora"\*\*. \*\*Não é recomendada\*\*:`

`  sem endereço, o \*\*socorro pode demorar mais\*\* para chegar até você.`

`- Toque em \*\*Salvar endereço\*\*.`


`\<!-- ajuda: config-endereco --\>`

`O endereço ajuda a central a chegar até você. Sem ele, o socorro pode demorar mais. Mudar o endereço`

`no aplicativo \*\*não muda\*\* seu cadastro na prefeitura.`

`\<!-- /ajuda --\>`


`\#\#\# 7.7 Pronto para usar`


`\<!-- perfil:CONTATO\_CONFIANCA --\>`

`Como \*\*Contato\*\*, você não tem botão de pedido de ajuda. Abra a aba \*\*Apoio\*\*. Em \*\*Convites\*\*, toque em`

`\*\*Aceitar\*\* no convite da pessoa que escolheu você. Só depois do aceite você passa a receber avisos.`

`Sem convite, o aplicativo mostra que você é "apenas contato de apoio". Isso é normal.`


`\<!-- perfil:TITULAR\_SAUDE`

`Toque em \*\*Saúde\*\* para abrir a janela de pedido de ajuda. --\>`


`\<!-- perfil:TITULAR\_PANICO`

`VERIFICAR (item 47): rotulo e aba do perfil Panico. --\>`


`\#\#\# 7.8 Atualizar o aplicativo`


`\*\*Por que atualizar?\*\* As versões novas corrigem falhas e liberam recursos. Versões antigas podem`

`\*\*deixar de funcionar em partes\*\*, como a escuta do áudio de um pedido.`


`\<!-- ajuda: app-atualizar --\>`

`Atualize quando houver versão nova. Baixe pelo endereço oficial e instale \*\*por cima\*\* da versão`

`antiga, \*\*sem desinstalar\*\*. Seu cadastro continua na conta.`

`\<!-- /ajuda --\>`


`1. Descubra a versão que você usa: \<!-- VERIFICAR: onde aparece a versao no APK --\>.`

`2. Abra \*\*panico.franca.sp.gov.br\*\*, entre e vá para \*\*Download do App\*\*.`

`3. Se a versão da página for \*\*mais nova\*\*, toque em \*\*Baixar APK\*\* e abra o arquivo.`

`   \<!-- VERIFICAR: o app avisa sozinho de versao nova? Se nao, a conferencia e manual --\>`

`4. Toque em \*\*Atualizar\*\* ou \*\*Instalar\*\*. \*\*Não desinstale\*\* antes.`

`   \<!-- VERIFICAR: atualizar por cima exige a mesma assinatura; se mudou, o Android exige desinstalar antes --\>`

`5. Abra o aplicativo e confira se continua entrando na sua conta.`


`\#\#\# 7.9 Se algo der errado`


`| Situação | O que fazer |`

`|---|---|`

`| Não chegou o SMS nem o e-mail de aprovação | Olhe o spam (a mensagem vem com o nome \*\*Botão do Pânico\*\*) e tente entrar em \*\*panico.franca.sp.gov.br\*\*. Se continuar sem acesso, escreva ao canal de contato |`

`| Aparece "Conta pendente de aprovação" | Sua conta ainda está em análise. Para urgência, ligue \*\*190\*\* ou \*\*192\*\* |`

`| Não aparece o botão \*\*Baixar APK\*\* | Confira se você entrou com a conta aprovada |`

`| O celular não deixa instalar | Ative \*\*Permitir desta fonte\*\* (item 7.4, passo 3) |`

`| "Aplicativo não instalado" | Libere espaço e tente de novo. \<!-- VERIFICAR: orientar desinstalar a versao antiga? --\> |`

`| Esqueci minha senha | \<!-- VERIFICAR: fluxo "Esqueci a senha" (texto da tela) --\> |`

`| Item de permissão continua em vermelho | Abra as configurações do celular, procure o aplicativo e permita manualmente |`

`| Preciso de ajuda agora | \*\*Ligue 190\*\* (Polícia) ou \*\*192\*\* (SAMU). O aplicativo não substitui a ligação |`


`Se nada resolver, escreva para \{\{URL\_CANAL\_FEEDBACK\}\} com o \*\*modelo do celular\*\* e a \*\*versão do`

`Android\*\*. Não envie senha nem CPF.`
```

### 2.2. `\_comum/CHANGELOG.md`

```
Copiar

`| Versão | Data | Tipo | Resumo | Autor | Referência |`

`|---|---|---|---|---|---|`

`| 0.3.0 | 2026-10-16 | MENOR | Ordem real dos campos; perfis Contato e Cuidador no autocadastro; texto real do e-mail; botão Configurar; endereço recomendado com aviso de atraso; aviso de nomes diferentes; item 7.7 por perfil | Professor Ricardo / Monica / Cursor | S5.P15 |`

`| 0.2.0 | 2026-10-16 | MENOR | Passo a passo baseado no fluxo informado pelo PO; configuração inicial | Professor Ricardo / Monica | S5.P15 |`

`| 0.1.0 | 2026-10-16 | MENOR | Esqueleto inicial | Monica | S5.P15 |`
```

### 2.3. Ajustes no `contato-de-confianca/manual.md` (v0.5.0-homologacao)

O item 7 do manual passa a ser **cópia exata** do módulo 0.3.0 (entre `include:inicio` e `include:fim`, com `versao=0.3.0`). As demais mudanças:

**Frontmatter:**

```
Copiar

`versao\_manual: 0.5.0-homologacao`

`modulos\_comuns:`

`  - arquivo: \_comum/cadastro-instalacao.md`

`    versao: 0.3.0`
```

**Item 2, passo 1 (substituir):**

```
Copiar

`1. \*\*Crie sua conta como Contato e aceite o convite.\*\* Escolha o perfil \*\*Contato\*\* no cadastro`

`   (veja o \*\*item 7\*\*). Depois, na aba \*\*Apoio\*\*, toque em \*\*Aceitar\*\* no convite. Só depois de`

`   aceitar você passa a receber avisos.`
```

**Item 5, linha da tabela "Conta pendente" (acrescentar o motivo):**

```
Copiar

`| Aparece "Conta pendente de aprovação" ou "Conta indisponível" | Sua conta está em análise ou inativa. Fale com a pessoa que te convidou ou com o canal de contato. Por enquanto, use \*\*190\*\* ou \*\*192\*\* |`
```

**Rodapé:** versão `0.5.0-homologacao`, módulo comum `(v0.3.0)`.

### 2.4. `contato-de-confianca/CHANGELOG.md` (nova primeira linha)

```
Copiar

`| 0.5.0-homologacao | 2026-10-16 | MENOR | Módulo comum 0.3.0: cadastro como Contato, convite na aba Apoio, texto real do e-mail, endereço recomendado com aviso, aviso de nomes diferentes | Professor Ricardo / Monica / Cursor | S5.P15 |`
```

### 2.5. `\_fontes.md`

Substituir as linhas 31 a 47 pelas da resposta anterior, mudando o item 45 para "OK (D27: texto recomendado, código inalterado)". Cabeçalho: "em evolução para 0.5.x". Ajustar o resumo: itens com origem CÓDIGO sobem para 27.

## 3. Prompt para o Cursor (escrita autorizada)

```
Copiar

`Tarefa de ESCRITA autorizada (S5.P15), commits pequenos, mostrar diff antes de cada commit.`

`1. Gravar \_comum/cadastro-instalacao.md (0.3.0) e \_comum/CHANGELOG.md conforme o pacote do PO.`

`2. Em contato-de-confianca/manual.md: substituir o bloco include (item 7) pela copia exata do modulo`

`   0.3.0; ajustar frontmatter (0.5.0-homologacao, modulo 0.3.0), item 2 passo 1, item 5 (conta pendente)`

`   e rodape. Atualizar CHANGELOG.md do manual.`

`3. Atualizar \_fontes.md (linhas 31 a 47, item 45 conforme D27, cabecalho e resumo).`

`4. Registrar PEND-F (tela de conta pendente e mensagem pos-cadastro sem orientacao 190/192; amplia`

`   PEND-B) e subir PEND-E para prioridade alta (tres nomes: Botao do Panico, VitaGuard, Bot Pan).`

`5. Registrar D27 a D30 no anexo S5.`

`6. Responder item 47: rotulo e aba do perfil Panico; e conferir se existe fluxo "Esqueci minha senha".`

`Commit: docs(manuais): contato-de-confianca 0.5.0 - modulo comum 0.3.0 (S5.P15)`

`Nao preencher \{\{GIT\_COMMIT\}\}, \{\{DATA\_BUILD\}\}, \{\{SHA256\}\}. Nao inventar RN.`
```

## 4. Situação do pacote

| Item | Estado |
| :-: | :-: |
| Itens `VERIFICAR` restantes no item 7 | 7 (versão do APK, permissões, assinatura, senha, nome do arquivo, Play Protect, "Esqueci a senha") |
| Item 47 (aba do Pânico) | Aguardando o Cursor |
| Manual publicável? | Ainda não: continua em homologação, com os `VERIFICAR` abertos |

Com o retorno do Cursor (itens 47 e "Esqueci a senha"), eu emito a **v0.5.1** e começo o **Manual do Titular Pânico**. Posso seguir assim?

