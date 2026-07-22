# Proposta de interface — modos Pânico e Emergência no mobile (Vita Guard)

## Objetivo
Definir a proposta de navegação, páginas e layouts do app mobile antes da implementação real, para validação de escopo e alinhamento visual com a marca Vita Guard.

## Base considerada
- Mock atual em [apps/mobile/public/index.html](../../../apps/mobile/public/index.html)
- Logo base em [docs/10-imagens/VitaGuard.jpeg](../../10-imagens/VitaGuard.jpeg)
- Direção já registrada em [Mock de atendimento de emergência em saúde](PLANO_MOCK_ATENDIMENTO_EMERGENCIA_SAUDE.md)
- Estrutura atual com foco em emergência em saúde e entrada rápida pelo botão do pânico

## Identidade visual proposta

### Marca e leitura visual
- Nome do app: **Vita Guard**
- Logo de referência: [docs/10-imagens/VitaGuard.jpeg](../../10-imagens/VitaGuard.jpeg)
- Direção estética: saúde, proteção e resposta rápida, com aparência confiável e limpa
- Tom visual: mais clínico do que agressivo, mantendo o vermelho apenas para alertas e acionamentos críticos

### Paleta recomendada
- **Azul Profundo / marca principal**: #003D7A
  - cabeçalhos, navegação, títulos e estados institucionais
- **Verde Vital / confirmação**: #06A77D
  - status ativo, sucesso, conexão e acompanhamento estável
- **Vermelho Alerta / ação crítica**: #E63946
  - botão de pânico, avisos urgentes e confirmação de envio
- **Azul Claro / interação secundária**: #0077B6
  - links, destaques sutis e elementos informativos
- **Cinza Claro / base neutra**: #F1F1F1
  - fundos, cartões e áreas de formulário
- **Branco**: #FFFFFF
  - superfícies principais, contraste e leitura

### Princípios de design
- Priorizar fundo claro com contraste alto e poucos ruídos visuais
- Usar bordas arredondadas, sombras suaves e cartões bem espaçados
- Reservar o vermelho para ações críticas, evitando uso decorativo excessivo
- Aplicar a identidade do logo na splash screen, no cabeçalho e nos estados de carregamento
- Manter telas consistentes entre Pânico e Emergência para parecer um único app com modos diferentes
- Garantir legibilidade em uso sob pressão, com tipografia simples e hierarquia clara

## Comparativo dos 3 apps

| Aspecto | Vita Guard/mobile atual | mobile-test de referência | Proposta integrada |
|---|---|---|---|
| Objetivo principal | emergência em saúde com navegação simples | exploração de gatilhos rápidos e camuflagem de acesso | unir pânico + emergência em um único cadastro |
| Entrada do usuário | home, login, cadastro, status e histórico | fluxo mais experimental e orientado a ocultação | entrada com escolha de modo, prioridade e layout |
| Modo Pânico | presente como ação rápida | deve servir de inspiração para disfarce e rapidez | duas variações: camuflado e discreto |
| Modo Emergência | já é a linha central do mock | tende a ser secundário ou ausente | mantém o papel assistencial principal quando configurado |
| Cadastro | registra origem e acesso | pode inspirar menor atrito no acionamento | passa a registrar as duas funções e a prioridade | 
| Configuração | baixa personalização | pode sugerir interação mais oculta | tela comum para modo, layout e IP de teste |
| Visual | mais explícito e institucional | mais furtivo / disfarçado | combina discrição com clareza operacional |
| Risco de uso | menor complexidade, porém menos flexível | ótimo para camuflagem, mas pode limitar leitura funcional | equilibra segurança, clareza e alternância de modos |

### O que aproveitar de cada um
- Do app atual: estrutura de telas já organizada, badges de estado, login/cadastro e fluxo de status/histórico.
- Do mobile-test: ideia de acesso camuflado, acionamento rápido, navegação com menor atrito e leitura de uso cotidiano.
- Da proposta nova: combinação dos dois modos no mesmo cadastro, prioridade configurável e separação clara entre operação e configuração.

