---
id: GUI-100
tipo: guia
titulo: "PROTEGE FRANCA — documento tecnico e apresentacao institucional"
codigo: F1.S90.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---

# PREFEITURA MUNICIPAL DE FRANCA

## Secretaria Municipal de Saúde

# PROTEGE FRANCA

## Plataforma Municipal Integrada de Emergência em Saúde e Proteção à Vida

### BOTÃO DO PÂNICO MUNICIPAL ⊕ CENTRAL DE REGULAÇÃO SAMU 192

> *"Da chamada de socorro ao atendimento: um único caminho, sem intermediários."*

---

## DOCUMENTO TÉCNICO E INSTITUCIONAL


| Campo                     | Conteúdo                                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Objeto**                | Análise de funcionalidades e valoração dos sistemas Bot_Pan (Botão do Pânico) e samu-operacional (Central de Regulação) |
| **Repositório 1**         | github.com/RicardoDavitec/Bot_Pan — branch: `main`                                                                      |
| **Repositório 2**         | github.com/RicardoDavitec/samu-operacional — branch: `teste-sigs-samu-operacional`                                      |
| **Versionamento interno** | gitness.franca.sp.gov.br (Gitness self-hosted municipal)                                                                |
| **Responsável técnico**   | Dr. Ricardo David — Analista de Sistemas / Mecatrônica                                                                  |
| **Natureza**              | Parte I: Análise Técnica · Parte II: Roteiro de Apresentação Institucional                                              |
| **Data de emissão**       | 25 de setembro de 2026                                                                                                  |
| **Classificação**         | USO INTERNO — contém recomendações de segurança da informação                                                           |
| **Versão**                | 1.1 (retificada em 25/09/2026 após conferência dos repositórios)                                                        |


*Franca / São Paulo — Setembro de 2026*

> **Retificação 25/09/2026:** a v1.0 misturou o checklist histórico de 6 semanas (83,8%) com o estado atual e cortou no DPO. Vereditos: C3 **incorreto** (ponte I0–I8 já no código; não implementar webhook); C2 **parcial** (só `.ssh/config`, sem chave privada); A1 é arquivo vazio; rastro GPS, modo discreto, áudio e testes automatizados **já existem**; mobilidade SAMU tem **10** estados; sem PostGIS no Bot_Pan. Análise: `docs/05_progresso/pendencias/ANALISE_PROTEGE_FRANCA_2026-09-25.md`. A Parte I de segurança permanece USO INTERNO.

---

---



# SUMÁRIO

**APRESENTAÇÃO DO DOCUMENTO**

**PARTE I — ANÁLISE TÉCNICA DE FUNCIONALIDADES E VALORAÇÃO**

1. Nota metodológica e retificação de escopo
2. Panorama comparativo dos repositórios
3. Diferenciais positivos — Bot_Pan
4. Diferenciais positivos — samu-operacional (28 módulos)
5. Valoração econômica da autossuficiência cartográfica
6. Pontos falhos, riscos e vulnerabilidades
7. Matriz de maturidade e valoração consolidada
8. Plano de ação priorizado — 10 dias úteis
9. Roadmap de evolução 2026–2027

**PARTE II — ROTEIRO DE APRESENTAÇÃO INSTITUCIONAL**
10. Orientações gerais ao apresentador
11. Roteiro slide a slide (16 slides) com falas sugeridas
12. Roteiro de demonstração prática ao vivo
13. Banco de perguntas e respostas prováveis

**ANEXOS**

- A. Glossário de termos técnicos
- B. Base legal consolidada
- C. Especificação do webhook de integração

---

---



# APRESENTAÇÃO DO DOCUMENTO

Este documento consolida, em peça única, dois produtos distintos e complementares, elaborados sob a ótica de **Analista de Sistemas especializado em análise de funcionalidades e valoração de sistemas de informação**.

## Estrutura


| Parte        | Destinatário                                     | Finalidade                                                                                            | Tom                                   |
| ------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **PARTE I**  | Corpo técnico / responsável pelo desenvolvimento | Diagnóstico franco de arquitetura, funcionalidades, riscos e maturidade, com plano de ação priorizado | Técnico, crítico e construtivo        |
| **PARTE II** | Superiores administrativos não técnicos          | Roteiro de apresentação institucional com valorização política, social e legal do investimento        | Institucional, acessível e persuasivo |


> ### ⚠ ADVERTÊNCIA METODOLÓGICA IMPORTANTE
>
> A **Parte I** contém apontamentos de vulnerabilidade de segurança da informação e de conformidade com a **LGPD (Lei nº 13.709/2018)**.
>
> Tais apontamentos **NÃO devem ser reproduzidos** na apresentação institucional (Parte II), por duas razões: **(a)** exposição indevida de superfície de ataque; **(b)** ruído desnecessário na comunicação com público não técnico.
>
> A Parte I é **insumo de trabalho interno**. A Parte II é **peça de comunicação institucional**.
>
> Recomenda-se que a Parte I circule com classificação de **USO INTERNO RESTRITO**.



## Fontes primárias analisadas

