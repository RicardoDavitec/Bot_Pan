# Anexo F2.S34 — SIGS no cadastro Bot_Pan

> Fase **F2.S34** · RN-BP-10…14

## P1 (mínimo)

Campo `sigsMatricula` (ou equivalente) no `User`. Obrigatório para `HEALTH` e `BOTH` antes de `ACTIVE`.

Validação: dígitos; opcional `GET` SAMU perfil por matrícula (M2M) se o pool estiver up.

## P2 (custo médio, opcional)

Reusar o contrato TARM:

- SAMU: escopo M2M `patients:search` (somente leitura sqlteste já usado pela CRU)
- Bot_Pan: modal no cadastro (tipos nome/CPF/CNS/matrícula)
- **Não** connection string SQL Server no Bot_Pan
- Sem poll; uma busca por clique do operador (barato)

Não copiar o modal SAMU ao pé da letra se der para extrair contrato JSON; copiar UX.
