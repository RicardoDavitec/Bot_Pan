# Bot_Pan

Repositório oficial: https://github.com/RicardoDavitec/Bot_Pan  
Espelho municipal: `gitness.franca.sp.gov.br` (`Bot_Pan/Bot_Pan`). Branch de trabalho: `main`.

Monorepo do Botão do Pânico municipal (VitaGuard): backend NestJS, painel web React/Vite e app Expo. Opera em isolamento do SAMU Operacional (portas 5532 / 3690 / 3691) no host `172.21.31.167`.

## Estado atual (setembro de 2026)

- Painel web operacional (React + Vite), não mais protótipo HTML.
- App **VitaGuard** (modo Pânico e Saúde), sala de comunicação, rastro GPS do alerta e políticas públicas.
- Integração configurável com o SAMU (flags + M2M). Demo ao vivo depende do mural — ver pendência de espelho no checklist.
- OSRM compartilhado; **não** religar Google Roads.
- Direção do trabalho: `docs/05_progresso/planos_ativos/`.

O percentual **83,8%** do ciclo de 6 semanas (abril–maio/2026) é **histórico**. Não usar como progresso atual.

## Documentos principais

- [Arquitetura](docs/02-arquitetura/ARQUITETURA.md)
- [Resumo executivo](docs/RESUMO_EXECUTIVO.md)
- [Decisões](docs/DECISOES.md)
- [Cronograma (histórico)](docs/05_progresso/geral/CRONOGRAMA.md)
- [Checklist do ciclo inicial (histórico)](docs/05_progresso/geral/CHECKLIST.md)
- [Checklist dia a dia](docs/05_progresso/geral/CHECKLIST_DIA_A_DIA.md)
- [Fluxo de commit](docs/05_progresso/geral/FLUXO_COMMIT_CHECKLIST.md)
- [Planos ativos](docs/05_progresso/planos_ativos/README.md)
- [Pendências](docs/05_progresso/pendencias/CHECKLIST_PENDENCIAS.md)

## Estrutura

- `apps/backend`
- `apps/web`
- `apps/mobile`
- `docs/`

## Elementos informativos

- [CHANGELOG.md](CHANGELOG.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [SECURITY.md](SECURITY.md)
- [LICENSE](LICENSE)
