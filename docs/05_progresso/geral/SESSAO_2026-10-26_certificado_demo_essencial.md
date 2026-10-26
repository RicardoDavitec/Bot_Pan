# Sessão 2026-10-26 — certificado Certum e demonstração essencial

## Sumário executivo

O `main` foi equalizado com GitHub e Gitness de manhã. O certificado novo de `*.franca.sp.gov.br` (Certum, até 02/05/2027) entrou no nginx do VM067 com o cruzamento para a Certum Trusted Network CA. O VitaGuard no Motorola G8 Power Lite (Android 10) voltou a autenticar. O teste da demonstração pânico essencial passou nos nove passos.

## Commits da sessão

| Commit | Conteúdo |
|--------|----------|
| `20ed452` | Retro-scans de julho marcados como não aplicar |

O fechamento desta tarde entra no commit seguinte: plano da Linha 7, checklist e esta sessão.

## O que foi feito

- Índice dos retro-scans e aviso nos dois markdown de julho.
- Certificado em `/home/wsl/.secrets/PMF`: folha Certum, chave correspondente, validade até 02/05/2027. A folha vinha com fim de linha do Windows.
- No VM067, `/etc/nginx/ssl/pmf/fullchain.pem` e `/etc/nginx/ssl/pmf/pmf.key` passaram a usar o par novo. A cadeia pública envia três certificados: folha, intermediário Certum DV TLS G2 R39 CA e o cruzamento da Certum Trusted Root CA emitido pela Certum Trusted Network CA.
- Cópias locais, fora do Git: `Bot_Pan/.cert/` e `samu-operacional/.secrets/PMF/`.
- Linha 7: S0 e S1 `[x]` em 26/10/2026 11:56. Checklist 1–9 Passou.

## Problemas

- O `scp` da WSL para o VM067 foi encerrado na porta 22022. Os arquivos já estavam em `~/deploys/Bot_Pan/pmf`.
- Um bloco com `set -e` fechou o bash do Cursor. Outro bloco usou a pasta `PMF` em maiúsculas; a pasta real é `pmf`. A cadeia incompleta chegou a ser copiada para o nginx e o `nginx -t` recusou (`key values mismatch` e, depois, `bad end line`). O backup `fullchain.pem.bak-2026-10-26` devolveu a SSL2BUY antes do Certum definitivo.
- O Android 10 não confia na raiz Certum Trusted Root CA. Sem o terceiro certificado, o VitaGuard mostrava «Sem conexão. Tente novamente.».

## Decisões

- A cadeia do pânico no VM067 fica com os três certificados. A chave privada é a do par novo.
- O teste integral da demonstração essencial fecha S0 e S1. S2.P1 (Linha 8 ou OEM) continua em aberto.
- Anexo GLPI e backup não entram neste fechamento.

## Próximas ações

1. S2.P1: escolher Linha 8 (estendida) ou portão OEM.
2. Se o `samu.franca.sp.gov.br` usar `/etc/nginx/ssl/pmf.crt`, repetir lá a cadeia de três certificados. O pânico está em `/etc/nginx/ssl/pmf/fullchain.pem`.
3. Na linha vigente, o próximo item segue S5.P6 (24/11).
