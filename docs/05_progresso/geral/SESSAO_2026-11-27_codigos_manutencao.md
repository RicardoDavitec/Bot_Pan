# Sessao 2026-11-27 — Codigos de manutencao

## Sumario

F4.S2.P1 a P9 ficaram concluidos. O registro tem 105 itens. P10, a homologacao com usuarios-chave, continua aberto. F5 nao comecou.

Dois ajustes depois do primeiro deploy: o checkbox passou para o primeiro cartao de Configuracoes (`34c37eb`, quadro `qmant1`) e o codigo do painel ficou no canto inferior esquerdo da area visivel, com o menu principal em `qmenu1` e o menu do portal em `qmenu2` (`8391622`).

GitHub e Gitness em `8391622`, antes deste registro.

## Commits

- `d0cbf7f` a `73b7be0` — F4.S2.P1 a P9
- `34c37eb` — checkbox no primeiro cartao de configuracoes
- `8391622` — codigo do painel e do menu no canto visivel
- Este registro — encerramento da sessao

## Problemas

- O SSH desta estacao para o servidor foi recusado. O build e o up ficam no servidor.
- O pacote antigo nao tinha a etiqueta. No pacote novo, o checkbox sumia no cabecalho porque o estilo global estica todo `input`. Os codigos de painel ficavam no fim do conteudo rolavel, fora da tela. As janelas e os boxes internos ja apareciam.

## Decisoes

- Codigo de painel preso ao canto visivel. Codigo de box continua no canto do proprio box.
- P10 nao foi marcado. Nao ha feedback de usuario-chave.

## Proximas acoes

- No servidor, se `8391622` ainda nao foi reconstruido: `git pull origin main` e `docker compose up -d --build` em `~/Bot_Pan`.
- Com o checkbox marcado, conferir `qmenu1` no menu e o codigo da pagina em Eventos ao vivo, Usuarios, Contatos, Estacoes, Acessos, releases, download, Configuracoes, Sobre e Ajuda.
- F4.S2.P10: homologacao com usuarios-chave.
