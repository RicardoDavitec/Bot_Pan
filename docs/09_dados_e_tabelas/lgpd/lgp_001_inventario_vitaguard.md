---
id: LGP-001
tipo: inventario_lgpd
titulo: "Inventario VitaGuard Bot_Pan"
codigo: F1.S90.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: pessoal
---
# Inventario VitaGuard Bot_Pan

Inventário inicial a partir da minuta RIPD (25/09/2026). **Não** substitui o RIPD protocolado. Sem dados pessoais reais neste repositório.

## Inventário

| Tabela / sistema | Campo | Dado | Sensível? | Finalidade | Base legal | Retenção | Acesso |
|---|---|---|---|---|---|---|---|
| Evento PANIC | identidade, geo, áudio, contatos | Alerta de pânico | Sim (áudio/local) | Proteção da vida / política pública | A validar jurídico | A DEFINIR | Operador autenticado |
| Evento HEALTH | identidade, saúde declarada, geo, SIGS | Socorro saúde | Sim (saúde) | Atenção à saúde | A validar jurídico | A DEFINIR | Operador; SAMU via M2M |
| Painel operacional | mesmos dados do evento | Monitoramento | Sim | Atribuição legal do serviço | A validar jurídico | A DEFINIR | OPERADOR / ADMIN_MASTER |
| Contatos / vínculos | telefone, nome | Rede de apoio | Não (pessoal) | Notificação de alerta | Execução do serviço | A DEFINIR | Titular / operador |
| Integração SAMU | payloads M2M | Encaminhamento CRU | Pode ser | Regulação 192 | A DEFINIR | Conforme SAMU | Serviço SAMU |

## Pendências de decisão

| Item | Pergunta | Responsável (DPO ou gestor) |
|---|---|---|
| Base legal formal | Confirmar bases da minuta com jurídico | Encarregado / Administração |
| Trilha “quem leu endereço” | Implementar auditoria específica? | Produto + segurança |
| ICP/WORM | Cadeia de evidência no roadmap | PEND roadmap 25/09 |
| Retenção de áudio/geo | Prazo após encerramento do evento | Jurídico + operação |

Fonte: `docs/00_visao_geral/RIPD_MINUTA_BOTAO_PANICO_2026-09-25.md`.
