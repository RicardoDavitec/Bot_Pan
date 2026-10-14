# Tentativa técnica — acesso ao servidor indisponível

## Resumo executivo
A tentativa de conexão SSH ao servidor `172.21.31.167` na porta `22022` falhou com `No route to host`, impedindo o início do desenvolvimento remoto a partir deste ambiente.

## Comando executado
```bash
ssh -o BatchMode=yes -p 22022 ricardodavid@172.21.31.167 'cd ~/simp_bot_pan && git status --short && pwd && docker compose ps'
```

## Erro observado
```text
ssh: connect to host 172.21.31.167 port 22022: No route to host
```

## Sintoma
- O host remoto não respondeu à tentativa de conexão SSH.
- O desenvolvimento no servidor não pôde ser iniciado a partir deste ambiente.

## Causa provável
- Roteamento ou acesso de rede indisponível entre este ambiente e o servidor.
- Possível restrição de rede, VPN, firewall ou isolamento do host de destino.

## Efeito
- Não foi possível executar comandos remotos no servidor.
- A migração/desenvolvimento remoto ficou bloqueada neste ponto.

## Próximo passo
- Validar a conectividade a partir do terminal/VS Code que já está aberto no servidor.
- Confirmar se a rede/VPN/rota está ativa.
- Se a conexão continuar indisponível, tratar como bloqueio de Infra antes de seguir.

## Observação
O restante do plano continua válido; apenas o canal de execução remota ficou indisponível neste ambiente.