- **Repositório 1:** `Bot_Pan` — branch `main`; 337 commits; licença MIT; documentação em `docs/` incluindo `RESUMO_EXECUTIVO.md`, CHANGELOG, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, `AGENTS.md` e checklists operacionais.
- **Repositório 2:** `samu-operacional` — branch `teste-sigs-samu-operacional` (linha de produção); documentação numerada em 5 camadas; 28 módulos de backend; integração SIGS/SQL Server; pipelines Harness; integração GLPI; Gitness municipal.
- **Documento estruturante:** `docs/02_arquitetura/ARQUITETURA.md` (diagrama Mermaid, modelo de domínio Prisma, máquina de estados de mobilidade, fluxo operacional TARM → Regulação → Rádio-Operação → Unidade Móvel, integração híbrida SIGS e canais SSE de tempo real).

---

---

---



# PARTE I — ANÁLISE TÉCNICA DE FUNCIONALIDADES E VALORAÇÃO

---



## 1. Nota Metodológica e Retificação de Escopo

A primeira rodada de análise examinou a branch `main` do repositório `samu-operacional`, que contém apenas **16 commits** e configura um *scaffold* (estrutura inicial vazia). Com base nesse recorte, o sistema foi classificado como **"embrionário"**, recebendo nota de maturidade **2,0**.

**Essa avaliação estava incorreta.**

Mediante indicação do responsável técnico, foi reanalisada a branch `teste-sigs-samu-operacional`, que constitui a **efetiva linha de produção** do projeto. O resultado alterou substancialmente o diagnóstico.

### 1.1 Quadro de retificação


| Dimensão avaliada                | Avaliação na branch `main` (incorreta) | Avaliação na branch de produção (correta)                                   |
| -------------------------------- | -------------------------------------- | --------------------------------------------------------------------------- |
| Módulos de backend               | ~6 estimados                           | **28 módulos implementados**                                                |
| Documentação técnica             | Praticamente inexistente               | **Estrutura numerada em 5 camadas**                                         |
| Documento de arquitetura         | Retorno HTTP 404                       | **Diagrama Mermaid + modelo de domínio Prisma completo**                    |
| Integração com segurança pública | Ausente (apontada como lacuna)         | `ExternalServiceReferral` **já modelado**                                   |
| Roteamento geoespacial           | Ausente (apontado como lacuna)         | **Módulos** `geocoding/`**,** `routes/`**,** `snap/` **+ base** `data/osm/` |
| Comunicação em tempo real        | Não identificada                       | **SSE (Server-Sent Events) em 2 canais**                                    |
| Pipeline CI/CD                   | Não identificado                       | `.harness/` **— Harness Pipelines**                                         |
| Autenticação institucional       | Não identificada                       | **Integração com SQL Server "Senhas" (ACL municipal)**                      |
| Gestão de incidentes             | Não identificada                       | **Integração** `.glpi/` **(ITSM municipal)**                                |
| Observabilidade de IA            | Não identificada                       | **Módulo** `langfuse/`                                                      |
| Município de destino             | Não identificado                       | **Franca / SP**                                                             |




### 1.2 Conclusão da retificação

> **O sistema** `samu-operacional` **não é o elo fraco do conjunto — é o elo forte.** Encontra-se tecnicamente **à frente** do `Bot_Pan` em riqueza de domínio, interoperabilidade institucional e maturidade de DevOps.
>
> O gargalo real do conjunto é **um único ponto**: a ponte de integração entre os dois sistemas, ainda classificada como "Em refinamento" na documentação.



### 1.3 Recomendação imediata de governança

A branch de produção chama-se `teste-sigs-samu-operacional`. O termo **"teste"** no nome da linha de produção representa risco de comunicação e de auditoria: um gestor, auditor do TCE ou membro da Controladoria que acesse o repositório pode concluir, equivocadamente, que o sistema não está maduro — ou pode implantar por engano a branch `main`, que contém apenas o *scaffold*.

**Ações recomendadas (esforço: 1 hora):**

1. Renomear a branch para `develop`, `release/sigs` ou promovê-la a `main`.
2. Definir a branch de produção como *default branch* no Gitness e no GitHub.
3. Aplicar proteção de branch (*branch protection rules*).
4. Documentar a estratégia de *branching* em `docs/04_operacao/`.

---



## 2. Panorama Comparativo dos Repositórios


| Critério              | **Bot_Pan** (Botão do Pânico)                                 | **samu-operacional** (Central de Regulação)           |
| --------------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| Data de criação       | 02/04/2026                                                    | 08/07/2026                                            |
| Commits registrados   | 337                                                           | 16 (`main`) / linha ativa em branch dedicada          |
| Licença de software   | MIT                                                           | **Ausente**                                           |
| Progresso declarado   | **83,8%** (31 de 37 itens)                                    | Não declarado numericamente                           |
| Governança documental | Completa (CHANGELOG, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT) | Incompleta (sem LICENSE, SECURITY, CHANGELOG)         |
| Backend               | NestJS 10 + Prisma 6                                          | NestJS 10 + Prisma 6                                  |
| Frontend              | React + Vite                                                  | React 19 + Vite 5 + Nginx                             |
| Mobile                | Expo                                                          | Expo 54                                               |
| Banco principal       | PostgreSQL (porta 5532)                                       | PostgreSQL 15 (porta 5533)                            |
| Porta da API          | 3690                                                          | 3700                                                  |
| Porta do frontend     | 3691                                                          | 3701                                                  |
| Banco secundário      | —                                                             | **SQL Server SIGS** + **SQL Server Senhas** (híbrido) |
| Orquestração          | docker-compose                                                | docker-compose **independente**, mesmo host           |
| Módulos de backend    | Estrutura modular NestJS                                      | **28 módulos mapeados**                               |




### 2.1 Leitura do analista

