# Descrição Funcional do Sistema VitaGuard
**Data:** 20 de maio de 2026  
**Versão:** 1.0  
**Classificação:** Documento técnico-funcional — uso interno, apresentações e capacitação  
**Público-alvo:** Gestores, operadores, equipes de apoio e parceiros não técnicos

---

## Apresentação

O **VitaGuard** é uma plataforma digital de segurança e emergência em saúde. Funciona como um sistema de proteção conectado: quando uma pessoa em risco pressiona um botão no celular, o sistema imediatamente avisa os seus contatos de emergência por mensagem SMS e notificação, registra a localização da pessoa, grava um áudio como evidência e abre um chamado que é monitorado em tempo real por uma equipe de apoio.

O sistema foi construído em três partes que funcionam juntas e se comunicam constantemente:

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        PLATAFORMA VITAGUARD                              │
│                                                                          │
│   📱 APP MOBILE          🖥️ PAINEL WEB           🔧 SERVIDOR (BACKEND)   │
│   (no celular do         (tela do operador        (cérebro do            │
│    usuário final)         ou gestor)               sistema)              │
│                                                                          │
│   O usuário aciona   ←→  O operador monitora  ←→  Processa, armazena    │
│   o alerta               e gerencia               e distribui tudo      │
└──────────────────────────────────────────────────────────────────────────┘
```

Este documento descreve **o que cada parte faz**, **como elas se comunicam** e **o que acontece do início ao fim** quando um alerta é disparado.

---

## Parte 1 — O Aplicativo Mobile (celular do usuário)

### O que é

O app mobile é instalado no celular do usuário que precisa de proteção — seja uma pessoa em risco de violência, seja um paciente com problemas de saúde. Tem aparência simples e funcional, pensada para ser usada rapidamente mesmo em situações de estresse.

### Telas e recursos disponíveis

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         TELAS DO APP MOBILE                                │
│                                                                             │
│  [ Botão Pânico ]  [ Contatos ]  [ Histórico ]  [ Recebidos ]  [ Perfil ]  │
│                                                                             │
│  Tela principal    Lista dos     Meus alertas   Alertas que    Minhas      │
│  com o botão       meus contatos  já enviados    recebi de      configurações│
│  de emergência     de emergência               outros          e modos     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Tela 1 — Botão de Emergência (tela principal)

É a tela mais importante. Quando o usuário a abre, vê um grande botão vermelho. Ao pressionar, o sistema inicia uma sequência automática de proteção.

**O que acontece passo a passo:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    SEQUÊNCIA DO BOTÃO DE EMERGÊNCIA                      │
│                                                                          │
│  1. USUÁRIO PRESSIONA O BOTÃO                                            │
│           │                                                              │
│           ▼                                                              │
│  2. CONTAGEM REGRESSIVA (3 segundos)                                     │
│     "Enviando em 3... 2... 1..."                                         │
│     O usuário pode cancelar neste momento                                │
│           │ (se não cancelar)                                            │
│           ▼                                                              │
│  3. GRAVAÇÃO DE ÁUDIO (até 30 segundos)                                  │
│     O microfone do celular grava automaticamente                         │
│     o ambiente como evidência                                            │
│           │                                                              │
│           ▼                                                              │
│  4. CAPTURA DE LOCALIZAÇÃO GPS                                           │
│     O sistema registra as coordenadas exatas do usuário                  │
│     e tenta identificar o endereço (rua, bairro, cidade)                 │
│           │                                                              │
│           ▼                                                              │
│  5. ENVIO DO ALERTA PARA O SERVIDOR                                      │
│     Dados enviados: localização, áudio, tipo de evento,                  │
│     data/hora, dispositivo utilizado                                     │
│           │                                                              │
│           ▼                                                              │
│  6. TELA DE ACOMPANHAMENTO                                               │
│     O app mostra quais contatos foram notificados                        │
│     e se eles já visualizaram o alerta                                   │
│     (atualizado a cada 5 segundos)                                       │
└──────────────────────────────────────────────────────────────────────────┘
```

**Dois modos de alerta:**

| Modo | Quando usar | Cor/aparência |
|------|-------------|---------------|
| **Modo Pânico** | Situação de risco pessoal, violência, ameaça | Botão vermelho, alerta direto |
| **Modo Emergência em Saúde** | Crise de saúde, mal súbito, paciente de risco | Identificado com perfil de risco (Baixo/Médio/Alto) |

