# Inventario UAT — absorver no plano de teste geral

> Criado: 18/11/2026 · Motivo: fechar linhas abertas so por UAT sem retorno, sem perder o roteiro.  
> Meta-pendencia: **PEND-20261118-004 `[x]`** (18/11/2026 09:40).  
> Plano criado: `../planos_ativos/teste_geral_homologacao-18_11_26-09_36.md` (Linha 12).  
> Checklist vivo: `../planos_ativos/anexos/TG_checklist_homologacao-18_11_26.md`. Este inventario fica historico.

## Itens a cobrir no plano futuro

| Origem | Code / tema | O que validar | Residuo ja em PEND |
|--------|-------------|---------------|--------------------|
| L3 Contingencia | F2.S43.P5 | UAT multiator RN-INT-05 (titular BOTH, contato, cuidador, ops, TARM) | Teclado: PEND-20260922-002 `[x]` |
| L4 Sala | F2.S54 | Janela OPEN/ACK/CLOSED; sala comum vs privada; integracao on/off | PEND-20260923-002 mural; demais 001–012 em grande parte `[x]` |
| L5 Perfis | F2.S67.P1 | Cadastro multiperfil + CRU/TARM prefixos; convite; SOS para mim/titular | S65 fora (PEND-20261118-001) |
| L8 Demo estendida | F4.S20+ | Roteiro 11 itens (painel, chat, camuflagem no ciclo) — alinhavel a aceite N2 | — |
| L9 PWA | F4.S1 | Checklist triplo iPhone/Android PWA + regressao APK; go/no-go | PEND-20261104-001 mapa; cuidador = PEND-20261118-003 |
| L11 Niveis | F4.S40 | Homolog N1–N4 + graca downgrade + RN-045 | — |
| Transversal | OEM alarme | Contato com app morto (Xiaomi) | PEND-20261015-002 |
| Transversal | SMS contato | Resposta SMS ao alerta | PEND-20261015-001 |

## Ordem sugerida no plano de teste (rascunho)

1. Smoke N1/N2 (apos F2.S140–S142)  
2. Demo estendida / chat+painel (ex-L8)  
3. PWA F4.S1 sem cuidador browser  
4. Multiperfil + CRU (ex-S67)  
5. Contingencia multiator (ex-S43.P5) se SAMU flags on  
6. Mural SAMU (PEND-20260923-002) como gate N4  

## Regra

Ao criar o plano de teste geral com `documente-o-plano`, cada linha desta tabela vira S/P ou checkbox de anexo; este inventario pode ir para `legados/` ou virar anexo do novo plano.