A arquitetura de portas e *composes* independentes, em espelho, revela **decisão deliberada de isolamento**. Os dois sistemas compartilham a mesma pilha tecnológica (o que reduz custo de manutenção e curva de aprendizado da equipe), mas operam com bancos, redes e ciclos de vida separados.

### 2.2 Por que a separação em dois sistemas é uma decisão acertada


| Vantagem                                     | Fundamentação                                                                                                                                                   |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Isolamento de falhas** (*fault isolation*) | Se a Central SAMU entrar em manutenção, o Botão do Pânico permanece captando e enfileirando alertas. O inverso também é verdadeiro.                             |
| **Ciclos de vida independentes**             | A Central evolui no ritmo da regulação médica; o Botão do Pânico no ritmo da segurança pública e da atenção primária.                                           |
| **Segregação de dados sensíveis**            | Dados de vítima de violência com medida protetiva não se misturam fisicamente com a base de frota e logística. Configura **Privacy by Design** (LGPD, art. 46). |
| **Separabilidade orçamentária**              | O Botão do Pânico pode ser custeado pelo Fundo Municipal de Saúde e a Central pelo SAMU/Consórcio, sem embaraço contábil.                                       |
| **Contratação modular**                      | Permite licitar, auditar e prestar contas de cada componente separadamente.                                                                                     |


---



## 3. Diferenciais Positivos — Bot_Pan



### 3.1 Arquitetura profissional de nível corporativo


| Decisão arquitetural                                             | Por que constitui diferencial                                                                                                                                                                                                    |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Monorepo com workspaces**                                      | Repositório único governando backend, web e mobile. Garante **versionamento atômico**: alteração no contrato da API sai sincronizada nos três aplicativos. Elimina o erro clássico de "app desatualizado quebrando em produção". |
| **Backend modular (NestJS)**                                     | NestJS (*framework* Node.js de padrão corporativo) impõe **injeção de dependência** e modularização. Permite adicionar módulos (ex.: "violência doméstica", "saúde de alto risco") sem reescrever o núcleo.                      |
| **Prisma ORM + PostgreSQL**                                      | Prisma gera migrações versionadas. Geoespacial no conjunto usa OSRM/haversine; **não** há extensão PostGIS no schema do Bot_Pan.                                                                                                 |
| **Docker + docker-compose**                                      | Infraestrutura como código (*Infrastructure as Code*). Permite replicar o ambiente em qualquer servidor municipal em minutos. **Reduz drasticamente a dependência de fornecedor** (*vendor lock-in*).                            |
| **Swagger (OpenAPI)**                                            | Documentação automática e auditável da API. Requisito para integração com terceiros e para fiscalização.                                                                                                                         |
| **Health check (**`/health`**)**                                 | Endpoint de verificação de vida, pré-requisito de monitoramento automatizado em sistema de missão crítica.                                                                                                                       |
| **Request ID + logging estruturado + filtro global de exceções** | **Ponto mais forte tecnicamente.** Cada chamado recebe identificador rastreável de ponta a ponta. Em sistema que pode ser objeto de processo judicial, **rastreabilidade é prova**.                                              |




### 3.2 O modelo de duplo modo (dual-mode) — diferencial conceitual

O `RESUMO_EXECUTIVO.md` registra a reorientação estratégica:

> *"App mobile: reorientação para atendimento de emergência em saúde de pacientes de alto risco"*
> *"Botão do pânico consolidado como braço da plataforma de emergência em saúde"*
> *"Escopo consolidado em um único produto de emergência em saúde com módulos assistenciais e operacionais"*

Essa decisão transforma o produto em plataforma **intersetorial**:

```
                    ┌─────────────────────────────┐
                    │   BOT_PAN (Plataforma)      │
                    │   Emergência + Proteção     │
                    └──────────────┬──────────────┘
                                   │
            ┌──────────────────────┴──────────────────────┐
            ▼                                             ▼
   ┌──────────────────────┐                    ┌──────────────────────┐
   │   MODO PÂNICO        │                    │   MODO SAÚDE         │
   │   (Violência)        │                    │   (Alto Risco)       │
   ├──────────────────────┤                    ├──────────────────────┤
   │ Vítima com medida    │                    │ Cardiopata, pós-AVC, │
   │ protetiva            │                    │ epiléptico, DPOC,    │
   │ Lei 11.340/2006      │                    │ gestante alto risco  │
   └──────────┬───────────┘                    └──────────┬───────────┘
              │                                           │
              └─────────────────┬─────────────────────────┘
                                ▼
                  ┌───────────────────────────────┐
                  │   SAMU-OPERACIONAL            │
                  │   Regulação + Despacho        │
                  └───────────────┬───────────────┘
                                  │
                  ┌───────────────┴───────────────┐
                  ▼                               ▼
        ┌──────────────────┐          ┌──────────────────────┐
        │  Ambulância      │          │  Polícia / Guarda    │
        │  USB / USA       │          │  Bombeiros           │
        └──────────────────┘          └──────────────────────┘
```

**Valor estratégico:** um único investimento de desenvolvimento atende **duas secretarias** (Saúde e Segurança/Mulher/Assistência Social). O custo por beneficiário cai aproximadamente à metade.

### 3.3 Disciplina de processo — rara em projetos públicos