### Melhoramentos na interseção
- Unificar a jornada para evitar que Pânico e Emergência pareçam apps diferentes.
- Introduzir uma tela comum de configuração para não duplicar preferências.
- Permitir troca de prioridade sem refazer cadastro.
- Dar ao modo Pânico um layout camuflado funcional, mas com saída de emergência previsível.
- Dar ao modo Emergência um foco assistencial consistente, sem perder a ação rápida.
- Isolar IP/servidor de teste em área própria para não poluir o uso real.
- Preservar um histórico único para ambos os modos, com identificação do layout usado.

### Interseção ideal sugerida
Em vez de apenas somar os dois mocks, a proposta mais forte é usar uma arquitetura de três camadas de experiência:

1. **Camada de base comum**
  - reaproveita a estrutura já sólida do app atual: login, cadastro, status, histórico e badge de conectividade;
  - garante rastreabilidade, leitura de estado e integração com backend.

2. **Camada de identidade camuflada**
  - reaproveita do mock de referência a lógica de aparência cotidiana e acionamento pouco óbvio;
  - transforma o modo Pânico em um envelope funcional, não em um app isolado.

3. **Camada de operação clínica**
  - mantém o foco assistencial do app atual para o modo Emergência;
  - adiciona prioridade, alternância e contexto clínico sem sacrificar rapidez.

### O que cada mock oferece de melhor

| Melhor contribuição | Vita Guard/mobile atual | mobile-test de referência |
|---|---|---|
| Fluxo organizado | telas já divididas e compreensíveis | navegação deve ser ainda mais direta |
| Identidade operacional | status, histórico e feedback de API | disfarce visual e menor exposição |
| Emergência em saúde | base assistencial já estabelecida | não deve competir com o fluxo clínico |
| Pânico | ação rápida já existente | camuflagem, ocultação e baixo atrito |
| Configuração | base para cadastro e sessão | inspiração para acesso discreto |
| Robustez de uso | login, cadastro e acompanhamento | acesso rápido sob pressão |

### Melhor intersecção prática
- **Home única, comportamentos múltiplos:** uma única tela inicial que decide se o usuário entra em Pânico ou Emergência conforme prioridade e contexto.
- **Um cadastro, dois perfis operacionais:** o mesmo usuário ativa os dois modos sem duplicação de conta.
- **Um painel de configuração, vários ajustes:** prioridade, layout, IP e servidor ficam concentrados em um único local.
- **Um histórico único, com tags de modo:** o registro guarda se o evento veio do modo Pânico ou Emergência e qual layout foi usado.
- **Uma camada camuflada realista, mas não redundante:** o IMC funciona como fachada de acesso, enquanto o núcleo de pânico continua consistente.
- **Uma camada assistencial consistente:** o modo Emergência não vira mero submenu; ele permanece uma experiência completa de acompanhamento.

### Melhorias que faltavam na primeira síntese
- Separar com clareza o que é **fachada de acesso** e o que é **fluxo assistencial real**.
- Usar o mock atual como base de **estrutura, rastreabilidade e conexão com backend**.
- Usar o mock de referência como base de **discrição, camuflagem e acionamento sob risco**.
- Evitar uma terceira interface paralela: a proposta deve parecer um só app com modos diferentes, não três produtos colados.
- Priorizar transições simples entre telas para não perder o benefício da camuflagem.

## Diretriz de produto
O cadastro deve permitir habilitar as duas funções de forma concomitante:
- Pânico por agressão
- Atendimento de emergência em saúde para pacientes de alto risco

O app deve operar em modo modal, com suporte a:
- Modo Pânico
- Modo Emergência
- Prioridade entre modos configurável, com Pânico como default inicial

## Regras de negócio propostas
1. O usuário pode ativar os dois modos no mesmo cadastro.
2. O app deve saber qual modo é prioritário.
3. O modo prioritário define a tela principal e a ação destacada.
4. O layout do modo Pânico pode ser:
   - camuflado
   - discreto