**Modo Disfarce (camuflagem):**
O app pode ser configurado para ter aparência diferente — como um aplicativo comum — para que usuários em risco de violência não se exponham ao usar o celular na presença de seu agressor.

---

### Tela 2 — Contatos de Emergência

Lista as pessoas que serão avisadas quando um alerta for disparado.

**Como adicionar um contato:**

```
┌──────────────────────────────────────────────────────────┐
│  COMO CADASTRAR UM CONTATO DE EMERGÊNCIA                 │
│                                                          │
│  1. O usuário digita o CPF do contato                    │
│           │                                              │
│           ▼                                              │
│  2. O sistema consulta se o CPF está cadastrado          │
│     ┌──────────────────┬───────────────────────┐         │
│     │  CPF encontrado  │    CPF não encontrado  │         │
│     │  (já tem conta)  │    (ainda não tem)     │         │
│     └────────┬─────────┴────────────┬──────────┘         │
│              ▼                      ▼                    │
│     Vincula direto ao     Cria convite automático:        │
│     usuário existente     contato recebe e-mail           │
│                           para criar sua conta            │
│              │                      │                    │
│              └──────────┬───────────┘                    │
│                         ▼                                │
│              Contato aparece na lista                     │
└──────────────────────────────────────────────────────────┘
```

Na tela de contatos, o usuário também consegue ver — ainda que brevemente — se os contatos já leram o último alerta enviado.

---

### Tela 3 — Histórico de Alertas

Lista todos os alertas já disparados pelo próprio usuário, com:
- Data e hora do evento
- Endereço ou coordenadas do local
- Status: **Aberto** (não resolvido) ou **Encerrado** (resolvido pelo operador)
- Tipo: Pânico ou Emergência em Saúde
- Indicação se havia áudio gravado

---

### Tela 4 — Alertas Recebidos

Para usuários cadastrados como **contatos de emergência** de outra pessoa. Quando alguém os adiciona como contato e dispara um alerta, este aparece nesta tela.

---

### Tela 5 — Perfil e Configurações

O usuário gerencia seus dados pessoais e as configurações do app:

| Configuração | O que faz |
|---|---|
| **Nome e endereço** | Dados cadastrais do usuário |
| **CEP com preenchimento automático** | Ao digitar o CEP, endereço preenche sozinho |
| **Modo Disfarce** | Liga/desliga aparência camuflada do app |
| **Modo Emergência em Saúde** | Ativa o segundo tipo de alerta (saúde) |
| **Perfil de Risco de Saúde** | Define se o risco é Baixo, Médio ou Alto |

---

### Login e Cadastro

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ENTRADA NO SISTEMA (LOGIN)                          │
│                                                                             │
│   NOVO USUÁRIO                         USUÁRIO EXISTENTE                   │
│        │                                       │                           │
│        ▼                                       ▼                           │
│   Tela de Cadastro                       Tela de Login                     │
│   → Nome, e-mail, CPF                    → E-mail + Senha                  │
│   → Endereço                                   │                           │
│   → Senha                                      ▼                           │
│        │                               Servidor verifica                   │
│        ▼                               credenciais                         │
│  Aguarda Aprovação               ┌─────────┴──────────┐                    │
│  do Administrador                │                    │                    │
│  (status: PENDENTE)        Aprovado (ATIVO)   Senhar troca obrigatória     │
│        │                         │                    │                    │
│        ▼                         ▼                    ▼                    │
│  Notificação quando         Acesso ao App        Tela de troca              │
│  for aprovado               liberado             de senha                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

O app armazena o token de sessão com segurança no dispositivo. Se o usuário fechar e reabrir o app, ele volta automaticamente logado sem precisar digitar senha novamente (autenticação por dispositivo seguro).

---

## Parte 2 — O Servidor (Backend)

### O que é

O servidor é o **cérebro invisível** de todo o sistema. Ele fica hospedado em um computador dedicado (servidor municipal ou na nuvem) e é responsável por:

- Receber e processar todos os alertas
- Armazenar os dados com segurança no banco de dados
- Enviar as notificações e SMS
- Fiscalizar se os alertas estão sendo respondidos dentro do prazo
- Disponibilizar a informação para o painel web
- Registrar cada ação que acontece no sistema para auditoria

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SERVIDOR VITAGUARD                               │
│                                                                             │
│  ┌──────────┐  ┌───────────┐  ┌────────────┐  ┌───────────────────────┐   │
│  │  Módulo  │  │  Módulo   │  │   Módulo   │  │       Módulo          │   │
│  │  de Auth │  │ Usuários  │  │  Alertas   │  │    Notificações       │   │
│  │          │  │           │  │            │  │    (Push + SMS)       │   │
│  └──────────┘  └───────────┘  └────────────┘  └───────────────────────┘   │
│                                                                             │
│  ┌──────────┐  ┌───────────┐  ┌────────────┐  ┌───────────────────────┐   │
│  │  Módulo  │  │  Módulo   │  │   Módulo   │  │       Módulo          │   │
│  │ Contatos │  │Dispositivos│  │  Auditoria │  │  Escalonamento SLA   │   │
│  │          │  │           │  │            │  │  (vigilância de prazo)│   │
│  └──────────┘  └───────────┘  └────────────┘  └───────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     BANCO DE DADOS (PostgreSQL)                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Módulo de Autenticação (quem pode entrar)

Controla **quem tem acesso** ao sistema e **com qual nível de permissão**.

**Tipos de usuário:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         TIPOS DE USUÁRIO NO SISTEMA                        │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  👑 ADMINISTRADOR MASTER                                             │   │
│  │  Acesso total: vê tudo, configura o sistema, gerencia todos os      │   │
│  │  outros administradores. Geralmente a TI ou o gestor do projeto.   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────┐  ┌──────────────────────────────────┐   │
│  │  🛡️ ADMIN PÂNICO             │  │  🏥 ADMIN SAÚDE                  │   │
│  │  Gerencia e monitora         │  │  Gerencia e monitora             │   │
│  │  os alertas de violência     │  │  os alertas de emergência        │   │
│  │  e risco pessoal             │  │  em saúde                        │   │
│  └──────────────────────────────┘  └──────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  👤 USUÁRIO FINAL                                                    │   │
│  │  A pessoa protegida pelo sistema. Usa o app e pode disparar alertas │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  📞 CONTATO DE APOIO (supportOnly)                                   │   │
│  │  Um familiar ou conhecido cadastrado apenas para receber alertas.   │   │
│  │  NÃO pode disparar alertas próprios.                                │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Recursos de segurança de acesso:**
- Senhas criptografadas com técnica avançada (bcrypt — impossível de reverter)
- Sistema de "token de sessão" com prazo de validade (7 dias por padrão)
- Token de ingresso por dispositivo: cada celular tem um identificador único (validade padrão de 270 dias)
- Limite de 60 requisições por minuto por IP (proteção contra ataques automatizados)
- Troca de senha obrigatória no primeiro acesso de usuários convidados

---

### Módulo de Alertas (o coração do sistema)

Gerencia todo o ciclo de vida de um alerta, do disparo ao encerramento.

**Tipos de alerta:**

| Tipo | Símbolo | Quando é criado |
|---|---|---|
| **PANIC** | 🆘 | Risco pessoal, violência, situação de ameaça |
| **HEALTH** | 🏥 | Mal súbito, crise de saúde, paciente de risco |

