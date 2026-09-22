# Checklist de pendências atemporais

> **Convenções e instruções:** [`README.md`](README.md)  
> **Padrão de checklist:** skill `documente-o-plano` · **Alimentação:** skill `inserir-pendencia`

## Índice

| ID | Status | Módulo | Inserido em | Corrigido em | Título |
|----|--------|--------|-------------|--------------|--------|
| PEND-20260922-001 | [~] | mobile+backend+web | 2026-09-22 09:00 | — | Escala do cuidador por titular, com intervalo mínimo |
| PEND-20260922-002 | [~] | mobile | 2026-09-22 09:48 | — | Teclado virtual some ou cobre o campo de texto |
| PEND-20260922-003 | [~] | mobile+backend | 2026-09-22 09:48 | — | Contato e titular saúde buscam e inserem cuidador |

## Pendências

- [~] **PEND-20260922-001** Escala do cuidador por titular, com intervalo mínimo
  Módulo: `mobile+backend+web`
  Inserido em: `2026-09-22 09:00`
  Corrigido em: `—`
  Contexto: UAT 22/09 no VitaGuard 2.10 (login cuidador e aba SAMU ok; protocolos TARM 26092200013, 26092200021 e 26092200030 conferidos na mesa). O APK deixa incluir titular, mas a escala não diferencia o titular de cada horário e não permite CRUD do horário — nem de um titular, nem de vários. Cada dia da semana precisa de um botão Editar. Só entram titulares HEALTH já vinculados na aba Titulares. Horários idênticos não podem se sobrepor. Entre titulares diferentes é obrigatório um intervalo de transporte/descanso, com tempo mínimo na aba Config (default 10 min). A linha do intervalo usa outra cor. Exemplo de segunda-feira: manhã Claudia Marcia Barra 08:00–10:00; intervalo 10:00–11:00; manhã ricardodavid 11:00–12:00; tarde ricardodavid 12:00–16:00.
  Critério: na aba Escala, editar cada dia; atribuir e retirar titular já vinculado; gravar vários blocos no mesmo dia; rejeitar sobreposição e intervalo menor que o mínimo configurado; Config mostra o mínimo (default 10); linha de intervalo visualmente distinta.
  Evidência: relato do operador no UAT CO 22/09/2026 09:00. Código em 22/09: `PUT /caregivers/me/schedules/day`, intervalo em Config (`caregiverTransitGapMinutes`, default 10) e aba Escala com EDITAR. Fecha no aparelho com o APK 2.11.
  Refs: plano CO `docs/05_progresso/planos_ativos/contingencia_operadores_cuidador_chat-21_09_26-11_57.md` (CO2)
  <!-- glpi: plan_start="2026-09-22 09:00" plan_end="2026-10-10 18:00" -->

- [~] **PEND-20260922-002** Teclado virtual some ou cobre o campo de texto
  Módulo: `mobile`
  Inserido em: `2026-09-22 09:48`
  Corrigido em: `—`
  Contexto: VitaGuard 2.10. Algumas caixas de texto não abrem o teclado virtual, em especial ao sair do aplicativo e voltar, ou ao entrar de novo com outro usuário. Em outros campos o teclado abre por cima da linha e esconde o texto que está sendo digitado.
  Critério: depois de sair e reabrir o app, e depois de trocar de usuário, o foco num campo de texto abre o teclado; o campo permanece visível acima do teclado enquanto se digita.
  Evidência: relato do operador no UAT 22/09/2026 09:48. Código em 22/09: `softwareKeyboardLayoutMode: resize`, `AppTextInput` remonta ao voltar do segundo plano e o chat SAMU usa `automaticallyAdjustKeyboardInsets`. Fecha no aparelho com o APK 2.11.
  Refs: `apps/mobile` (TextInput / KeyboardAvoidingView)
  <!-- glpi: plan_start="2026-09-22 09:48" plan_end="2026-10-03 18:00" -->

- [~] **PEND-20260922-003** Contato e titular saúde buscam e inserem cuidador
  Módulo: `mobile+backend`
  Inserido em: `2026-09-22 09:48`
  Corrigido em: `—`
  Contexto: No VitaGuard, o perfil contato deve buscar e inserir cuidador para o usuário titular ao qual está ligado. O perfil usuário HEALTH, além de inserir contato, deve buscar e inserir cuidador para si. A busca tem nome opcional e uma ou mais linhas de dia da semana com horário opcional (início e fim em branco = qualquer intervalo naquele dia). Botão Adicionar dia inclui outra linha. Botão Procurar lista os cuidadores encontrados, agrupados por dia. Em cada linha: nome, horário disponível, Chat (abre conversa direta com o cuidador), Ligar (disca o telefone do cuidador) e Inserir. Inserir atribui o cuidador àquele horário na lista do titular, mas só efetiva depois do aceite digital do cuidador. A contratação formal presencial fica fora do aplicativo.
  Critério: contato busca e propõe cuidador para o titular; titular HEALTH faz o mesmo para si; busca por nome e por dia/horário (horário vazio lista o dia inteiro); lista mostra Chat, Ligar e Inserir; Inserir fica pendente até o cuidador aceitar no app; sem aceite, o vínculo não entra na escala como ativo.
  Evidência: relato do operador no UAT 22/09/2026 09:48. Código em 22/09: busca, chat direto, ligação e pedido de inserção com aceite digital. Fecha no aparelho com o APK 2.11. Exemplo de lista: segunda Ana Costa 12:00–16:00 e Eduardo Guimarães 12:00–18:00; terça João Santos (fake CO) 08:00–16:00 e Eduardo Guimarães 12:00–18:00.
  Refs: **PEND-20260922-001** (escala por titular). Plano CO `docs/05_progresso/planos_ativos/contingencia_operadores_cuidador_chat-21_09_26-11_57.md`
  <!-- glpi: plan_start="2026-09-22 09:48" plan_end="2026-10-10 18:00" -->

## Histórico (concluídas)

_Nenhuma ainda._