5. O modo Emergência mantém foco assistencial e acompanhamento do caso.
6. Em ambiente de teste, deve existir configuração de IP/URL do servidor.
7. Na primeira execução, o app deve levar o usuário ao fluxo de signup antes de liberar o uso operacional.
8. O signup deve diferenciar:
  - cadastro livre, com preenchimento completo dos dados cadastrais;
  - cadastro por convite ou apoio da equipe, com dados pré-cadastrados e validação por token ou credenciais fornecidas pela equipe.
9. Após o primeiro cadastro validado, o app deve registrar o vínculo do aparelho por fingerprint para permitir login automático nas próximas execuções.
10. Depois de autenticado automaticamente, o app deve abrir diretamente o modo operacional definido como padrão: camuflado, discreto ou emergência médica.
11. A localização deve ser obtida automaticamente via GPS sempre que possível e, quando houver falha, o app deve oferecer preenchimento manual como contingência.

## Estrutura de páginas proposta

### 1. Tela de entrada / escolha inicial
**Objetivo:** mostrar o perfil do app e permitir avançar para login, cadastro ou uso rápido.

**Elementos principais:**
- identidade Vita Guard
- indicador do modo ativo
- acesso rápido a login
- acesso rápido a cadastro
- atalho para configuração de teste

### 2. Tela de cadastro com modos concomitantes
**Objetivo:** registrar o perfil com as duas opções de função.

**Campos e controles:**
- nome
- documento / identificador
- contato principal
- origem de entrada:
  - cadastro livre
  - convite / apoio da equipe
- validação de acesso:
  - token fornecido pela equipe
  - usuário e senha pré-cadastrados
- seleção de funções:
  - [ ] Pânico
  <!-- glpi: plan_start="2026-04-13 09:55:32" plan_end="2026-04-13 10:26:17" real_start="2026-04-13 09:55:32" real_end="2026-04-13 10:26:17" temporal_source="estimated" -->
  - [ ] Emergência
  <!-- glpi: plan_start="2026-04-13 10:26:17" plan_end="2026-04-13 10:57:02" real_start="2026-04-13 10:26:17" real_end="2026-04-13 10:57:02" temporal_source="estimated" -->
  - [ ] Ambos
  <!-- glpi: plan_start="2026-04-13 10:57:02" plan_end="2026-04-13 11:27:47" real_start="2026-04-13 10:57:02" real_end="2026-04-13 11:27:47" temporal_source="estimated" -->
- prioridade padrão:
  - Pânico
  - Emergência
- layout padrão do modo Pânico:
  - camuflado
  - discreto
- IP/servidor de teste
- vínculo do aparelho por fingerprint
- localização automática por GPS com alternativa manual

**Saída esperada:** cadastro já nasce com a regra de comportamento modal definida.

**Observação de fluxo:**
- no primeiro acesso, o signup deve ser obrigatório antes do login automático;
- no segundo acesso em diante, o app deve reconhecer o aparelho e evitar novo login manual quando o vínculo já estiver validado.

### 3. Tela de configuração comum
**Objetivo:** centralizar as preferências dos dois modos.

**Blocos da tela:**
- Modo ativo
- Prioridade entre modos
- Layout do modo Pânico
- Ajustes de teste
- Servidor/API/IP
- Salvar configurações

**Uso:**
- trocar entre Pânico e Emergência
- alternar layout sem refazer cadastro
- ajustar ambiente de teste

### 4. Tela do modo Pânico — layout camuflado
**Objetivo:** esconder a intenção do app dentro de uma interação inocente.

**Ideia visual:**
- aplicação simulada de calculadora de IMC
- aparência de utilitário de saúde genérico
- botão de acionamento oculto ou embutido de forma discreta
- campos de peso/altura e resultado visual convincente

**Função real por trás da tela:**
- acionar o pânico sem exposição explícita
- manter aparência compatível com uso cotidiano

**Estrutura visual detalhada sugerida:**
- cabeçalho com marca Vita Guard e indicação sutil de saúde
- card principal com título neutro, como "Seu IMC" ou "Avaliação corporal"
- dois campos principais:
  - peso
  - altura
