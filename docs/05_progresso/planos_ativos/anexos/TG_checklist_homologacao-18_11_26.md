# Anexo — Checklist homologacao teste geral (TG)

> Plano: `../teste_geral_homologacao-18_11_26-09_36.md` · Origem: `../../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`  
> Criado: 18/11/2026 · Prefixo anexo: `TG_`

## Ordem de execucao

1. Smoke N1/N2 (apos L11 F2.S140–S142) — **F3.S30**
2. Demo estendida / chat+painel — **F4.S51**
3. PWA (ex-F4.S1) sem cuidador browser — **F4.S50**
4. Multiperfil + CRU — **F4.S52.P1**
5. Contingencia multiator (se SAMU on) — **F4.S52.P2**
6. Mural SAMU / gates N4 — **F4.S53**

## Inventario → checkboxes

| Origem | Tema | Code TG | Passou | Notas |
|--------|------|---------|:------:|-------|
| L11 | Smoke N1 (portal minimo, sem chat) | F3.S30 | [ ] | Dependencia F2.S140–S142 |
| L11 | Smoke N2 (chat + gestao ativa) | F3.S30 | [ ] | |
| L11 | Homolog N3/N4 + graca + RN-045 | F4.S40 (L11) / F4.S53 | [ ] | Coordenar com Linha 11 |
| L8 | Demo estendida 11 itens | F4.S51 | [ ] | Plano L8 permanece ate F4.S54.P2 |
| L9 | PWA checklist triplo (anexo PWA §§3+6) | F4.S50.P1 | [ ] | Sem cuidador browser |
| L9 | Manuais iOS/PWA + go/no-go | F4.S50.P2 | [ ] | |
| L5 | Multiperfil + CRU/TARM / convite / SOS | F4.S52.P1 | [ ] | S65 fora (PEND-20261118-001) |
| L4 | Janela OPEN/ACK/CLOSED; salas | F4.S51 / F4.S52 | [ ] | Mural = PEND-20260923-002 |
| L3 | UAT multiator RN-INT-05 | F4.S52.P2 | [ ] | So se SAMU flags on |
| Transversal | Mural SAMU | F4.S53.P1 | [ ] | PEND-20260923-002 |
| Transversal | SMS resposta contato | F4.S53.P2 | [ ] | PEND-20261015-001 |
| Transversal | OEM Xiaomi app morto | F4.S53.P2 | [ ] | PEND-20261015-002 |

## PWA — checklist triplo (resumo)

Fonte completa: `PWA_matriz_roteamento_aceitacao-28_10_26.md` §§3 e 6.

- [ ] Portal UA Android → download APK
- [ ] Portal UA iPhone → CTA PWA + ciencia
- [ ] iPhone atalho Safari / standalone
- [ ] Titular PWA dispara; contato reconhece; titular encerra
- [ ] GPS/mic negados ainda disparam com aviso
- [ ] Android APK regressao download/login
- [ ] Android PWA smoke Chrome
- [ ] Itens visuais 10–13 (home, barra, contagem 3 s, admin)
- [ ] **Nao** exigir cuidador browser (**PEND-20261118-003**)

## Smoke N1/N2 (rascunho ate F3.S30.P1)

| Nivel | Esperado API/UI | Falha se |
|------:|-----------------|----------|
| N1 | panic+camuflagem; chat/health/samu off; aviso N1 | chat ou health liberados |
| N2 | +chat +portal.activeManagement; health/samu off | health ou samu liberados |
| Downgrade | OPEN segue; novo uso bloqueado | apaga dados ou corta OPEN |

## Residuos que nao fecham neste plano

| PEND | Motivo |
|------|--------|
| PEND-20261118-001 | Feature (distribuicao APK), nao UAT |
| PEND-20261118-002 | Runbook flags/rollback |
| PEND-20261118-003 | Cuidador PWA pos-MVP |
| PEND-20261015-001/002 | Gates referenciados; correcao continua na PEND |
| PEND-20260923-002 | Gate N4; implementacao na PEND |
