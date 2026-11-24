# Plano: Teste geral e homologacao (absorve UAT sem retorno)

> Criado: 18/11/2026 09:36 · Modulos: `geral` + `backend` + `web` + `mobile` · Arquivo: `teste_geral_homologacao-18_11_26-09_36.md`
> **Linha 12 — concorrente explicita** (decisao PO 18/11/2026; fecha **PEND-20261118-004**).
> Inventario origem: [`../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`](../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md)
> Checklist detalhado: [`anexos/TG_checklist_homologacao-18_11_26.md`](./anexos/TG_checklist_homologacao-18_11_26.md)
> **Nao** substitui a linha vigente (Auditoria) nem a Linha 11 (niveis); consome aceite N1–N4 e PWA.

## Objetivo

Um unico plano de teste/homologacao que absorve roteiros UAT orfaos (L3/L4/L5), homolog PWA (L9 **F4.S1**), demo estendida (L8), smoke por nivel (L11) e gates transversais (OEM/SMS/mural), sem reabrir linhas arquivadas como checklist de entrega.

## Relacao com outras linhas

| Linha | Papel |
|-------|--------|
| 1 Auditoria | Continua vigente; manuais F1.S1 fora deste plano |
| 6 OEM | Xiaomi permanece **PEND-20261015-002**; so gate/referencia aqui |
| 8 Demo estendida | Roteiro 11 itens entra em **F4.S51**; L8 pode encerrar apos aceite aqui |
| 9 PWA | **F4.S1** absorvida por **F4.S50** (sem cuidador browser; **PEND-20261118-003**) |
| 11 Niveis | Smoke N1/N2 exige F2.S140–S142; homolog N1–N4 alinha a F4.S40 |
| 12 (esta) | Plano de teste geral |

## Fora de escopo

- Implementar features novas (so validar o que ja existe / o que L11 entregar)
- Cuidador na PWA (**PEND-20261118-003**)
- Distribuicao controlada APK (**PEND-20261118-001**)
- Inventar RNs; gaps viram PEND ou manuais

## Organograma

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F1.S120 | Contrato: inventario → checklist TG | [x] | 2026-11-18 09:36 | 2026-11-18 12:00 |
| F1.S120.P1 | Anexo TG + indice planos + fechar PEND-004 | [x] | 2026-11-18 09:36 | 2026-11-18 11:00 |
| F1.S120.P2 | Marcar L9 F4.S1 como absorvida; apontar L8 | [x] | 2026-11-18 11:00 | 2026-11-18 12:00 |
| F3.S30 | Prep smoke N1/N2 (pos L11 backend/clients) | [ ] | 2026-11-28 09:00 | 2026-12-01 18:00 |
| F3.S30.P1 | Roteiro smoke interno por nivel (anexo TG) | [ ] | 2026-11-28 09:00 | 2026-11-28 18:00 |
| F3.S30.P2 | Dry-run N1 e N2 em homolog (sem plateia) | [ ] | 2026-12-01 09:00 | 2026-12-01 18:00 |
| F4.S50 | Homolog PWA (ex-F4.S1 L9) | [ ] | 2026-12-02 09:00 | 2026-12-03 18:00 |
| F4.S50.P1 | Checklist triplo iPhone/Android PWA + regressao APK | [ ] | 2026-12-02 09:00 | 2026-12-02 18:00 |
| F4.S50.P2 | Manuais iOS/PWA + go/no-go parcial PWA | [ ] | 2026-12-03 09:00 | 2026-12-03 18:00 |
| F4.S51 | Demo estendida / chat+painel (ex-L8) | [ ] | 2026-12-04 09:00 | 2026-12-05 18:00 |
| F4.S51.P1 | Roteiro 11 itens (alinhavel aceite N2) | [ ] | 2026-12-04 09:00 | 2026-12-05 12:00 |
| F4.S51.P2 | Registrar Passou/Falhou no anexo TG | [ ] | 2026-12-05 13:00 | 2026-12-05 18:00 |
| F4.S52 | Multiperfil + contingencia multiator | [ ] | 2026-12-08 09:00 | 2026-12-10 18:00 |
| F4.S52.P1 | Cadastro multiperfil + CRU/TARM (ex-S67) | [ ] | 2026-12-08 09:00 | 2026-12-08 18:00 |
| F4.S52.P2 | UAT multiator RN-INT-05 se SAMU on (ex-S43.P5) | [ ] | 2026-12-09 09:00 | 2026-12-10 18:00 |
| F4.S53 | Gates N4 / transversais | [ ] | 2026-12-11 09:00 | 2026-12-12 18:00 |
| F4.S53.P1 | Mural SAMU (**PEND-20260923-002**) como gate N4 | [ ] | 2026-12-11 09:00 | 2026-12-11 18:00 |
| F4.S53.P2 | SMS contato + OEM Xiaomi (refs PEND-001/002) | [ ] | 2026-12-12 09:00 | 2026-12-12 18:00 |
| F4.S54 | Aceite consolidado PO | [ ] | 2026-12-15 09:00 | 2026-12-15 18:00 |
| F4.S54.P1 | Checklist TG completo Passou ou lista gaps | [ ] | 2026-12-15 09:00 | 2026-12-15 12:00 |
| F4.S54.P2 | Decisao go/no-go + encerrar L8/L9 se aplicavel | [ ] | 2026-12-15 13:00 | 2026-12-15 18:00 |