| Artefato identificado                            | Finalidade                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `AGENTS.md`                                      | Instruções para agentes de IA no desenvolvimento — projeto **AI-assisted governado** |
| `FLUXO_COMMIT_CHECKLIST.md`                      | Fluxo de commit padronizado e rastreável                                             |
| `CHECKLIST_DIA_A_DIA.md`                         | Acompanhamento diário de execução                                                    |
| `SECURITY.md`                                    | Política de divulgação responsável de vulnerabilidades                               |
| `CODE_OF_CONDUCT.md`                             | Código de conduta de colaboração                                                     |
| `CHANGELOG.md`                                   | Histórico versionado de mudanças                                                     |
| Cronograma com elasticidade declarada de **10%** | Gestão de risco madura e realista                                                    |
| Métrica de progresso explícita (**83,8%**)       | Transparência de gestão e prestação de contas                                        |


> **Observação do analista:** poucos projetos municipais auditados apresentam `SECURITY.md` e `CODE_OF_CONDUCT.md`. A presença desses artefatos demonstra intenção de **sustentabilidade de longo prazo** e abertura para colaboração institucional e interfederativa.

---



## 4. Diferenciais Positivos — samu-operacional (28 Módulos)

Foram mapeados 28 diretórios em `apps/backend/src`, traduzidos abaixo para capacidade de negócio.

### 4.1 Núcleo de regulação médica — a espinha dorsal do SAMU 192


| Módulo               | Capacidade entregue                                                             | Valor institucional                                                                  |
| -------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `tarm/`              | Registro da chamada 192 (TARM = *Técnico Auxiliar de Regulação Médica*)         | Porta de entrada oficial do serviço                                                  |
| `regulation/`        | Anamnese, classificação de risco, decisão médica                                | **Núcleo legal** — o ato de regulação é privativo de médico (Res. CFM nº 2.110/2014) |
| `attendances/`       | Ciclo completo: TARM → regulação → despacho → encerramento                      | Ocorrência tratada como agregado de domínio                                          |
| `operational-forms/` | Fichas operacionais e clínicas                                                  | Documentação assistencial e prontuário                                               |
| `external-services/` | Encaminhamento formal a Polícia Civil/Militar, Bombeiros e **Guarda Municipal** | **Canal institucional para o Modo Pânico**                                           |
| `production/`        | Indicadores de produção assistencial                                            | Prestação de contas e faturamento SUS                                                |
| `messages/`          | Mensageria e comunicação interna                                                | Coordenação de equipes                                                               |


**Entidades de domínio identificadas (Prisma):** `FixedStation`, `MobileUnit`, `Vehicle`, `Attendance`, `TarmRecord`, `RegulationRecord`, `OperationalTime`, `ExternalServiceReferral`, `SigsPatientCache`.

**Fluxo operacional documentado:**

1. **TARM** registra a chamada (BINA/nome, telefone, urgência, classificação de trote/encaminhamento).
2. **Médico regulador** recebe a transferência, realiza anamnese, classifica (cores/CID) e decide entre orientação ou despacho.
3. **Rádio-operador (RO)** despacha a viatura, registra tempos e media a comunicação.
4. **Unidade móvel** executa o atendimento, reporta GPS e status, registra procedimentos.
5. **Encerramento** com reclassificação e registro de desfecho.



### 4.2 Inteligência geoespacial — o diferencial técnico mais forte


| Módulo       | Capacidade                                   | Por que é excelente                                                        |
| ------------ | -------------------------------------------- | -------------------------------------------------------------------------- |
| `geocoding/` | Conversão endereço ↔ coordenada              | Traduz "Rua X, nº 123" em latitude/longitude                               |
| `routes/`    | Cálculo de rota e tempo estimado de percurso | Despacho por **menor tempo real**, não por distância em linha reta         |
| `snap/`      | *Map matching* (ajuste do ponto GPS à via)   | Corrige o desvio do GPS — a viatura aparece na rua, não sobre a edificação |
| `data/osm/`  | Base cartográfica OpenStreetMap local        | **Autossuficiência cartográfica** (ver item 5)                             |




### 4.3 Gestão de frota e unidades móveis


| Módulo          | Capacidade                                                                               |
| --------------- | ---------------------------------------------------------------------------------------- |
| `fleet/`        | Veículos, manutenção, disponibilidade                                                    |
| `mobile-units/` | USB/USA (Unidade de Suporte Básico / Avançado) com composição de equipe                  |
| `stations/`     | Estações fixas — CRU (Central de Regulação de Urgências) e bases descentralizadas        |
| `streams/`      | **SSE** (*Server-Sent Events*) — monitor de ocorrências e mapa de viaturas em tempo real |
| `app-releases/` | Gestão de versões e distribuição OTA (*over-the-air*) do app móvel                       |


**Máquina de estados de mobilidade — 10 estados (**`MobileUnitMobilityState`**):**


| Estado                 | Significado operacional             |
| ---------------------- | ----------------------------------- |
| `NA_BASE_AGUARDANDO`   | Na base, disponível                 |
| `A_CAMINHO_OCORRENCIA` | Em trânsito para a ocorrência       |
| `NO_LOCAL_OCORRENCIA`  | Em atendimento no local             |
| `A_CAMINHO_DESTINO`    | Em trânsito para o hospital/destino |
| `NO_DESTINO_OCORRENCIA`| No hospital/destino                 |
| `RETIDO`               | Retida no destino ou no local       |
| `RETORNANDO_A_BASE`    | Retorno à base                      |
| `EM_SERVICO`           | Em serviço (estado amplo)           |
| `PAUSA_MANUTENCAO`     | Pausa por manutenção                |
| `FORA_DE_SERVICO`      | Fora de atividade                   |


