# Fontes — cuidador 0.1.0-homologacao

Não publique este arquivo.

| # | Afirmação | Fonte | Situação |
|---|-----------|-------|----------|
| 1 | Cuidador aciona saúde ou pânico em nome do titular; o evento é do titular e grava quem apertou | RN-006 revisada; `CaregiverTriggerAlert.tsx` onBehalfOfUserId | OK |
| 2 | O histórico mostra só HEALTH, salvo se também for contato ativo | RN-037 | OK |
| 3 | Sem CPF e sem e-mail no que o cuidador recebe | RN-038 | OK |
| 4 | Escala semanal e vínculo pela administração | `(caregiver)/index.tsx` e `schedule.tsx` | OK |
| 5 | Sala lista Saúde e Pânico | `CommunicationDesk.tsx` | OK |
| 6 | Portal SAMU na área do cuidador | `(caregiver)/samu.tsx` | OK |
| 7 | Modo cuidador na PWA não existe | PEND-20261118-003 | OK |
| 8 | Conduta U1–U14 | anexo F1.S1, aprovado pelo PO em 26/11 | OK |
