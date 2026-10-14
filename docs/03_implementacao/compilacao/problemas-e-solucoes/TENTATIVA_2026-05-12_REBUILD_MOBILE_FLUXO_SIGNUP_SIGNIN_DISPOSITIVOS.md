# Tentativa tecnica: rebuild mobile com fluxo signup/signin e gestao de dispositivos

## 1. Tentativa executada
- Escopo: implementar opcoes funcionais A + B no app mobile e backend para:
  - signUp inicial via app com dados de usuario e contatos de emergencia.
  - signIn para usuarios cadastrados via app, painel web ou convite.
  - suporte a varios dispositivos por usuario.
  - remocao de contato/dispositivo (local e remoto) e cancelamento de conta sem exclusao fisica.
- Comandos principais:
  - `cd apps/backend && npm run build`
  - `cd apps/mobile/android && ./gradlew bundleRelease`

## 2. Falha ou resultado observado
- Backend build falhou inicialmente com erro:
  - `Cannot find module '@nestjs/throttler'`
- Mobile rebuild concluiu com sucesso:
  - `BUILD SUCCESSFUL` em `./gradlew bundleRelease`.

## 3. Mudanca aplicada
- Backend:
  - Novo endpoint `POST /auth/deactivate` para inativar conta sem apagar historico.
  - Regra de reativacao por novo signUp para usuario inativo (mantendo registro e exigindo novo cadastro).
  - Novo endpoint `DELETE /devices/:id` para inativar dispositivo e revogar token de device-signin.
- Mobile:
  - Ajuste de `register` para tratar retorno `PENDING` sem tentar login automatico.
  - `login` com aviso contextual (cadastro pendente e recadastro exigido).
  - Tela de perfil com lista de dispositivos vinculados e remocao de dispositivo local/outros.
  - Acao de cancelamento de conta no app, limpando sessao local.
- Correcao de ambiente backend:
  - `cd apps/backend && npm install && npm run build`
  - Build backend finalizado com sucesso apos instalar dependencias faltantes no ambiente.

## 4. Proximo item do plano/checklist
- Validar E2E funcional em ambiente integrado:
  - signUp (PENDING) -> aprovacao administrativa -> signIn.
  - remocao de dispositivo local e confirmacao de necessidade de novo signUp neste aparelho.
  - cancelamento de conta -> conta permanece inativa no banco -> re-signUp reativa fluxo.

## 5. Evidencias rapidas
- Arquivos alterados no backend:
  - `apps/backend/src/auth/auth.controller.ts`
  - `apps/backend/src/auth/auth.service.ts`
  - `apps/backend/src/auth/dto/deactivate-account.dto.ts`
  - `apps/backend/src/devices/devices.controller.ts`
  - `apps/backend/src/devices/devices.service.ts`
- Arquivos alterados no mobile:
  - `apps/mobile/lib/api.ts`
  - `apps/mobile/app/login.tsx`
  - `apps/mobile/app/register.tsx`
  - `apps/mobile/app/(tabs)/profile.tsx`
