# Anexo — Roteiro reteste N1–N4 (APK + PWA)

> Plano: [`../niveis_abrangencia_capabilities-18_11_26-08_46.md`](../niveis_abrangencia_capabilities-18_11_26-08_46.md) · Matriz: [`NA_matriz_capabilities-18_11_26.md`](NA_matriz_capabilities-18_11_26.md)  
> Code: **F3.S20.P2** · Criado: 23/11/2026 · Atualizado: 23/11/2026 14:32  
> Janela: upload Play bloqueado até **2026-11-25 14:07:38 UTC** (11:07 BRT)

## Como usar

1. ADMIN_MASTER no painel → **Configurações** → definir nível N1…N4 (N1 exige ciência do risco).
2. Ctrl+F5 no painel; relogar no **APK** e na **PWA** (capabilities no boot/login).
3. Para cada linha: `[x]` OK · `[!]` achado · `[ ]` pendente.
4. Achado → **PEND** em [`CHECKLIST_PENDENCIAS.md`](../../pendencias/CHECKLIST_PENDENCIAS.md).

---

## N1 — Simplório

| # | Superfície | Passo | Esperado | Resultado | Achado / PEND |
|---|------------|-------|----------|-----------|---------------|
| N1.1 | Painel | Menus mínimos | Visíveis | [x] | |
| N1.2 | Painel | Dashboard / pendentes / relatórios / cuidadores / SAMU | Ausentes | [x] | (coberto no bloco OK até N2.2) |
| N1.3 | Painel | Gestão de Releases | Visível | [x] | |
| N1.4 | Painel | Aviso N1 | Presente | [x] | |
| N1.5 | APK | Pânico + camuflagem | Presentes | [x] | |
| N1.6 | APK | Aba chat ausente; preferências de sala | Ausente **e** prefs iguais à camuflagem (ocultas/forçadas off) | [~] | Corrigido em código **PEND-20261123-001** (revalidar UAT) |
| N1.7 | APK | Health / cuidador / SIGS | Ausente | [x] | |
| N1.8 | APK | SAMU | Ausente | [x] | |
| N1.9–N1.12 | APK/PWA | Demais N1 | OK (relato: N1.7 até N2.2 OK) | [x] | |

---

## N2 — Simples

| # | Superfície | Passo | Esperado | Resultado | Achado / PEND |
|---|------------|-------|----------|-----------|---------------|
| N2.1 | Painel | Dashboard + pendentes | Visíveis | [x] | |
| N2.2 | Painel | Relatórios / cuidadores / SAMU | Ausentes | [x] | |
| N2.3 | APK | Sala de chat (pânico, saúde, ambos) | Disponível | [~] | Corrigido: aba Chat por `caps.chat` (**PEND-20261123-002**; revalidar UAT) |
| N2.4 | APK | Health / cuidador | Ausente | [x] | |
| N2.5 | APK | SAMU | Ausente | [x] | |
| N2.6 | PWA | Salas com contatos e com painel | Disponíveis (N2) | [~] | Corrigido dual Portal Pânico/SAMU (**PEND-20261123-002**; revalidar UAT) |
| N2.7 | Painel | Aprovar pendente | OK | [x] | |

---

## N3 — Pânico & Saúde

| # | Superfície | Passo | Esperado | Resultado | Achado / PEND |
|---|------------|-------|----------|-----------|---------------|
| N3.geral | APK/PWA | Sala com portal Botão do Pânico, contatos e cuidadores | Disponível (chat≥N2) | [~] | Mesma correção dual portal (**PEND-20261123-002**; revalidar UAT) |
| N3.1–N3.5 | — | Demais itens N3 (health, menus, SAMU off) | OK | [x] | Relato: demais itens N3 OK |

---

## N4 — + SAMU

| # | Resultado | Achado / PEND |
|---|-----------|---------------|
| N4.1–N4.6 | [x] | OK |

---

## Downgrade com graça

| # | Resultado | Achado / PEND |
|---|-----------|---------------|
| G.1–G.5 | [ ] | Ainda não executado nesta sessão |

---

## Achados (sessão 23/11/2026)

| Data/hora | Nível | Item # | Superfície | Descrição | → PEND |
|-----------|-------|--------|------------|-----------|--------|
| 2026-11-23 14:18 | N1 | N1.6 | APK | Prefs de sala ainda editáveis com `chat=false` | **PEND-20261123-001** |
| 2026-11-23 14:18 | N2+ | N2.3 / N2.6 / N3.geral | APK+PWA | Sala de comunicação indisponível com titular/contato/cuidador/portal | **PEND-20261123-002** |
| 2026-11-23 14:57 | N1–N4 | N1.6 / N2.3 / N2.6 / N3 | APK+PWA+portal | Fix: prefs gated por `chat`/camuflagem; aba Chat = `chat\|\|samu`; dual Portal Pânico (≥N2) / Portal SAMU (N4) | PENDs **001/002** [x] |

## Encerramento F3.S20.P2

- [x] N1 executado (1 achado)
- [x] N2 executado (achados de sala)
- [x] N3 executado (sala; demais OK)
- [x] N4 executado OK
- [ ] Graça G.1–G.5
- [x] PENDs indexados e corrigidos em código (001, 002) — revalidar UAT 24/11
- [ ] Marcar F3.S20.P2 `[x]` após reteste + graça (ou fechar parcial se PO aceitar)
