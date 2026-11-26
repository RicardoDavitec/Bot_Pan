# Anexo — Matriz de capabilities (N1–N4)

> Plano: `../niveis_abrangencia_capabilities-18_11_26-08_46.md` · Spec: `../../../02_arquitetura/arq_003_niveis_abrangencia_capabilities.md`  
> Criado: 18/11/2026 · Prefixo anexo: `NA_`

## Matriz (UI esconde + API bloqueia)

| Capability | N1 Simplório | N2 Simples | N3 Pânico & Saúde | N4 + SAMU |
|---|---|---|---|---|
| `panic` | sim | sim | sim | sim |
| `camouflage` | sim | sim | sim | sim |
| `chat` (sala VitaGuard, interativo) | não | sim | sim | sim |
| `health` (HEALTH, cuidador, SIGS) | não | não | sim | sim |
| `portal.minimal` (usuários, logs, config) | sim | sim | sim | sim |
| `portal.activeManagement` (fila, mural, ops) | não* | sim | sim | sim |
| `portal.full` (gestão completa Safe Vida) | não | parcial** | sim | sim |
| `samu` (SOS / chat CRU / tel:192) | não | não | não | sim ∧ fail-closed |

\*N1: portal ativo sem operador em tempo integral; autoaprovação sugerida.  
\*\*N2: gestão ativa (aprovação, acompanhamento), sem módulos só de saúde/SIGS.

## Regras transversais (qualquer nível)

| Regra | Efeito |
|---|---|
| RN-003 / RN-045 / RN-BP-30 | Em `CAMOUFLAGE`, chat do **titular** default off + ciência no opt-in |
| RN-033 | Push de leitura disfarçado só no titular |
| RN-044 | Respondentes veem selo de camuflagem |
| RN-001 (doc) / RN-BP-02 | Sem capabilities SAMU → esconde SOS/chat/192 mesmo em N4 |
| Flavors | **Proibido** APK por nível |

## Downgrade com graça

1. Grava novo `coverageLevel` + audit.
2. Capabilities removidas → `false` para **novos** usos.
3. Eventos/chats em estados ativos das RNs (ex.: OPEN / ACKNOWLEDGED / IN_PROGRESS) **seguem** até encerrar.
4. Contas e dados incompatíveis **não** são apagados; novo uso bloqueado.
5. Sair de N4 ≡ fail-closed SAMU local.

## Checklist de homologação (F4)

Ver plano principal F4.S40.
