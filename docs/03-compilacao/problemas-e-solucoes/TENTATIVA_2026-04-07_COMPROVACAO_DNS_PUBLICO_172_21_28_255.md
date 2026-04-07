# Comprovação técnica — DNS público apontando para 172.21.28.255

## Objetivo
Registrar evidências objetivas de que o domínio público `panico.franca.sp.gov.br` estava resolvendo para `172.21.28.255` no momento da verificação, para orientar a equipe de Infra na análise do apontamento externo.

## Contexto
Na mesma janela de testes, o stack do Bot_Pan estava ativo no servidor `172.21.31.167`, com frontend e backend operantes no ambiente Docker. Mesmo assim, o domínio público não estava chegando diretamente nessa máquina.

## Evidências coletadas

### 1) Resolução DNS observada no terminal
Comando executado:

```bash
getent hosts panico.franca.sp.gov.br
```

Resultado observado:

```text
172.21.28.255   panico.franca.sp.gov.br
```

Interpretação:
- O nome público resolveu para `172.21.28.255`.
- Esse resultado indica que, naquele instante, o domínio não estava apontando para `172.21.31.167`.

### 2) Resposta HTTP na porta 80
Teste executado:

```bash
curl -sS -I http://panico.franca.sp.gov.br
```

Resultado observado:

```text
HTTP/1.1 301 Moved Permanently
Location: https://panico.franca.sp.gov.br/
Server: nginx/1.24.0 (Ubuntu)
```

Interpretação:
- O domínio público está ativo em algum ponto da infraestrutura externa.
- Há um redirecionamento para HTTPS, então a publicação não está completamente ausente.

### 3) Resposta HTTPS na porta 443
Teste executado:

```bash
curl -k -sS -I https://panico.franca.sp.gov.br
```

Resultado observado:

```text
HTTP/2 500
Server: nginx/1.24.0 (Ubuntu)
```

Interpretação:
- O domínio responde, mas a camada pública está falhando com erro 500.
- Esse erro ocorre antes da navegação normal do usuário e precisa ser tratado na publicação/DNS/proxy, não apenas na aplicação.

## Conclusão objetiva
No momento do teste, o domínio público `panico.franca.sp.gov.br` resolvia para `172.21.28.255`.

Isso significa que:
- a publicação externa não estava indo diretamente para o host `172.21.31.167`;
- o problema não é apenas de aplicação;
- existe um desvio ou camada intermediária de DNS/proxy ainda apontando para outro destino.

## O que a Infra deve verificar
1. Confirmar o registro DNS autoritativo do domínio.
2. Verificar se há `A`, `CNAME`, proxy reverso, CDN ou balanceador intermediário.
3. Conferir se o IP publicado externamente deveria ser `172.21.31.167`.
4. Comparar a resposta do DNS autoritativo com a resolução vista no terminal.
5. Revisar cache, TTL e qualquer regra de redirecionamento herdada.

## Comandos úteis para validação pela Infra

```bash
dig panico.franca.sp.gov.br
dig +short panico.franca.sp.gov.br
nslookup panico.franca.sp.gov.br
```

Se possível, comparar também com o servidor autoritativo da zona para confirmar se o apontamento está correto na origem e não apenas no cache local.

## Observação
Este documento registra uma evidência pontual. Se o DNS for alterado depois, o resultado pode mudar por cache ou propagação.