- ação primária discreta para calcular o resultado
- bloco de resultado com valor de IMC, faixa classificatória e mensagem de apoio
- atalho embutido de emergência, sem rótulo agressivo
- link secundário de ajuda/contato, posicionado abaixo do resultado

**Comportamento esperado da tela:**
- parecer um utilitário real de saúde, sem evidência visual de alerta
- permitir acionamento com poucos toques
- manter o resultado do IMC funcional como parte da fachada
- apresentar feedback visual sutil após o cálculo, sem transições bruscas

**Leitura de cor sugerida:**
- azul profundo para estrutura e confiança
- branco e cinza claro para a maior parte do layout
- vermelho apenas no gatilho oculto ou em microdetalhes de ação crítica
- verde para resultado positivo ou estado pronto

**Microcomponentes úteis:**
- chips de status: "Pronto", "Calculado", "Proteção ativa"
- aviso leve: "Avaliação automática disponível"
- botão embutido em formato de card ou ícone pequeno
- seção de apoio com contatos e localização em formato secundário

### Visualização preliminar da tela camuflada

```text
┌─────────────────────────────┐
│ Vita Guard        [Pronto]  │
│ Avaliação corporal          │
├─────────────────────────────┤
│ Seu IMC                     │
│                             │
│ Peso   [ 72 kg          ]   │
│ Altura [ 1,68 m         ]   │
│                             │
│ [ Calcular resultado ]      │
│                             │
│ IMC: 25,5                   │
│ Faixa: Leve atenção         │
│                             │
│ Ajuda rápida  • Localização │
└─────────────────────────────┘
```
<div style="page-break-after: always;"></div>

### Visualização preliminar da tela discreta

```text
┌─────────────────────────────┐
│ Vita Guard        [Pronto]  │
│ Pânico discreto             │
├─────────────────────────────┤
│ Ação rápida e segura        │
│                             │
│ [ ATIVAR AJUDA AGORA ]      │
│ [ Localização e contatos ]  │
│                             │
│ Proteção pronta             │
│ Resposta imediata           │
└─────────────────────────────┘
```

### Visualização preliminar da tela assistencial

```text
┌─────────────────────────────┐
│ Vita Guard      [Ativo]     │
│ Emergência assistencial     │
├─────────────────────────────┤
│ Paciente: Maria S.          │
│ Risco: Alto                 │
│ Status: Em acompanhamento   │
│                             │
│ [ Abrir caso assistencial ] │
│ [ Ver histórico clínico ]   │
│                             │
│ Contatos prioritários       │
└─────────────────────────────┘
```

### 5. Tela do modo Pânico — layout discreto
**Objetivo:** apresentar a função do pânico de forma clara, porém discreta.

**Ideia visual:**
- botão de pânico pequeno e elegante
- texto curto de apoio
- acesso rápido a contatos e localização
- visual simples, de baixo ruído, com ação principal evidente

**Função real por trás da tela:**
- máxima facilidade de uso
- acionamento rápido em situação crítica

### Variações refinadas para a interface mobile
- **Pânico camuflado:** usa linguagem de utilitário de saúde, com IMC funcional e acionamento oculto.
- **Pânico discreto:** expõe o botão principal com elegância, baixo ruído e resposta imediata.
- **Emergência assistencial:** usa leitura clínica, status de atendimento e continuidade visual mais serena.
- As três variações devem compartilhar a mesma base visual, mudando apenas cor de ênfase, intensidade de alerta e texto principal.
- A alternância entre variações deve ser rápida e previsível, sem parecer troca entre apps diferentes.

### 6. Tela do modo Emergência
**Objetivo:** manter o foco assistencial e o acompanhamento do paciente.

**Blocos da tela:**
- identificação do paciente
- condição de risco / contexto clínico
- status do atendimento
- contatos prioritários
- histórico resumido
- botão de ajuda / acionamento assistencial

**Direção visual:**
- semelhante ao mock atual
- mais assistencial do que “alerta seco”
- integração com acompanhamento do evento

