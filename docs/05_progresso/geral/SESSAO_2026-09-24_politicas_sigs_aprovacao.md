# Sessão 2026-09-24 — políticas, aprovação e importação SIGS

> Encerrada: 24/09/2026 15:01 · Branch: `main`

## Sumário executivo

Sala de chat no VitaGuard e no painel, políticas LGPD, correção da exclusão de APK, perfil obrigatório na aprovação e importação cadastral SIGS. VitaGuard **2.19 / versionCode 60** e painel **0.2.5 (build 5)** estão no GitHub. Backend e frontend do Botão do Pânico foram reconstruídos neste servidor.

## Commits

| Hash | Item |
|------|------|
| `d84845d` | Aba Chat, alarme da sala e painel 0.2.4 |
| `e47e79f` | Chat interativo no topo da aba Chat |
| `00c458c` | Termos de uso e políticas LGPD |
| `f621f45` | Bump VitaGuard 2.19 vc60 vindo do remoto |
| `cb50d45` | Exclusão de APK, perfil na aprovação e importação SIGS |
| `0bfcda8` | Merge com `origin/main` |

## Entregue

- Pendências 009–012 no código: aba Chat, teclado, alarme curto ao abrir sala, duas áreas recolhíveis no painel.
- Políticas em `/politicas/` no painel Safe Vida e no SAMU; link dos termos no login do VitaGuard e do app SAMU.
- Centro de Distribuição: excluir APK devolve JSON e a lista atualiza.
- Aprovação de usuário pendente exige perfil dentro da atribuição do operador.
- Configuração **Importar dados cadastrais do sistema SIGS** (desligada por padrão). SignUP e primeiro SignIN preenchem campos vazios pelo CPF. No VitaGuard, o endereço nasce com o checkbox desmarcado e o botão **Importar dados** busca CPF ou nomes parecidos.
- Migration `20260924170000_sigs_cadastro_imported_at` aplicada em `botpan`.
- Containers `bot_pan_backend` e `bot_pan_frontend` no ar após o rebuild (health e painel 200).

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| Excluir APK: `Unexpected end of JSON input` | A API respondia 200 sem corpo. Passou a devolver `{ deleted: true }` e o cliente aceita corpo vazio. |
| Push rejeitado (não fast-forward) | O remoto já tinha `f621f45` (2.19 vc60). Merge sem rebase e novo push. Sem force. |
| `apps/mobile/android/` sujo | Prebuild local. Fora do commit. |

## Decisões

- Importação automática só pelo CPF exato e só em campos ainda vazios. A lista por nome parecido fica no botão do VitaGuard.
- O APK não foi gerado neste servidor. O pull e o build ficam no WSL local.

## Próximas ações

- No WSL local: `git pull origin main` e `./scripts/build-mobile-apk.sh vitaguard`, depois `adb install -r` do APK 2.19 vc60.
- PEND-20260923-002 (mural SAMU) segue aberta.
- SL4 segue `[~]`.
