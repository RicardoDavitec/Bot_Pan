# Sessão 2026-10-20 — cadeia TLS e convite SMS

## Sumário executivo

A cadeia TLS de `api-panico.franca.sp.gov.br` e `panico.franca.sp.gov.br` passou a enviar três certificados, com o cruzamento Sectigo R46 emitido pela USERTrust. Na demonstração do pânico essencial, os convites por SMS saíram pela Twilio: o do Ricardo David chegou oculto e o do Alan Aleixo não apareceu no aparelho. O convite pelo celular do solicitante ficou registrado como pendência. O `main` local foi equalizado com o `origin`.

## Commits da sessão

| Commit | Conteúdo |
|--------|----------|
| `2aff57d` | Demo essencial alinhada ao APK 2.27 e à autoaprovação (veio do origin) |
| `2da4aa9` | Pedido de renovação do certificado com a cadeia USERTrust (veio do origin) |
| `77f61db` | Impressão de arquivos a partir do WSL (veio do origin) |
| `5adf376` | PEND-20261020-001, convite SMS pelo celular do solicitante |
| `d07fbf0` | Merge: ficam PEND-20261019-001 e PEND-20261020-001 |

## O que foi feito fora do Git

- `fullchain.pem` do nginx do host restaurado do backup limpo e completado com o cruzamento em PEM. Handshake em `127.0.0.1` e em `170.231.100.167` envia 3 certificados. `/health` respondeu 200. A chave privada não foi alterada.
- Validades: `*.franca.sp.gov.br` até 31/10/2026, intermediário até 30/07/2034, cruzamento até 18/01/2038. A data assinada não se estende editando o arquivo.
- Testes Twilio para o final 8657: o texto longo de cadastro (185 caracteres, 3 segmentos) chegou quando o remetente gravado foi 2650011. Pedir o número americano final 0861 não mudou o remetente nesse destino.

## Problemas

- O convite do Alan (final 6504) foi um cadastro novo, não um vínculo na conta que já existia. A Twilio marcou delivered a partir do número americano e o aparelho não mostrou a mensagem.
- O convite do Ricardo (final 8657) chegou na pasta oculta. Ele entrou no app e aceitou o vínculo.
- O merge com o origin conflitou em `CHECKLIST_PENDENCIAS.md` porque as duas pontas inseriram pendência no mesmo ponto.

## Decisões

- PEND-20261020-001: o convite feito no APK sai do celular do solicitante quando houver app de SMS; na instalação ou no aceite da permissão, o VitaGuard pede um app de SMS de terceiros se faltar; sem essa via, a Twilio segue. O painel web continua pela Twilio. Prazo 30/11/2026.
- `.env.example` com `SEED_DEFAULT_PASSWORD` ficou fora do commit.

## Próximas ações

1. Implementar PEND-20261020-001 quando a demonstração pedir o envio pelo chip.
2. Renovar `*.franca.sp.gov.br` antes de 31/10/2026, mantendo o cruzamento USERTrust na cadeia (pedido em `2da4aa9`).
3. PEND-20261019-001: escolher o modelo de ciência das autoaprovações antes de codar.