Essa modelagem permite calcular **automaticamente** o indicador oficial de tempo-resposta exigido pelo Ministério da Saúde:

**T_resposta = t_NO_LOCAL − t_A_CAMINHO**

**Onde:**

- **T_resposta** = Tempo-resposta da unidade móvel (indicador oficial do SAMU 192), em minutos
- **t_A_CAMINHO** = Instante (*timestamp*) da transição para o estado `A_CAMINHO_OCORRENCIA`
- **t_NO_LOCAL** = Instante (*timestamp*) da transição para o estado `NO_LOCAL_OCORRENCIA`

> **Impacto de governança:** indicador gerado automaticamente, **sem digitação manual**. Elimina o principal vetor de imprecisão e de fraude em estatística de serviço de urgência.



### 4.4 Integração com o legado municipal — o diferencial institucional


| Módulo                    | Capacidade                                                | Leitura estratégica                                              |
| ------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------- |
| `sigs/`                   | Leitura do cadastro de pacientes no **SIGS (SQL Server)** | **Não recadastra ninguém** — reusa a base viva da rede municipal |
| `sigs-user-provision/`    | Provisionamento automático de usuários                    | Servidor lotado no SAMU já ingressa com perfil correto           |
| `authz/`                  | Autorização lendo o **SQL Server "Senhas"** em tempo real | **Decisão de excelência** (ver 4.4.1)                            |
| `cadastro/` e `patients/` | Cadastro e cache de pacientes (`SigsPatientCache`)        | Resiliência operacional                                          |
| `system-config/`          | Parametrização sem recompilação                           | Flexibilidade operacional                                        |
| `integrations/`           | Ponto de entrada de integrações externas                  | **Local previsto para o webhook do Bot_Pan**                     |




#### 4.4.1 Por que a decisão sobre "Senhas" é tecnicamente excelente

A documentação registra explicitamente:

> *"API AuthZ: lê* `Senhas` *em tempo real; **não** replica* `Rotina_Funcoes` *no PostgreSQL"*


| Se replicasse (prática errada)           | Como está implementado (prática correta)              |
| ---------------------------------------- | ----------------------------------------------------- |
| Duas listas de permissões divergentes    | **Fonte única de verdade** (*single source of truth*) |
| Servidor exonerado mantém acesso ao SAMU | **Bloqueio no SIGS derruba o acesso imediatamente**   |
| Auditoria fragmentada e inconclusiva     | **Auditoria unificada**                               |
| Manutenção duplicada de cadastros        | Manutenção única                                      |
| Risco de conta órfã (*orphaned account*) | Risco eliminado por design                            |


> **Este é um controle de segurança de altíssimo valor.** Elimina, por design, a vulnerabilidade mais comum em sistemas municipais: o **acesso órfão**. Trata-se de detalhe que impressiona positivamente auditoria e Controladoria.



#### 4.4.2 Modernização sem ruptura

A documentação registra que o controle de acesso segue o **"mesmo modelo VB6"** (Visual Basic 6). Ou seja: o sistema novo (NestJS + React 19 + PostgreSQL 15) **convive com o legado municipal** em tecnologia antiga.

**Valor político desse arranjo:** *"Não descartamos o que a Prefeitura já construiu. Evoluímos por cima, sem parada de serviço e sem recadastrar a população."* — argumento que desarma resistência interna de servidores antigos e do setor de TI.

### 4.5 Operação, DevOps e governança


| Artefato                                             | Capacidade                                                       | Relevância                                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `.harness/`                                          | Pipelines CI/CD (*Continuous Integration / Continuous Delivery*) | Implantação automatizada e auditável                                     |
| `.glpi/`                                             | Integração com GLPI (ITSM = *IT Service Management* municipal)   | **Incidente do sistema entra no fluxo oficial de suporte da Prefeitura** |
| `.cursor/` + `AGENTS.md`                             | Desenvolvimento assistido por IA, com regras governadas          | Produtividade com rastreabilidade                                        |
| `langfuse/`                                          | Observabilidade de LLM (*Large Language Model*)                  | Indica uso de IA no produto **com rastreabilidade de decisão**           |
| `health/`                                            | Endpoint de verificação de vida                                  | Monitoramento automatizado                                               |
| `common/`                                            | Utilitários transversais (interceptors, filtros, guards)         | Padronização                                                             |
| docker-compose dev/prod + 3 arquivos `.env.example`  | Segregação formal de ambientes                                   | Boa prática consolidada                                                  |
| **Gitness self-hosted** (`gitness.franca.sp.gov.br`) | Versionamento **dentro** da Prefeitura                           | **Soberania de código** — o fonte não sai do datacenter municipal        |




### 4.6 Documentação em 5 camadas numeradas

```
docs/
├── 01_requisitos/     → REGRAS de negócio SAMU.md
│                        CONTROLE_ACESSO_SENHAS.md
├── 02_arquitetura/    → ARQUITETURA.md
│                        GLOSSARIO_OCORRENCIA.md
├── 04_operacao/       → infra/MIGRACAO_REPOSITORIO_GITNESS.md
└── 05_progresso/
    ├── planos_ativos/ → apenas a linha de produção vigente
    └── legados/       → histórico arquivado
```

**Dois pontos de excelência:**

