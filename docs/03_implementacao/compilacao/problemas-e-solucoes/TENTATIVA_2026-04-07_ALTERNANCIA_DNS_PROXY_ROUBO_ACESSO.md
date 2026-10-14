# Diagnóstico técnico — alternância do acesso público do domínio

## Sumário executivo
Foi observada uma alternância no acesso público de `panico.franca.sp.gov.br`, com parte das requisições chegando ao Bot_Pan e parte sendo desviada para `172.21.28.255`. Esse comportamento não parece ser causado pela aplicação em si, mas por alguma camada de DNS, proxy reverso, balanceamento ou cache na infraestrutura externa.

## Situação observada
- O stack do Bot_Pan está ativo no servidor `172.21.31.167`.
- O frontend responde localmente no host do servidor.
- O backend responde saudável dentro do container.
- O domínio público resolve para `172.21.28.255` em pelo menos uma das verificações feitas.
- Em outros momentos, o domínio passa por um proxy que retorna `500`, o que indica inconsistência na publicação externa.

## O que significa “alternar” na prática
Quando o mesmo domínio parece “trocar” de destino de tempos em tempos, normalmente existe uma destas situações:

1. **Mais de um registro DNS ativo**
   - Ex.: dois registros `A` ou `AAAA` para o mesmo nome.
   - O resolvedor pode devolver IPs diferentes em consultas diferentes.

2. **Proxy reverso ou balanceador com dois destinos**
   - Um destino pode estar apontando para o Bot_Pan.
   - Outro destino pode estar apontando para `172.21.28.255` ou para outro serviço legado.
   - Se houver regra de failover, o tráfego pode mudar conforme disponibilidade percebida.

3. **Cache DNS e TTL**
   - Resolvedores diferentes podem manter respostas antigas por algum tempo.
   - Durante a propagação, alguns clientes veem um destino e outros veem outro.

4. **Split-horizon DNS**
   - A rede interna da Infra pode responder com um IP e a rede externa com outro.
   - Isso cria a sensação de alternância, embora cada rede veja um valor fixo.

5. **Regras herdadas no proxy externo**
   - Um Nginx, appliance, CDN ou balanceador pode estar recebendo o domínio e encaminhando para um backend antigo.
   - Nesse caso, o DNS pode estar correto, mas a publicação ainda aponta para o destino errado.

## Evidência já coletada
### Resolução do domínio
```text
172.21.28.255   panico.franca.sp.gov.br
```

### Resposta HTTP
```text
HTTP/1.1 301 Moved Permanently
Location: https://panico.franca.sp.gov.br/
```

### Resposta HTTPS
```text
HTTP/2 500
```

## Interpretação técnica
O comportamento aponta para uma falha na camada de publicação, não no código da aplicação.

Se o domínio “rouba” o acesso do Bot_Pan e envia para `172.21.28.255` de forma alternada, a causa mais provável é uma combinação de:
- registro DNS incorreto ou múltiplo;
- proxy reverso com upstream legado;
- cache/TTL em propagação;
- ou algum mecanismo de balanceamento/failover não documentado.

## Hipótese mais provável
A hipótese mais forte é que existe **mais de uma origem válida na publicação do domínio**:
- uma origem aponta para o Bot_Pan;
- outra origem aponta para `172.21.28.255` ou para um proxy intermediário que termina nessa máquina.

Isso explicaria por que o acesso parece alternar “de tempos em tempos”.

## Como a Infra pode comprovar a causa
### 1) Consultar o DNS autoritativo
Executar consultas diretamente no servidor autoritativo da zona, não apenas no resolvedor local:

```bash
dig panico.franca.sp.gov.br
dig +short panico.franca.sp.gov.br
nslookup panico.franca.sp.gov.br
```

### 2) Verificar se existem múltiplos registros
Procurar por:
- mais de um `A`
- mais de um `AAAA`
- `CNAME` para serviços intermediários
- regras de proxy reverso ou failover

### 3) Comparar resoluções em redes diferentes
Testar o domínio:
- na rede interna da Infra
- fora da rede, em Internet pública
- em mais de um resolvedor DNS

Se os resultados forem diferentes, há split-horizon, cache ou publicação duplicada.

### 4) Revisar o proxy externo
Confirmar se o Nginx, balanceador ou appliance está encaminhando o domínio para o backend correto do Bot_Pan.

### 5) Conferir TTL e cache
Se o DNS foi alterado recentemente, aguardar a propagação completa ou limpar caches dos resolvedores envolvidos.

## O que não explica sozinho o problema
- O código do Bot_Pan
- O container do backend
- O container do frontend

Esses elementos podem estar corretos e ainda assim o domínio continuar indo para outro lugar.

## Conclusão
O “roubo” de acesso do domínio é compatível com um problema de **publicação externa inconsistênte**. O domínio público não está fixo em uma única rota visível para o Bot_Pan; ele parece alternar entre destinos diferentes por causa de DNS/proxy/cache/balanceamento.

## Próximo passo recomendado
Consolidar a publicação do domínio em uma única origem oficial e remover qualquer regra antiga que ainda aponte para `172.21.28.255`.