**Status de um alerta:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│                       CICLO DE VIDA DE UM ALERTA                         │
│                                                                          │
│    OPEN (Aberto)  →  ACKNOWLEDGED (Em atendimento)  →  RESOLVED (Encerrado)  │
│                                                                          │
│  Alerta criado       Operador do painel viu          Situação resolvida  │
│  pelo usuário        e está atendendo                                    │
└──────────────────────────────────────────────────────────────────────────┘
```

**O que é registrado em cada alerta:**
- Data e hora exata
- Coordenadas GPS (latitude e longitude) com precisão em metros
- Endereço (rua, bairro, cidade, estado) — calculado a partir do GPS
- Arquivo de áudio gravado no momento (até 30 segundos)
- Tipo (PANIC ou HEALTH)
- Modo de disparo (padrão, camuflagem, saúde)
- Perfil de risco de saúde (se aplicável)
- Qual dispositivo gerou o alerta

---

### Módulo de Notificações (como o alerta chega aos contatos)

Quando um alerta é disparado, dois canais de comunicação são acionados **simultaneamente**:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                  CANAIS DE NOTIFICAÇÃO (disparados juntos)                 │
│                                                                             │
│  ALERTA CRIADO                                                              │
│       │                                                                     │
│       ├─────────────────────────────────────────────────────────────┐       │
│       │                                                             │       │
│       ▼                                                             ▼       │
│  📱 NOTIFICAÇÃO PUSH                                         📨 SMS           │
│  (para contatos que têm                                     (para o telefone │
│   o app instalado)                                          celular de todos │
│                                                             os contatos)     │
│  Via serviço Expo/Firebase                                  Via Twilio       │
│  Gratuito                                                   Pago por envio  │
│                                                                             │
│  O sistema registra o resultado de cada envio (sucesso ou falha)            │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Registro de entrega:** O sistema guarda um log detalhado de cada notificação enviada — se foi entregue, se houve erro, qual foi o erro, quando o contato visualizou.

---

### Módulo de Escalonamento SLA (vigilância de prazo de resposta)

SLA significa "Acordo de Nível de Serviço" — um prazo máximo para resposta. Este módulo age como um **vigilante automático** que verifica, a cada minuto, se algum alerta aberto está sem resposta.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FUNCIONAMENTO DO VIGILANTE AUTOMÁTICO                   │
│                                                                             │
│  A cada 60 segundos, o sistema verifica:                                   │
│                                                                             │
│  "Existe algum alerta ABERTO que passou do prazo                           │
│   sem que nenhum contato tenha visualizado?"                                │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Prazo para alertas PÂNICO: 90 segundos                             │  │
│  │  Prazo para alertas SAÚDE:  180 segundos (3 minutos)                │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│             SE SIM → Envia SMS adicional de escalada                       │
│                        para os contatos de emergência                       │
│                                                                             │
│             SE NÃO → Aguarda próximo ciclo                                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Módulo de Auditoria (registro de todas as ações)

Toda ação relevante no sistema é registrada com:
- Quem fez
- O que fez (ex.: "evento de pânico criado", "usuário aprovado", "notificação enviada")
- Quando fez
- Em qual objeto (qual usuário, qual alerta, qual contato)

Este registro é **imutável** e serve para:
- Prestação de contas do sistema ao gestor
- Investigação em caso de falha ou contestação
- Geração de relatórios operacionais

---

### Módulo de Dispositivos (controle de aparelhos)

Cada celular que usa o app é registrado como um "dispositivo". O sistema conhece:

| Informação | Para que serve |
|---|---|
| Identificador único do aparelho | Distinguir um celular do outro |
| Sistema operacional (Android/iOS) | Ajustar notificações conforme o aparelho |
| Versão do app | Detectar versões desatualizadas |
| Permissões ativadas | Saber se microfone e GPS estão liberados |
| Modo camuflagem | Se o app está em modo disfarce |
| Modo saúde | Se o modo emergência em saúde está ativo |
| Perfil de risco de saúde | Baixo, Médio ou Alto |
| Último acesso | Quando o celular se comunicou pela última vez com o servidor |

---

### Módulo de Configurações do Sistema (administrativo)

O administrador pode ajustar parâmetros operacionais sem precisar de um programador:

| Configuração | Valor padrão | O que controla |
|---|---|---|
| Validade do token de sessão | 7 dias | Quando o usuário precisa fazer login novamente |
| Validade do token de dispositivo | 270 dias | Quando o celular precisa ser reautorizado |
| Prazo SLA — Pânico | 90 segundos | Tempo máximo para resposta antes da escalada |
| Prazo SLA — Saúde | 180 segundos | Tempo máximo para resposta antes da escalada |
| Tamanho mínimo de senha | 8 caracteres | Segurança das senhas |
| Expiração de senha | 9 meses | Quando a senha deve ser trocada periodicamente |

---

### O Banco de Dados (onde tudo é armazenado)

O banco de dados é o **repositório permanente** de todas as informações do sistema. Estruturado com segurança e relacionamentos claros:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ESTRUTURA DO BANCO DE DADOS                             │
│                                                                             │
│  USUÁRIO ──────────────┬─── tem vários ──→ CONTATOS DE EMERGÊNCIA          │
│     │                  │                                                    │
│     ├── tem vários ──→ DISPOSITIVOS ──→ TOKENS DE PUSH                     │
│     │                                                                       │
│     ├── gera vários ──→ ALERTAS (PanicEvent)                               │
│     │                        │                                             │
│     │                        ├── gera ──→ LOGS DE NOTIFICAÇÃO              │
│     │                        ├── gera ──→ RECIBOS DE LEITURA               │
│     │                        └── gera ──→ LOGS DE ESCALONAMENTO            │
│     │                                                                       │
│     └── gera vários ──→ LOGS DE AUDITORIA                                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Parte 3 — O Painel Web (tela do operador/gestor)

### O que é

O painel web é acessado por navegador de internet (Chrome, Firefox, Edge) no computador do operador ou gestor. Não requer instalação. Funciona em tempo real: os alertas aparecem na tela assim que chegam, com alarme sonoro e visual.

### Áreas do painel

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PAINEL WEB VITAGUARD ("Safe Vida")                 │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Menu lateral                                                       │   │
│  │  ┌────────────────────────────────────────────────────────────┐     │   │
│  │  │ 🏠 Início        │ ⚙️ Configurações  │ 📊 Relatórios       │     │   │
│  │  │ 👥 Usuários      │ 👤 Pendentes      │ 🛡️ Acessos         │     │   │
│  │  │ 📇 Contatos      │ 🚨 Eventos ao Vivo│ 🗺️ Mapa ao Vivo    │     │   │
│  │  └────────────────────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Área: Eventos ao Vivo

A mais importante para operadores de plantão. Recebe alertas **em tempo real** (usando tecnologia SSE — Server-Sent Events, como uma "TV ao vivo" do sistema).

**Como funciona o tempo real:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│              COMO OS ALERTAS CHEGAM AO PAINEL EM TEMPO REAL              │
│                                                                          │
│   CELULAR DO USUÁRIO                    PAINEL DO OPERADOR               │
│                                                                          │
│   [Usuário pressiona botão]             [Operador olha a tela]           │
│            │                                      ▲                      │
│            ▼                                      │                      │
│   [App envia dados ao servidor]                   │                      │
│            │                           [Alerta aparece na tela           │
│            ▼                            em menos de 2 segundos]          │
│   [Servidor salva e transmite] ─────────────────→ │                      │
│            │                                      │                      │
│            │ ← canal aberto permanentemente ─────→│                      │
│               (como um fio de dados sempre ligado)                       │
└──────────────────────────────────────────────────────────────────────────┘
```

