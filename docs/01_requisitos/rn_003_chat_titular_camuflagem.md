---
id: RN-003
tipo: regra_negocio
titulo: "Chat do titular em modo camuflado (default desligado)"
codigo: F1.S110.P1
status: aprovado
versao: 1.0.0
data: 2026-11-18
autor: Ricardo
classificacao: interno
---
# Chat do titular em modo camuflado (default desligado)

## Enunciado

Quando o evento de pânico é acionado com `triggerMode = CAMOUFLAGE`, o **usuário principal (titular)** não participa do chat da sala **por padrão**: a UI não oferece entrada de conversa e a API recusa join/post do titular naquele evento enquanto o opt-in estiver desligado.

Contatos, cuidadores e operadores **permanecem** na sala (quando o nível de abrangência e as chaves de sala permitirem) e continuam obrigados a ver o selo de camuflagem (**RN-044** / domínio **RN-044**).

O titular pode **ligar** “permitir chat mesmo em camuflagem” somente após **ciência explícita do risco de exposição** (texto versionado + timestamp auditado). Default do produto = chat desligado. O disfarce de notificações no aparelho do titular (**RN-033**) permanece válido independentemente do opt-in.

Esta regra é **transversal** aos níveis de abrangência N1–N4: em N1 não há chat no tenant; a partir de N2 o chat existe, mas em camuflagem o titular segue com default off.

## Fonte

- Decisão PO 18/11/2026 (brainstorming níveis de abrangência; opção C — default off + aviso de risco).
- Espelho de domínio: **RN-045** em `DOMINIO_REGRAS_NEGOCIO.md`.
- Espelho de produto: **RN-BP-30** em `Regras_de_negocio_botao_do_panico.md`.
- Spec: `docs/02_arquitetura/arq_003_niveis_abrangencia_capabilities.md`.

## Exceções

- Eventos `DEFAULT` ou `HEALTH`: não aplica (chat do titular segue RN-035 / RN-036 e o teto de capabilities do tenant).
- Contatos, cuidadores e operadores: não são bloqueados por esta regra.
- Opt-in ativo e auditado no evento (ou preferência de dispositivo, se implementada com o mesmo aviso): titular pode escrever na sala enquanto o evento camuflado permanecer aberto e o nível permitir chat.