### 7. Tela de status e acompanhamento
**Objetivo:** mostrar o que já aconteceu após o acionamento.

**Conteúdo:**
- evento atual
- horário de abertura
- notificação enviada
- resposta da equipe
- linha do tempo curta

### 8. Tela de histórico
**Objetivo:** preservar rastreabilidade dos acionamentos.

**Conteúdo:**
- data
- hora
- modo usado
- tipo de layout
- status final
- observação resumida

## Fluxo de navegação proposto
1. Acesso ao app
2. Login ou cadastro
3. Seleção de modos
4. Definição de prioridade
5. Escolha do layout do modo Pânico
6. Configuração de IP de teste, se necessário
7. Entrada no modo principal
8. Acionamento e acompanhamento
9. Consulta de histórico

## Apresentação visual dos layouts

| Página | Layout | Objetivo |
|---|---|---|
| Entrada | institucional / simples | orientar o usuário |
| Cadastro | formulário com seleção dupla | habilitar Pânico + Emergência |
| Configuração | painel compacto | alternar modos e prioridades |
| Pânico camuflado | calculadora de IMC | esconder a finalidade real |
| Pânico discreto | ação direta e sutil | facilitar acionamento rápido |
| Emergência | assistencial / clínico | acompanhar o caso |
| Status | linha do tempo | mostrar andamento |
| Histórico | lista resumida | rastrear eventos |

## Pontos de decisão para a discussão
1. O modo Pânico deve continuar sendo o default inicial? **Não. Deve seguir a prioridade definida no perfil do usuário.**
2. A prioridade entre modos deve ser uma escolha fixa ou alterável por perfil? **Alterável por perfil.**
3. O layout camuflado deve usar IMC apenas como fachada, ou também como recurso funcional real? **Recurso funcional real.**
4. O modo Emergência deve ser o segundo nível da mesma conta ou uma aba paralela? **Pode ser aba separada quando o perfil selecionar ambos os modos.**
5. A configuração de IP de teste ficará visível apenas em ambiente não produtivo? **Sim, apenas em ambiente de teste.**
6. O cadastro deve permitir selecionar “ambos” de forma obrigatória ou opcional? **Opcional: 1, 2 ou 1e2.**

## Mapa de telas comparativo

| Etapa | Vita Guard/mobile atual | mobile-test de referência | Proposta integrada final |
|---|---|---|---|
| 1. Entrada | home institucional com login/cadastro | entrada mais camuflada e discreta | entrada única com perfil e prioridade carregados do cadastro |
| 2. Cadastro | cadastro com origem e sessão | fluxo de acesso menos exposto | cadastro com seleção opcional de modo 1, modo 2 ou ambos |
| 3. Configuração | estado e rastreio do app | lógica de ação oculta e simples | tela comum de configuração com prioridade por perfil, layout e IP de teste |
| 4. Modo Pânico | botão rápido e direto | camuflagem forte e baixo atrito | calculadora de IMC funcional real, com acionamento pânico embutido |
| 5. Modo Emergência | fluxo assistencial, status e histórico | não é o foco principal | aba separada quando o perfil habilitar ambos, mantendo foco clínico |
| 6. Status | acompanhamento do evento | transição curta entre estados | status unificado para ambos os modos, com trilha de evento |
| 7. Histórico | lista resumida de eventos | leve e direto | histórico único com identificação do modo e do layout usado |

## Sequência de navegação ideal

### Cenário A — perfil com apenas um modo
1. Acesso ao app
2. Leitura do perfil salvo
3. Abertura direta do modo prioritário definido no perfil
4. Acionamento principal
5. Status do evento
6. Histórico

### Cenário B — perfil com Pânico e Emergência habilitados
1. Acesso ao app
2. Leitura do perfil salvo
3. Seleção automática da prioridade definida no perfil
4. Entrada no modo prioritário
5. Se o modo prioritário for Pânico, abrir o layout definido:
  - camuflado, com IMC funcional real; ou
  - discreto, com botão de acesso rápido
