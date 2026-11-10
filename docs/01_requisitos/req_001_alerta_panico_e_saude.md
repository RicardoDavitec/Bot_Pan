---
id: REQ-001
tipo: requisito
titulo: "Alerta de panico e socorro de saude"
codigo: F1.S90.P1
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# Alerta de panico e socorro de saude

## Descrição

O titular autenticado deve poder disparar alerta **PANIC** ou **HEALTH** conforme o perfil/serviço aprovado no cadastro, com localização, rastro GPS enquanto o evento estiver aberto, áudio de acionamento e notificação aos contatos vinculados; o painel deve exibir o evento ao vivo.

## Critérios de aceite

- [ ] Evento `PANIC` ≠ `HEALTH` (modos distintos — RN-BP-03)
- [ ] Cadastro é fonte da verdade do modo do titular (RN-BP-04)
- [ ] Contatos com vínculo ativo recebem push/SMS conforme política vigente
- [ ] Rastro periódico (~30 s) enquanto evento aberto, sem API paga em poll
- [ ] Áudio de emergência associado ao acionamento (comportamento atual do produto)

## Rastreabilidade

- Regras de negócio: RN-BP-03, RN-BP-04 (arquivo legado); RN-001 / RN-002 neste padrão
- Tarefas: planos em `05_progresso/planos_ativos/` (Auditoria, PWA, etc.)
- Fonte: `Regras_de_negocio_botao_do_panico.md`, `DESCRICAO_FUNCIONAL_SISTEMA_2026-05-20.md`
