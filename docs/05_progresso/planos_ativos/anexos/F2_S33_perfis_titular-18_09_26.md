# Anexo F2.S33 — Três perfis de titular

> Fase **F2.S33** · RN-BP-06…09

## UI

Trocar option `USER` / «Usuário padrão» por:

1. Usuário pânico  
2. Usuário saúde  
3. Usuário pânico & saúde  

Telas: `admin-users-page.tsx`, `pending-users-page.tsx` (escolha na aprovação).

## Modelo

Hoje `User.service` string `PANIC` \| `HEALTH`. Alvo: `PANIC` \| `HEALTH` \| `BOTH`.

Migração: linhas atuais `USER`+`PANIC` → perfil pânico. Não adivinhar saúde.

## Cuidador

A2 permanece: sem cuidador em só-pânico. `BOTH` pode ter cuidador (vínculo só no lado saúde).
