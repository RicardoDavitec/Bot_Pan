---
id: GLO-001
tipo: glossario
titulo: "Glossario Bot_Pan VitaGuard"
codigo: F1.S90.P1
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: publico
---
# Glossario Bot_Pan VitaGuard

## Termos

| Termo ou sigla | Significado | Contexto de uso |
|---|---|---|
| VitaGuard | Nome do produto / pacote Android | App e branding |
| Bot_Pan | Repositório / serviço Botão do Pânico | Docs e GLPI |
| PANIC | Modo / tipo de evento de pânico (Safe Vida) | Cadastro e eventos |
| HEALTH | Modo / tipo de evento de saúde | Cadastro e eventos |
| Titular | Conta que aciona alerta; paciente na CRU | Perfis |
| Contato | Quem recebe alerta; `contact=true` | Perfis |
| Cuidador | Perfil de apoio a titulares HEALTH | CaregiverProfile |
| Fail-closed | Esconder integração se SAMU indisponível | UI / flags |
| M2M | Machine-to-machine (`client_credentials`) | API SAMU ↔ Bot_Pan |
| SIGS | Cadastro saúde (SQL Server); só via SAMU | Integração |
| OSRM | Motor de matching/rota self-host | Rastro na gravação |
| PWA | Progressive Web App paliativa | Vertente iOS/browser |
| SSE | Server-Sent Events do painel | Eventos ao vivo |

Fonte: RN-BP e mapa do projeto; detalhe de perfis em `Regras_de_negocio_botao_do_panico.md`.
