# Sessão — SMS pelo chip Algar

- **Data:** 13/11/2026
- **Plano:** Linha 1, auditoria corretiva. Pedido direto, fora do checklist (exceção de gate: sem P novo). Próximo item segue **F2.S3.P8**.

## Sumário executivo

O canal padrão de SMS passou a ser o celular com chip Algar Telecom (aplicativo SMS Gateway v1.78.3, servidor local na porta 8080). A Twilio ficou como alternativa. O teste de conexão no painel, depois do rebuild, aceitou usuário e senha.

## Commits da sessão

- `cd9daad` — canal do chip no painel, Twilio como alternativa
- `3d14bab` — teste de conexão confere a senha (`GET /devices`) e o painel explica recusa, campo vazio e botão Exibir senha
- `1d7d216` — exemplo de ambiente sem senha

## Problemas

- O celular só é alcançado pelo servidor através deste computador: `adb forward` na porta 8080 e redirecionamento para `172.21.200.50:8080`. O encaminhamento USB cai quando o aparelho reconecta.
- `GET /health` não confere senha e responde 500 quando o aparelho está sem internet validada. O SMS do chip não depende dessa internet.
- A senha gravada no painel não volta para a tela. Um L minúsculo no lugar do I maiúsculo faz o celular recusar o acesso.
- O `.env` desta estação e `~/.secrets` não são lidos pelo servidor. A senha efetiva é a gravada no painel.

## Decisões

- URL usada pelo servidor enquanto o celular estiver neste computador: `http://172.21.200.50:8080`.
- Usuário do aplicativo: `sms`. SIM 1 (Algar Telecom).
- Senha fora do Git. Cópia local em `~/.secrets/sms-chip-algar.env`.
- O firewall deste computador aceita a porta 8080 só a partir de `172.21.31.167`.

## Próximas ações

- Linha vigente: **F2.S3.P8**.
- Manter o cabo e o encaminhamento USB enquanto o painel usar `172.21.200.50:8080`.
- Enviar um SMS de teste pelo chip e conferir a aba MESSAGES do aplicativo.
