---
id: GUI-116
tipo: guia
titulo: "Linhagem Bot_Pan, SAMU e SIGS"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---

# Linhagem — Bot_Pan ↔ SAMU ↔ SIGS

## Fluxos

| Origem | Destino | Dados | Mecanismo | Notas |
|---|---|---|---|---|
| APK / PWA | `PanicEvent` (+ trail, áudio) | geo, áudio, tipo PANIC/HEALTH | API autenticada | Tabela dona no Postgres Bot_Pan |
| Bot_Pan | Contatos | push/SMS | Expo/FCM, Twilio | Sem copiar banco SAMU |
| Bot_Pan | SAMU Operacional | SOS / chat / import TARM | M2M `client_credentials` + flags | Fail-closed (RN-001) |
| SAMU | SIGS | busca cadastral saúde | API SAMU → SQL Server | Bot_Pan **não** acessa SIGS |
| SAMU → Bot_Pan | campos `samuProtocol`, `samuAttendanceId`, `samuStatus` | protocolo CRU | M2M | Em `PanicEvent` |
| Cadastro assistido | `User.sigsMatricula` | matrícula | import via fluxo SAMU/cadastro | Não é join ao SIGS |

## Fora da linhagem

- Google Roads / Places
- Escrita do Bot_Pan no Postgres do SAMU