**Alarme:** Quando um novo alerta chega, o painel dispara:
- **Alarme sonoro** — sequência de bipes agudos diferentes para Pânico (920Hz) e Saúde (740Hz)
- **Alarme visual** — destaque piscante na tela por 14 segundos
- O operador pode configurar se quer som, visual, ou ambos

**Filtros e controles disponíveis:**
- Ver todos os eventos ou apenas os "sem resposta"
- Filtrar por tipo (Pânico / Saúde / Todos)
- Ver status atual de cada alerta (Aberto / Em Atendimento / Resolvido)
- Encerrar um alerta quando resolvido

**Fallback automático:** Se a conexão em tempo real cair, o sistema muda automaticamente para atualização por varredura a cada poucos segundos, garantindo que o operador nunca fique sem informação.

---

### Área: Mapa ao Vivo

Mesma função de eventos ao vivo, mas exibindo os alertas **em um mapa geográfico**, com marcadores coloridos nos pontos de ocorrência.

```
┌──────────────────────────────────────────────────────────────────────────┐
│                           MAPA AO VIVO                                   │
│                                                                          │
│   🔴 = Pânico (risco pessoal)          📍 Marcador no mapa               │
│   🟡 = Saúde (emergência médica)         com a localização do usuário    │
│                                                                          │
│   Controles:                                                             │
│   [ Todos | Apenas Pânico | Apenas Saúde ]                               │
│   [ Mostrar apenas sem resposta ]                                        │
│                                                                          │
│   Ao clicar em um marcador: mostra os detalhes completos do alerta       │
│   na painel lateral                                                      │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### Área: Gestão de Usuários

O administrador gerencia todos os usuários cadastrados:

- **Listar, buscar e filtrar** usuários por nome, CPF, e-mail, status ou perfil
- **Criar** novos usuários diretamente pelo painel
- **Editar** dados, perfil, status e tipo de serviço
- **Aprovar ou rejeitar** cadastros que chegam via app como pendentes
- **Ativar/inativar** contas
- Ver **qual dispositivo** cada usuário usa

**Perfis gerenciáveis:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│          PERFIS DE USUÁRIO QUE O ADMINISTRADOR PODE DEFINIR              │
│                                                                          │
│  USUÁRIO FINAL   → Usa o app, dispara alertas, recebe proteção           │
│  ADMIN PÂNICO    → Gerencia alertas de risco pessoal                     │
│  ADMIN SAÚDE     → Gerencia alertas de emergência em saúde               │
│  ADMIN MASTER    → Acesso completo ao sistema                            │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### Área: Usuários Pendentes

Lista específica dos usuários que se cadastraram pelo app e estão aguardando aprovação. O administrador vê o perfil completo e clica em **Aprovar** ou **Rejeitar**.

---

### Área: Acessos e Permissões

Define **qual administrador pode ver e fazer o quê**:
- Admin Pânico → vê apenas alertas e usuários do módulo de pânico
- Admin Saúde → vê apenas alertas e usuários do módulo de saúde
- Admin Master → vê tudo

---

### Área: Contatos

O administrador pode gerenciar os contatos de emergência de qualquer usuário:
- Listar todos os contatos de um usuário específico
- Adicionar ou remover contatos
- Verificar se o contato está vinculado a uma conta ativa no sistema

---

### Área: Relatórios Operacionais

Gera relatórios gerenciais para prestação de contas e auditoria:

| Relatório disponível | O que mostra |
|---|---|
| **Logs de Auditoria** | Todas as ações do sistema com quem fez e quando |
| **Eventos de Pânico/Saúde** | Histórico completo de alertas com status |
| **Logs de Notificação** | Status de entrega de cada notificação enviada |
| **Exportar para CSV** | Qualquer relatório pode ser exportado em planilha Excel |

---

### Área: Configurações do Sistema

Interface visual para ajustar os parâmetros operacionais do servidor (prazo SLA, validade de senhas, etc.) sem precisar de intervenção técnica.

---

## Parte 4 — Fluxo Completo de um Alerta (do início ao fim)

Esta seção mostra o que acontece em cada segundo, desde o momento em que o usuário pressiona o botão até o encerramento do chamado.

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                     FLUXO COMPLETO DE UM ALERTA — TEMPO REAL                       │
│                                                                                     │
│  T=0s   📱 USUÁRIO pressiona o botão no app                                        │
│         → Inicia contagem regressiva de 3 segundos                                 │
│         → Solicita GPS e começa gravação de áudio                                  │
│                                                                                     │
│  T=3s   📍 App coleta GPS + endereço                                                │
│         → Continua gravando áudio (até 30s)                                        │
│                                                                                     │
│  T=33s  📤 App envia ao servidor: localização + áudio + tipo + dispositivo         │
│                                                                                     │
│  T=34s  🔧 SERVIDOR recebe e processa                                               │
│         → Salva o alerta no banco de dados com status OPEN                         │
│         → Registra no log de auditoria                                             │
│         → Inicia envio de notificações (em paralelo)                               │
│                                                                                     │
│  T=35s  📱 Notificações push disparadas para contatos com app                       │
│         📨 SMS enviados para TODOS os contatos cadastrados                          │
│         📺 Alerta aparece no PAINEL WEB com alarme sonoro + visual                 │
│                                                                                     │
│  T=36s  📱 App do usuário mostra tela de acompanhamento                             │
│         → Quais contatos foram notificados                                         │
│         → Quantos já visualizaram                                                  │
│         → Atualiza a cada 5 segundos                                               │
│                                                                                     │
│  T=90s  ⚠️ VIGILANTE SLA verifica: alguém respondeu?                                │
│  (Pânico)  SE NÃO → Envia SMS adicional de escalada                                │
│  T=180s    Registra no log de escalonamento                                         │
│  (Saúde)                                                                            │
│                                                                                     │
│  T+?   👁️ OPERADOR no painel web ve o alerta, lê os dados e age                    │
│         → Contata o SAMU, Polícia, Bombeiros conforme o caso                       │
│         → Marca como "Em Atendimento" ou encerra o chamado                         │
│                                                                                     │
│  T+?   ✅ Chamado encerrado → Status muda para RESOLVED                            │
│         → App do usuário atualiza automaticamente                                  │
│         → Registro permanece no banco para auditoria                               │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Parte 5 — Interação entre os Três Módulos

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                  COMO OS TRÊS MÓDULOS SE COMUNICAM                                 │
│                                                                                     │
│                         ┌──────────────────────┐                                   │
│                         │   🔧 SERVIDOR         │                                   │
│                         │   (Backend)           │                                   │
│                         │                       │                                   │
│      ┌─────────────────→│  Recebe → Processa    │←─────────────────────┐            │
│      │                  │  Armazena → Distribui │                      │            │
│      │                  └──────────┬────────────┘                      │            │
│      │                             │                                   │            │
│      │   Envia alerta,             │ Confirma, retorna                 │ Exibe      │
│      │   login, dados              │ status, lista,                    │ dados,     │
│      │                             │ stream ao vivo                    │ gerencia   │
│      │                             │                                   │            │
│  ┌───┴────────┐                    │                        ┌──────────┴─────────┐  │
│  │  📱 APP    │                    │                        │  🖥️ PAINEL WEB      │  │
│  │  MOBILE    │                    └──────────────────────→ │                    │  │
│  │            │ ←── Recebe confirmação, status, histórico ──│                    │  │
│  └────────────┘                                             └────────────────────┘  │
│                                                                                     │
│  COMUNICAÇÃO APP → SERVIDOR: via API REST (chamadas de solicitação/resposta)        │
│  COMUNICAÇÃO SERVIDOR → PAINEL: via SSE (canal aberto em tempo real)               │
│  COMUNICAÇÃO SERVIDOR → CONTATOS: via Push Notification + SMS (Twilio)             │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Parte 6 — Diagrama de Dados: O que o sistema guarda

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                          O QUE O SISTEMA SABE SOBRE CADA PESSOA                    │
│                                                                                     │
│  SOBRE O USUÁRIO FINAL:                                                             │
│  • Nome completo, e-mail, CPF, telefone                                             │
│  • Endereço completo com CEP                                                        │
│  • Função no sistema (usuário, operador, admin, contato de apoio)                   │
│  • Status da conta (ativa, pendente, rejeitada)                                     │
│  • Qual serviço usa (Pânico ou Saúde)                                               │
│  • Data de cadastro                                                                 │
│                                                                                     │
│  SOBRE CADA ALERTA:                                                                 │
│  • Data e hora exata                                                                │
│  • Coordenadas GPS + precisão em metros                                             │
│  • Endereço calculado (rua, bairro, cidade, estado)                                 │
│  • Arquivo de áudio (link para download)                                            │
│  • Tipo (Pânico ou Saúde) e modo de disparo                                        │
│  • Status atual (Aberto, Em Atendimento, Encerrado)                                 │
│  • Perfil de risco de saúde (se aplicável)                                          │
│                                                                                     │
│  SOBRE CADA NOTIFICAÇÃO:                                                            │
│  • Se foi entregue ou falhou                                                        │
│  • Por qual canal (push / SMS)                                                      │
│  • Para qual contato                                                                │
│  • Quando o contato visualizou (recibo de leitura)                                  │
│                                                                                     │
│  SOBRE CADA AÇÃO NO SISTEMA (auditoria):                                            │
│  • Quem fez, o que fez, quando, em qual registro                                    │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Parte 7 — Segurança e Privacidade

O sistema foi construído com múltiplas camadas de proteção:

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                          CAMADAS DE SEGURANÇA                                      │
│                                                                                     │
│  CAMADA 1 — ACESSO                                                                  │
│  → Senhas nunca são armazenadas em texto puro (criptografia bcrypt)                │
│  → Sessões com prazo de validade automático                                         │
│  → Token único por dispositivo                                                      │
│  → Limite de tentativas de acesso (60/minuto)                                       │
│                                                                                     │
│  CAMADA 2 — TRANSMISSÃO                                                             │
│  → Toda comunicação é feita por HTTPS (canal criptografado)                        │
│  → Nenhuma informação sensível trafega em texto legível                             │
│                                                                                     │
│  CAMADA 3 — AUTORIZAÇÃO                                                             │
│  → Cada perfil só acessa o que é permitido para sua função                         │
│  → Contato de apoio não pode disparar alertas próprios                              │
│  → Admin Pânico não acessa dados de Saúde e vice-versa                             │
│                                                                                     │
│  CAMADA 4 — RASTREABILIDADE                                                         │
│  → Toda ação é registrada no log de auditoria                                       │
│  → Impossível alterar o histórico sem rastreamento                                  │
│                                                                                     │
│  CAMADA 5 — DISPONIBILIDADE                                                         │
│  → Serviço reinicia automaticamente em caso de falha                               │
│  → Banco de dados com backup volumétrico automático                                 │
│  → Fallback de polling para manter o painel funcionando mesmo sem SSE              │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Parte 8 — Resumo Visual dos Recursos por Módulo

### App Mobile — Recursos

| Recurso | Disponível para |
|---|---|
| Botão de emergência com contagem regressiva | Todos os usuários ativos |
| Gravação de áudio automática no evento | Todos os usuários ativos |
| Captura de GPS e endereço | Todos os usuários ativos |
| Dois modos de alerta (Pânico e Saúde) | Todos os usuários ativos |
| Modo Disfarce / Camuflagem | Todos os usuários ativos |
| Acompanhamento do status dos contatos após alerta | Todos os usuários ativos |
| Cadastro de contatos de emergência | Todos os usuários ativos |
| Pesquisa de contato por CPF | Todos os usuários ativos |
| Histórico de alertas enviados | Todos os usuários ativos |
| Alertas recebidos (como contato de outro usuário) | Contatos de apoio |
| Configuração de perfil de risco de saúde | Todos os usuários ativos |
| Notificação push ao ser acionado como contato | Contatos com app instalado |
| Troca segura de senha | Todos |
| Login automático por dispositivo | Todos |

### Painel Web — Recursos

| Recurso | Disponível para |
|---|---|
| Eventos ao vivo com alarme sonoro e visual | Operadores e Admins |
| Mapa ao vivo com marcadores geográficos | Operadores e Admins |
| Encerrar / atualizar status de alerta | Operadores e Admins |
| Gerenciar todos os usuários | Admin e Master |
| Aprovar/rejeitar cadastros pendentes | Admin e Master |
| Gerenciar perfis e permissões | Admin Master |
| Gerenciar contatos de emergência | Admin e Master |
| Relatórios de auditoria (visualizar e exportar CSV) | Admin e Master |
| Relatórios de eventos e notificações | Admin e Master |
| Configurações operacionais do sistema (SLA, senhas) | Admin Master |
| Documentos públicos (política de privacidade, termos) | Público |

### Servidor — Recursos (automáticos, sem interface visual)

| Recurso | Descrição |
|---|---|
| Processamento de alertas em tempo real | Recebe, salva e distribui ao segundo |
| Envio de notificações push e SMS | Automático ao criar qualquer alerta |
| Vigilância de SLA | Verifica a cada 60 segundos os alertas sem resposta |
| Escalonamento por SMS | SMS adicional quando prazo é excedido |
| Registro de auditoria | Automaticamente em cada ação relevante |
| Refresh automático de token | Prorroga sessão sem novo login |
| Rate limiting | Bloqueia abuso automaticamente |
| Health check | Endpoint público que confirma que o servidor está vivo |
| Documentação da API (Swagger) | Interface técnica para desenvolvedores |

---

## Glossário (para não técnicos)

| Termo | Significado simples |
|---|---|
| **API** | "Lingua comum" pela qual o app e o servidor conversam |
| **Backend** | O servidor: parte invisível que processa tudo |
| **Banco de dados** | Arquivo organizado onde todas as informações são guardadas com segurança |
| **CPF** | Usado como identificador único de cada pessoa no sistema |
| **GPS** | Tecnologia de localização via satélite (presente em todo celular moderno) |
| **JWT / Token** | Bilhete digital que comprova que um usuário está autenticado |
| **Push Notification** | Mensagem que aparece na tela do celular mesmo com o app fechado |
| **SLA** | Prazo máximo para resposta, após o qual o sistema age automaticamente |
| **SMS** | Mensagem de texto (mesmo sem internet, chega por linha telefônica) |
| **SSE (Server-Sent Events)** | Canal de dados aberto para receber informações em tempo real, como uma TV ao vivo |
| **HTTPS** | Comunicação criptografada — ninguém pode interceptar os dados em trânsito |
| **bcrypt** | Técnica de criptografia de senha — mesmo o servidor não sabe a senha real |
| **Twilio** | Empresa que entrega os SMS mediante pagamento por mensagem |
| **Expo/Firebase** | Serviços que entregam notificações push gratuitamente |

---

*Documento produzido com base na análise completa do código-fonte de todos os módulos do projeto Bot_Pan / VitaGuard em 20/05/2026.*  
*Versão para apresentação a gestores, operadores e parceiros — sem linguagem técnica avançada.*