1. **Separação** `planos_ativos/` **vs.** `legados/` — maturidade de gestão documental raríssima em projeto público. Resolve o problema clássico de "qual documento vale?".
2. `GLOSSARIO_OCORRENCIA.md` — define linguagem ubíqua (*ubiquitous language*) para os termos *ocorrência, regulação, intervenção, operacional, extra-operacional*. Demonstra domínio de **DDD** (*Domain-Driven Design*, Projeto Orientado a Domínio).



### 4.7 Roadmap técnico evolutivo já documentado


| Fase            | Rastreamento                                                                          | Interface embarcada                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **MVP (atual)** | Celular (`GpsTrackerKind.CELULAR`)                                                    | App Expo simplificado                                                                                                                        |
| **Produção**    | AVL dedicado (*Automatic Vehicle Location*) + gateway CAN (*Controller Area Network*) | Tablet com fichas clínicas ediçao integrada participativa em tempo real entre socorristas e reguladores. (disponível offline se necessário) |


> **Nota do analista:** a previsão de **CAN bus** é achado notável. Significa ler telemetria do próprio veículo (velocidade, RPM, combustível, acionamento de sirene, abertura de porta). Em termos de mecatrônica aplicada, é o caminho correto para gestão real de frota crítica.

---



## 5. Valoração Econômica da Autossuficiência Cartográfica

A presença do diretório `data/osm/` (OpenStreetMap local) combinada aos módulos `geocoding/`, `routes/` e `snap/` indica **motor de roteamento próprio** (muito provavelmente OSRM — *Open Source Routing Machine*), dispensando APIs comerciais de mapas.

### 5.1 Modelo de custo evitado

**C_anual = N_req × 12 × P_req**

**Onde:**

- **C_anual** = Custo anual de API comercial de mapas (R$/ano)
- **N_req** = Número de requisições de rota/geocodificação por mês
- **P_req** = Preço unitário por requisição (R$/requisição)



### 5.2 Aplicação ao cenário de Franca

**Premissas adotadas:**

- Volume estimado: 5.000 ocorrências/mês
- Média de 30 chamadas de rota por ocorrência (recálculo contínuo durante o deslocamento)
- N_req = 5.000 × 30 = **150.000 requisições/mês**
- P_req ≈ US$ 0,005 → **R$ 0,027** (câmbio de referência R$ 5,40)

**Cálculo:**

C_anual = 150.000 × 12 × 0,027 = **R$ 48.600,00 por ano**

### 5.3 Ganhos consolidados


| Ganho                            | Descrição                                                                                                              |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Econômico**                    | Aproximadamente **R$ 48.600,00/ano** de despesa recorrente evitada (valor referencial, sujeito a câmbio e volume real) |
| **Soberania de dados**           | Endereços de vítimas de violência e de pacientes **não trafegam** para servidores de empresa estrangeira               |
| **Conformidade LGPD**            | Evita transferência de dados pessoais sensíveis (inclusive por rádio, vigente no sistema legado) (LGPD, arts. 33 a 36) |
| **Continuidade operacional**     | O roteamento funciona **mesmo com a internet externa indisponível**                                                    |
| **Previsibilidade orçamentária** | Sem variação cambial nem mudança unilateral de política de preços por fornecedor                                       |


> **Recomendação:** este cálculo deve constar da apresentação institucional. Argumento econômico quantificado é o que converte ceticismo em aprovação orçamentária.

---



## 6. Pontos Falhos, Riscos e Vulnerabilidades (resolver antes de colocar em produção)

Esta seção adota postura deliberadamente crítica. A finalidade é **proteger o responsável técnico** de questionamentos em auditoria e blindar a instituição.

### 6.1 Riscos CRÍTICOS — resolver antes de colocar em produção


| #      | Achado                                                                                                             | Gravidade                     | Impacto                                                                                                                      | Ação corretiva                                                                                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **C1** | **Credencial padrão pública no README** do samu-operacional: `admin@samu.local / admin` — aparece **duas vezes**   | CRÍTICA                       | Qualquer pessoa que leia o repositório público pode tentar a credencial na porta 3701 conhecida                              | 1. Remover ambas as ocorrências do README. 2. *Seed* deve gerar senha aleatória e imprimi-la apenas no `stdout` do terminal. 3. Forçar troca obrigatória no primeiro acesso. 4. Auditar se existe instância exposta com essa credencial ativa. |
| **C2** | **Diretório** `.ssh/` **versionado** no repositório Bot_Pan                                                        | MÉDIA                         | Há só `.ssh/config` (IP, usuário, porta). **Não** há chave privada. O servidor **não** está publicamente comprometido.        | `git rm --cached` + `.gitignore`. filter-repo desnecessário.                                                                                                                                                                                   |
| **C3** | Ponte Bot_Pan ↔ SAMU em refinamento operacional                                                                    | ALTA (demo)                   | Código da ponte **já existe** (I0–I8, M2M, flags, SOS, chat). O mural SAMU ainda pode nascer vazio no UAT.                    | Não criar webhook. Fechar **PEND-20260923-002**. Anexo C descreve o contrato M2M vigente.                                                                                                                                                      |




### 6.2 Riscos ALTOS


