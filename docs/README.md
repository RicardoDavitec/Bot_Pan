<<<<<<< HEAD
# Índice geral de documentação — Bot_Pan

## Objetivo
Centralizar a documentação do projeto em camadas claras, com acesso rápido para desenvolvimento, operação e acompanhamento.

## Seções principais
- [Descrição funcional do sistema — módulos e interações (2026-05-20)](DESCRICAO_FUNCIONAL_SISTEMA_2026-05-20.md)
- [Mapa do projeto](MAPA_DO_PROJETO.md)
- [Resumo executivo](RESUMO_EXECUTIVO.md)
- [Arquitetura](ARQUITETURA.md)
- [Estrutura do projeto](ESTRUTURA_PROJETO.md)
- [Cronograma](CRONOGRAMA.md)
- [Decisões](DECISOES.md)
- [Checklist](CHECKLIST.md)
- [Checklist dia a dia](CHECKLIST_DIA_A_DIA.md)
- [Estrutura documental humana + IA](05-gestao-projeto/geral/ESTRUTURA_DOCUMENTAL_HUMANA_IA.md)
- [Candidato de release 2026-04-09](05-gestao-projeto/geral/CANDIDATO_RELEASE_2026-04-09.md)
- [Lições aprendidas 2026-04-09](05-gestao-projeto/geral/LICOES_APRENDIDAS_2026-04-09.md)
- [Sessão 2026-04-09 — release candidate](05-gestao-projeto/geral/SESSAO_2026-04-09_RELEASE_CANDIDATE.md)
- [Infraestrutura e migração](05-gestao-projeto/infra/README.md)
- [Plano paralelo sem dependência da Infra](05-gestao-projeto/geral/PLANO_PARALELO_SEM_INFRA.md)
- [Troubleshooting](06-guias-rapidos/TROUBLESHOOTING.md)
- [Contrato da API do backend](05-gestao-projeto/geral/CONTRATO_API_BACKEND.md)
- [Mock de atendimento de emergência em saúde](05-gestao-projeto/geral/PLANO_MOCK_ATENDIMENTO_EMERGENCIA_SAUDE.md)
- [Proposta de interface — modos Pânico e Emergência no mobile](05-gestao-projeto/geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md)
- [Escopo consolidado da plataforma](05-gestao-projeto/geral/ESCOPO_CONSOLIDADO_PLATAFORMA_EMERGENCIA_SAUDE.md)
- [Guia de leitura rápida](06-guias-rapidos/GUIA_LEITURA_RAPIDA.md)
- [Quick start](06-guias-rapidos/QUICK_START.md)
- [Troubleshooting](06-guias-rapidos/TROUBLESHOOTING.md)
- [Plano de retomada do deploy](05-gestao-projeto/infra/PLANO_RETOMADA_DEPLOY.md)
- [Pontos para discutir com a Infra](05-gestao-projeto/infra/PONTOS_PARA_DISCUTIR_COM_INFRA.md)
- [Camada de orientação para IA](ia/README.md)
- [Comprovação do DNS público](03-compilacao/problemas-e-solucoes/TENTATIVA_2026-04-07_COMPROVACAO_DNS_PUBLICO_172_21_28_255.md)
- [Diagnóstico de alternância do DNS/proxy](03-compilacao/problemas-e-solucoes/TENTATIVA_2026-04-07_ALTERNANCIA_DNS_PROXY_ROUBO_ACESSO.md)

## Estrutura sugerida
- 01-arquitetura
- 03-compilacao
- 05-gestao-projeto
- 06-guias-rapidos
- 08-setup
- 09-visao-e-escopo
- 10-imagens
- ia

## Estrutura física criada
- [01-arquitetura](01-arquitetura/README.md)
- [03-compilacao](03-compilacao/README.md)
- [05-gestao-projeto](05-gestao-projeto/README.md)
- [06-guias-rapidos](06-guias-rapidos/README.md)
- [08-setup](08-setup/README.md)
- [09-visao-e-escopo](09-visao-e-escopo/README.md)
- [10-imagens](10-imagens/README.md)

## Regra
A documentação deve ajudar a executar, acompanhar e recuperar o projeto sem depender de memória informal.

## Ordem de uso recomendada
1. Resumo executivo
2. Visão e escopo
3. Arquitetura
4. Cronograma
5. Checklist
6. Guia de leitura rápida
7. Plano paralelo sem dependência da Infra
8. Infraestrutura e migração
9. Problemas e soluções
=======
# Documentação do produto (esqueleto PMF)

Convenção de pastas (underscores, sem acentos nos nomes):

| # | Pasta | Uso |
|---|-------|-----|
| 00 | `00_visao_geral` | Visão, objetivos, stakeholders |
| 01 | `01_requisitos` | Requisitos e regras |
| 02 | `02_arquitetura` | Arquitetura |
| 03 | `03_implementacao` | Como construir / compilar |
| 04 | `04_operacao` | Como operar / publicar |
| 05 | `05_progresso` | Plano S/P, sessões, checklists |
| 06 | `06_glpi` | Gestão GLPI (Ticket / Project / ProjectTask) |
| 07 | `07_doc_academica` | Produção acadêmica |
| 08 | `08_imagens` | Figuras e diagramas |
| 09 | `09_dados_e_tabelas` | Dados de referência |

**Nota:** em repositórios antigos (ex.: samu-operacional) o GLPI viveu em `docs/00-GLPI`. No kit fonte a identidade numérica `00` é da visão geral; GLPI é **`06_glpi`**.

**Integração GLPI:** comece por [`06_glpi/MANUAL_INTEGRACAO_GLPI.md`](06_glpi/MANUAL_INTEGRACAO_GLPI.md) (também no [`README.md`](../README.md) da raiz / página de rosto no Gitness).
>>>>>>> api-vscode-glpi/main