6. Se o usuário navegar para Emergência, abrir a aba separada do modo assistencial
7. Acionamento, acompanhamento e status
8. Consulta de histórico unificado

### Cenário C — ajuste de configuração
1. Acesso à tela de configurações
2. Alteração da prioridade por perfil
3. Escolha do layout do modo Pânico
4. Configuração do IP/URL apenas em teste
5. Salvar perfil
6. Retorno à entrada principal com novo comportamento aplicado

## Sequência visual recomendada por tela

1. **Tela inicial**
  - identifica o perfil ativo
  - indica o modo prioritário
  - oferece entrada direta
  - aplica a marca Vita Guard com aparência limpa e confiável

2. **Tela de cadastro**
  - permite escolher 1, 2 ou 1e2
  - define a prioridade por perfil
  - escolhe o layout do modo Pânico
  - mantém campos claros, com destaque visual moderado e seguro

3. **Tela de configuração comum**
  - altera prioridade
  - alterna layout
  - libera IP/URL só em teste
  - usa cartões compactos e hierarquia visual consistente com o logo

4. **Tela do modo Pânico camuflado**
  - aparência de calculadora IMC
  - função real de acionamento escondida, porém legítima
  - sem poluição visual, com microinterações discretas

5. **Tela do modo Pânico discreto**
  - botão evidente, mas discreto
  - foco em rapidez e segurança
  - botão em vermelho controlado, sem competir com a estrutura geral do app

6. **Tela do modo Emergência**
  - quando houver ambos os modos, aparece como aba separada
  - preserva o fluxo assistencial e o contexto clínico
  - reforça confiança visual com azul profundo, branco e verde de status

7. **Tela de status**
  - mostra evento, notificações e andamento
  - usa cores de estado com clareza: verde para sucesso, laranja para envio, vermelho para alerta

8. **Tela de histórico**
  - consolida tudo em uma linha do tempo única
  - prioriza leitura rápida, sem exagero visual

## Visualização em sequência dos mocks

### Ordem de leitura recomendada
1. **Camuflado** — primeiro contato visual, com aparência de IMC e foco em disfarce funcional.
2. **Discreto** — fluxo direto, com acionamento claro e baixa carga cognitiva.
3. **Emergência** — leitura assistencial, com status, contexto e continuidade clínica.

### Comparativo lado a lado

| Elemento | Pânico camuflado | Pânico discreto | Emergência assistencial |
|---|---|---|---|
| Título | Seu IMC / Avaliação corporal | Ação rápida e segura | Emergência assistencial |
| Cor dominante | azul profundo + branco | vermelho controlado + branco | verde vital + azul profundo |
| CTA principal | Calcular IMC | Ativar ajuda agora | Abrir caso assistencial |
| Linguagem | utilitário neutro | objetiva e curta | clínica e acolhedora |
| Leitura imediata | média | alta | alta |
| Disfarce | forte | leve | inexistente |
| Objetivo | esconder a intenção real | acionar rápido | acompanhar o caso |

### Visualização compacta dos três mocks

```text
CAMUFLADO              DISCRETO               EMERGÊNCIA
┌───────────────┐      ┌───────────────┐      ┌───────────────┐
│ Vita Guard    │      │ Vita Guard    │      │ Vita Guard    │
│ Seu IMC       │      │ Pânico        │      │ Emergência    │
│ Peso / Altura │      │ Ativar ajuda  │      │ Paciente      │
│ IMC 25,5      │      │ Localização   │      │ Status        │
│ Calcular IMC  │      │ Proteção      │      │ Caso clínico  │
└───────────────┘      └───────────────┘      └───────────────┘
```

### Critério de aprovação visual
- A versão camuflada deve parecer a mais neutra e cotidiana.
- A versão discreta deve parecer a mais rápida de acionar.
- A versão assistencial deve parecer a mais clínica e confiável.
- As três devem compartilhar tipografia, espaçamento, raio de borda e marca Vita Guard.

## Próximo passo sugerido
Aprovar esta estrutura de páginas e layouts antes de iniciar a implementação visual e funcional no mobile.