## Fases e tarefas

### F1.S120 — Contrato

- [x] **F1.S120** Inventario vira checklist TG
  - inicio: 2026-11-18 09:36
  - fim: 2026-11-18 12:00
  - inicio_real: 2026-11-18 09:36
  - fim_real: 2026-11-18 09:42
  - [x] **F1.S120.P1** Anexo + indice + PEND-004
    - inicio: 2026-11-18 09:36
    - fim: 2026-11-18 11:00
    - inicio_real: 2026-11-18 09:36
    - fim_real: 2026-11-18 09:40
  - [x] **F1.S120.P2** Absorver F4.S1 L9; apontar L8
    - inicio: 2026-11-18 11:00
    - fim: 2026-11-18 12:00
    - inicio_real: 2026-11-18 09:40
    - fim_real: 2026-11-18 09:42

### F3.S30 — Prep smoke

- [ ] **F3.S30** Smoke N1/N2 (L11 F2.S140–S142 + F3.S20 `[x]` 24/11)
  - inicio: 2026-11-28 09:00
  - fim: 2026-12-01 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F3.S30.P1** Roteiro smoke
    - inicio: 2026-11-28 09:00
    - fim: 2026-11-28 18:00
    - inicio_real:
    - fim_real:
  - [ ] **F3.S30.P2** Dry-run N1/N2
    - inicio: 2026-12-01 09:00
    - fim: 2026-12-01 18:00
    - inicio_real:
    - fim_real:

### F4.S50 — PWA (ex-F4.S1)

- [ ] **F4.S50** Homolog PWA
  Sem exigir cuidador browser. Fonte: anexo PWA matriz + secao TG.
  - inicio: 2026-12-02 09:00
  - fim: 2026-12-03 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F4.S50.P1** Checklist triplo
    - inicio: 2026-12-02 09:00
    - fim: 2026-12-02 18:00
    - inicio_real:
    - fim_real:
  - [ ] **F4.S50.P2** Manuais + go/no-go parcial
    - inicio: 2026-12-03 09:00
    - fim: 2026-12-03 18:00
    - inicio_real:
    - fim_real:

### F4.S51 — Demo estendida

- [ ] **F4.S51** Chat+painel / demo estendida
  - inicio: 2026-12-04 09:00
  - fim: 2026-12-05 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F4.S51.P1** Roteiro 11 itens
    - inicio: 2026-12-04 09:00
    - fim: 2026-12-05 12:00
    - inicio_real:
    - fim_real:
  - [ ] **F4.S51.P2** Registrar resultado
    - inicio: 2026-12-05 13:00
    - fim: 2026-12-05 18:00
    - inicio_real:
    - fim_real:

### F4.S52 — Multiperfil + multiator

- [ ] **F4.S52** Multiperfil e contingencia
  - inicio: 2026-12-08 09:00
  - fim: 2026-12-10 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F4.S52.P1** Multiperfil + CRU
    - inicio: 2026-12-08 09:00
    - fim: 2026-12-08 18:00
    - inicio_real:
    - fim_real:
  - [ ] **F4.S52.P2** Multiator (se SAMU on)
    - inicio: 2026-12-09 09:00
    - fim: 2026-12-10 18:00
    - inicio_real:
    - fim_real:

### F4.S53 — Gates transversais

- [ ] **F4.S53** N4 / SMS / OEM
  - inicio: 2026-12-11 09:00
  - fim: 2026-12-12 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F4.S53.P1** Mural SAMU
    - inicio: 2026-12-11 09:00
    - fim: 2026-12-11 18:00
    - inicio_real:
    - fim_real:
  - [ ] **F4.S53.P2** SMS + OEM refs
    - inicio: 2026-12-12 09:00
    - fim: 2026-12-12 18:00
    - inicio_real:
    - fim_real:

### F4.S54 — Aceite

- [ ] **F4.S54** Aceite consolidado PO
  - inicio: 2026-12-15 09:00
  - fim: 2026-12-15 18:00
  - inicio_real:
  - fim_real:
  - [ ] **F4.S54.P1** Checklist TG
    - inicio: 2026-12-15 09:00
    - fim: 2026-12-15 12:00
    - inicio_real:
    - fim_real:
  - [ ] **F4.S54.P2** Go/no-go + arquivo L8/L9
    - inicio: 2026-12-15 13:00
    - fim: 2026-12-15 18:00
    - inicio_real:
    - fim_real:

## Proximo passo

1. Homolog L12: **F3.S30** smoke N1/N2 — L11 **F3.S20 `[x]`** (24/11); precondicao F2.S140–S142 ja cumprida.
2. PWA **F4.S50** pode antecipar se aparelhos estiverem prontos; L11 **F4.S40** homolog PO em paralelo.