| #      | Achado                                                                                                                                                                                                                       | Impacto                                                                                                                                                                                               | Ação corretiva                                                                                                                                                                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A1** | `panico.fullchain.crt` na raiz do repositório Bot_Pan                                                                                                                                                                        | A cadeia pública em si não é segredo, mas evidencia prática de versionar material TLS. O risco é o arquivo `.key` acompanhar                                                                          | Mover certificados para *secret manager* (HashiCorp Vault, AWS Secrets Manager) ou volume Docker fora do Git                                                                                                                                                         |
| **A2** | `backup_recovery_29-06-26/Bot_Pan/` versionado                                                                                                                                                                               | (a) infla o repositório; (b) pode conter **dados reais de pacientes/vítimas** → violação da LGPD, art. 11 (dados sensíveis de saúde)                                                                  | Remover do versionamento. Backups devem ir para *storage* cifrado com política de retenção formal                                                                                                                                                                    |
| **A3** | **Ausência de arquivo** `LICENSE` no samu-operacional                                                                                                                                                                        | Situação jurídica indefinida. O *copyright* padrão restringe uso, modificação e distribuição. A Prefeitura pode ter dificuldade de **formalizar a adoção** ou de ceder o sistema a outros municípios  | Adotar licença explícita. **Recomenda-se avaliar AGPL-3.0 ou GPL-3.0** em vez de MIT: a cláusula *copyleft* obriga quem melhorar o sistema a devolver as melhorias — maximizando o retorno social do investimento público. Reavaliar também a licença MIT do Bot_Pan |
| **A4** | **Ponto único de falha (SPOF)** — *compose* independente, porém **no mesmo host** (172.21.31.167)                                                                                                                            | Dois sistemas de missão crítica no mesmo servidor físico. Falha do host derruba ambos                                                                                                                 | 1. Separar em hosts/VMs distintas. 2. PostgreSQL com *streaming replication* e *hot standby*. 3. Declarar RTO ≤ 15 min e RPO ≤ 1 min. 4. Documentar plano de continuidade manual (rádio + telefone) com simulado semestral                                           |
| **A5** | Proxy público vs `/health` — texto antigo do resumo (simp_bot_pan / HTML)                                          | O resumo de 2026-04/05 está **desatualizado**. Reconfirmar Nginx no servidor. O backend atual tem `/health` sem login.                                                                                | Conferir `panico.franca.sp.gov.br/api/health` no host; ajustar proxy só se ainda redirecionar                                                                                                                                                                       |
| **A6** | **Conformidade LGPD insuficiente** — agravada pelo acesso a dados reais do SIGS                                                                                                                                              | Risco de responsabilização administrativa, civil e pessoal                                                                                                                                            | Ver detalhamento em 6.4                                                                                                                                                                                                                                              |
| **A7** | `docs/ARQUITETURA.md` **do Bot_Pan retorna HTTP 404**, apesar de referenciado no README                                                                                                                                      | *Link rot*. Gestor ou auditor que clique verá erro, gerando impressão de projeto abandonado                                                                                                           | Criar o arquivo ou corrigir o caminho. **Esforço: 10 minutos.** Evita constrangimento em reunião                                                                                                                                                                     |




### 6.3 Riscos MÉDIOS — lacunas funcionais de domínio (Botão do Pânico)

Esta é a lista de recursos **esperados** em sistema de pânico municipal maduro. Constitui o **roadmap de diferenciação competitiva** do projeto.

#### A) Acionamento e disponibilidade


| Lacuna                              | Por que é crítica                                                                                                                      | Sugestão de implementação                                                                                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sem fallback por SMS / USSD**     | Vítima em área sem 4G ou sem crédito de dados **não consegue pedir socorro**. Em periferias e zona rural isso é a regra, não a exceção | Cascata de tentativas: `Push → HTTP → SMS → USSD`. Buscar convênio com operadoras para SMS de emergência gratuito                                               |
| **Acionamento discreto (já no app)** | Modo discreto, camuflagem e bolha disfarçada **já existem**. Faltam atalhos extras (volume 3× / shake).                               | Não tratar como lacuna total. Atalhos extras: ver roadmap **PEND-20260925-007**.                                                                                |
| **Sem botão físico BLE / wearable** | Paciente cardíaco em colapso não desbloqueia celular. Idoso com demência não opera aplicativo                                          | Pulseira ou chaveiro Bluetooth Low Energy com botão. Custo estimado: R$ 40 a R$ 80 por unidade. Roadmap, não bug.                                               |
| **Fila offline (já no app)**        | Rastro do pânico e da estação já enfileiram no AsyncStorage. **Não** é SQLCipher.                                                      | Criptografar a fila é melhoria; não reescrever o offline.                                                                                                       |
| **Sem *dead-man switch***           | Se o agressor destrói o celular após o acionamento, o sistema perde o rastro                                                           | *Heartbeat* periódico; interrupção abrupta dispara escalonamento automático                                                                                     |




#### B) Inteligência geoespacial aplicada à proteção


| Lacuna                                         | Sugestão                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sem geofencing de medida protetiva**         | Criar zona de exclusão em torno da vítima (residência, trabalho, escola dos filhos), conforme Lei nº 11.340/2006, art. 22, III. Se o agressor monitorado por tornozeleira ingressar na zona, dispara alerta **antes** do crime. **Isso é prevenção, não reação** |
| **Rastro durante o evento (já no app)**        | Sub-eventos GPS a cada **30 s** / 15 m. Pedido de 10 s aumenta bateria e volume; **proibido** poll de API paga.                                                                                                                                                   |




#### C) Cadeia de custódia e valor probatório


