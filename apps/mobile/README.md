# Vita Guard Mobile

## Objetivo
Aplicativo móvel em Flutter para atendimento de emergência em saúde, com onboarding por cadastro livre ou convite da equipe.

## Base criada
- [App Flutter](lib/main.dart)
- [Android shell](android/)
- [Mock visual legado](public/index.html)

## Fluxo atual
- primeiro acesso abre o signup;
- cadastro livre ou por convite / apoio da equipe;
- vínculo do aparelho por fingerprint;
- login automático nas próximas execuções;
- modo padrão salvo como camuflado, discreto ou emergência;
- localização por GPS com fallback manual.

## Executar a versão Flutter

Na pasta `apps/mobile`, com o Flutter SDK instalado:

```bash
flutter pub get
flutter run
```

## Build local / WSL

Se o build do APK ficar instável neste servidor, use a máquina local/WSL com o mesmo branch remoto sincronizado:

```bash
git pull
cd apps/mobile
flutter doctor -v
flutter pub get
flutter build apk --release
```

Arquivos locais esperados no ambiente de build, mas não versionados:
- `apps/mobile/android/local.properties`
- `apps/mobile/android/.gradle/`
- `apps/mobile/android/.kotlin/`
- `apps/mobile/android/app/.cxx/`

Arquivos de fonte que precisam seguir no git:
- `apps/mobile/lib/main.dart`
- `apps/mobile/android/`
- `apps/mobile/pubspec.yaml`
- `apps/mobile/pubspec.lock`

## Visualizar o mock legado no navegador

Na pasta `apps/mobile`:

```bash
npm run dev
```

Abra **http://127.0.0.1:3002/** (ou **http://localhost:3002/**).

Use a barra inferior (**Home**, **Login**, **Cadastro**, **Status**, **Histórico**) para alternar as telas do mock.

Para acessar de outra máquina na rede, use `npm run preview` e abra `http://<ip-da-maquina>:3002/`.

**Nota:** o mock legado tenta chamar `/health` e `/auth/register`. Em `127.0.0.1:3002` a base da API fica como `/api` relativa; sem proxy, o badge pode mostrar API offline, mas o layout das telas funciona para visualização.

## Direção
- botão do pânico como braço da plataforma;
- foco principal em atendimento de emergência em saúde;
- histórico, contatos e status do atendimento como partes do fluxo;
- pronto para evolução real em Flutter, com integração nativa aos sensores do aparelho.