| Lacuna                                                  | Sugestão                                                                                                                                                                                           |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Áudio no acionamento (já no app)**                    | O VitaGuard já grava e envia áudio do pânico. Foto de cena é fluxo do SAMU. Melhoria: cadeia ICP/WORM (roadmap).                                                                                  |
| **Sem cadeia de custódia digital**                      | Aplicar *hash* SHA-256 + carimbo de tempo (*timestamp*) ICP-Brasil + log imutável (*append-only* / WORM). Isso converte o alerta em **prova admissível em juízo**                                  |
| **Sem trilha de auditoria de acesso a dados de vítima** | Exigência da LGPD, arts. 37 e 46. Registrar quem consultou o endereço da vítima, quando e com qual finalidade. **Proteção contra vazamento interno** — o vetor mais perigoso nesse tipo de sistema |




#### D) Confiabilidade operacional


| Lacuna                                       | Sugestão                                                                                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Sem tratamento de falso positivo / trote** | Janela de cancelamento de 5 segundos com PIN + **PIN de coação** (*duress PIN*): a pessoa digita senha falsa e o sistema **simula o cancelamento, mas escala silenciosamente** |
| **Sem classificação de risco no Modo Saúde** | Adotar Protocolo de Manchester ou escala de Cincinnati (para AVC), integrados ao protocolo de regulação médica do SAMU                                                         |
| **Sem SLO/SLA declarados**                   | Definir formalmente: disponibilidade ≥ 99,9%; latência de entrega do alerta p95 ≤ 5 s; RTO ≤ 15 min; RPO ≤ 1 min                                                               |
| **Cobertura e carga (parcial)**              | SAMU backend tem dezenas de `*.spec.ts`. Não há meta formal de 70% nem carga de 500 alertas. Isso é melhoria, não “zero teste”.                                                                   |




#### E) Conformidade, acessibilidade e interoperabilidade


| Lacuna                                                           | Base legal / norma | Sugestão                                                                                                              |
| ---------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| **RIPD** | LGPD, art. 38 | Minuta técnica em `docs/00-visao_geral/RIPD_MINUTA_BOTAO_PANICO_2026-09-25.md`. Protocolo formal fica com o encarregado. |
| **Encarregado (DPO)** | LGPD, art. 41 | O município já indica encarregado na política de cookies. Designar o serviço PROTEGE nesse processo. |
| **Acessibilidade (eMAG)** | eMAG / Lei 13.146 | Melhoria contínua das UIs; não bloqueia a homologação atual. |
| **Interoperabilidade SUS** | Portarias SAMU | Produção assistencial já no módulo `production/`; faturamento SUS é evolução. |

---

## 7. Matriz de maturidade (retificada)

Não usar a nota 2,0 da branch `main` do SAMU. Linha ativa `teste-sigs-samu-operacional`: domínio clínico e DevOps à frente. Bot_Pan: produto cidadão maduro em homologação. Gargalo da demo: mural/importação (**PEND-20260923-002**), não ausência de ponte.

## 8. Plano de ação (o que é real, não os 10 dias do webhook)

1. P0 higiene (README, `.ssh`, crt vazio, links).
2. Seed local sem senha no Git + troca no primeiro acesso.
3. Fechar mural SAMU.
4. RIPD protocolado (minuta já no repo).
5. Default branch + protection (Infra).

## 9. Roadmap 2026–2027

Ver `docs/05_progresso/pendencias/ROADMAP_PROTEGE_6_3.md` e **PEND-20260925-007**. Não religar Roads.

---

# PARTE II — ROTEIRO DE APRESENTAÇÃO INSTITUCIONAL

**Não ler a seção 6 em voz alta.**

## 10. Orientações

Público: gestores. Tom: um caminho cidadão → CRU, dois sistemas isolados, código no Gitness, OSRM, AuthZ municipal. Demo na branch `teste-sigs-samu-operacional` com flags ligadas.

## 11. Dezesseis slides (esqueleto)

1. Capa PROTEGE FRANCA  
2. Problema (192 e violência no mesmo município)  
3. Dois sistemas, um caminho  
4. Dual-mode Pânico / Saúde  
5. CRU TARM → REG → RO → viatura  
6. Isolamento e Privacy by Design  
7. SIGS sem recadastrar  
8. Senhas em tempo real  
9. Mapa próprio (OSRM) — sem vender R$ 48.600 sem billing  
10. Gitness e soberania  
11. Integração já construída (flags + M2M)  
12. O que a demo mostra hoje  
13. Próximos 90 dias (mural, RIPD, continuidade)  
14. Base legal (Maria da Penha, CFM, LGPD em alto nível)  
15. Pedido (manutenção da linha, não “projeto embrionário”)  
16. Encerramento  

## 12. Demo ao vivo

VitaGuard titular → evento no painel Safe Vida → importar no SAMU se a flag e o mural estiverem ok. Se o mural estiver vazio, não improvisar webhook.

## 13. Perguntas prováveis

- “Por que dois sistemas?” — isolamento de falha e de dado.  
- “E o `main` do GitHub do SAMU?” — scaffold; linha real é `teste-sigs-samu-operacional`.  
- “Google Maps?” — JavaScript na tela; Roads desligado; OSRM no servidor.

---

## Anexos

### A. Glossário

TARM, REG, RO, USB/USA, SSE, M2M, OSRM, SIGS, Senhas, RIPD.

### B. Base legal (referência)

Lei 13.709/2018; Lei 11.340/2006; Res. CFM 2.110/2014; portarias SAMU.

### C. Integração (não é webhook)

Contrato vigente: `docs/01_requisitos/rn_integracao_botpan_samu.md` no SAMU e `apps/backend/src/integrations/bot-pan/`. Flags no painel SAMU. Fail-closed.


