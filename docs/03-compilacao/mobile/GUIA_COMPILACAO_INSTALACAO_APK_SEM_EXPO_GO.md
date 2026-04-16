# Guia completo: compilar e instalar o APK no celular (sem Expo Go, sem Metro)

**Projeto:** `Bot_Pan`  
**App mobile:** `apps/mobile`  
**Objetivo:** gerar um APK Android de release e instalar no aparelho fisico via ADB, com uma variante paralela para coexistir com outra instalacao ja presente no dispositivo.

**Ultima revisao:** 16/04/2026.

---

## Parte 0 - O que este guia resolve

Este fluxo foi adaptado para a realidade atual do projeto:

1. O codigo-fonte do app mobile fica em `Bot_Pan/apps/mobile`.
2. O build Android e executado localmente com Expo prebuild + Gradle.
3. A instalacao no aparelho usa `adb install`.
4. O APK gerado e standalone, sem depender de Expo Go.
5. Para coexistir com outra instalacao ja existente no celular, a variante `paralelo` usa:
   - nome visivel: **Botao do Panico QA**
   - pacote Android: `com.botaodopanico.app.qa`

Se o aparelho ja tiver o app principal com outro pacote, a variante QA nao deve sobrescreve-lo.

---

## Parte 1 - Onde voce trabalha

| Lugar | Funcao neste fluxo |
| ------ | -------------------- |
| `Bot_Pan` | Repositorio principal, scripts, docs e codigo do app |
| `Bot_Pan/apps/mobile` | App Expo / React Native |
| `Bot_Pan/apps/mobile/android` | Projeto Android gerado pelo prebuild |
| WSL/Linux | Ambiente de build, Gradle e ADB |
| Celular Android | Instalacao e validacao da variante QA |

---

## Parte 2 - Preparar o celular

1. Abrir **Configuracoes** no Android.
2. Entrar em **Sobre o telefone**.
3. Tocar 7 vezes em **Numero da versao** para liberar **Opcoes do desenvolvedor**.
4. Voltar e abrir **Opcoes do desenvolvedor**.
5. Ativar **Depuracao USB**.
6. Conectar o aparelho por cabo USB.
7. Se aparecer o popup RSA, marcar **Sempre permitir neste computador** e confirmar.

Se o dispositivo ficar como `unauthorized`, revogue as autorizacoes USB no Android e reconecte.

---

## Parte 3 - Validar ambiente no host

### 3.1 Validar Java, Node, npm e ADB

No WSL:

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/check_env.sh
```

Pontos esperados:

- Java 17 disponivel
- Node e npm disponiveis
- `apps/mobile/package.json` existente
- ADB instalado
- `apps/mobile/android/gradlew` existente apos o primeiro prebuild

### 3.2 Ajustar Java 17 para o build Android

O build validado neste projeto foi executado com:

```bash
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

Se o ambiente estiver apontando para outro Java, sobrescreva antes do build.

### 3.3 Validar o ADB

```bash
adb devices -l
```

Se o WSL nao enxergar o aparelho, voce pode apontar para o daemon ADB do Windows:

```bash
export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf | awk '{print $2}'):5037
adb devices -l
```

---

## Parte 4 - Arquivos criticos deste fluxo

| Arquivo | Papel |
| -------- | ------- |
| `apps/mobile/app.config.js` | nome do app, pacote Android e bundle iOS por variante |
| `scripts/build-mobile-apk.sh` | prebuild Android + `assembleRelease` |
| `scripts/build_and_install_mobile.sh` | orquestracao de build e instalacao via ADB |
| `scripts/check_env.sh` | validacao rapida de ambiente |
| `apps/mobile/android/app/build.gradle` | configuracao Android gerada pelo prebuild |
| `apps/mobile/android/app/src/main/AndroidManifest.xml` | manifesto Android gerado/ajustado |

---

## Parte 5 - Nome e pacote da variante QA

Para instalar esta variante lado a lado com o app principal, sao usados dois conceitos diferentes:

### 5.1 Nome visivel

O nome que aparece no launcher para a variante paralela e **Botao do Panico QA**.

### 5.2 Pacote Android

O pacote da variante paralela e:

```text
com.botaodopanico.app.qa
```

O pacote da variante principal e:

```text
com.botaodopanico.app
```

E o pacote, nao apenas o nome visual, que garante coexistencia no Android.

---

## Parte 6 - Comandos de build recomendados

### 6.1 Build da variante principal

```bash
cd /home/wsl/projetos/Bot_Pan
JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ./scripts/build-mobile-apk.sh mainline
```

### 6.2 Build da variante paralela

```bash
cd /home/wsl/projetos/Bot_Pan
JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ./scripts/build-mobile-apk.sh paralelo
```

### 6.3 Build com script de orquestracao

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/build_and_install_mobile.sh --variant paralelo --no-install
```

APK esperado:

```text
/home/wsl/projetos/Bot_Pan/apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

---

## Parte 7 - Instalacao no aparelho

Depois que o APK existir:

```bash
adb install -r /home/wsl/projetos/Bot_Pan/apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

Fluxo completo com script:

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/build_and_install_mobile.sh --variant paralelo
```

Para confirmar que a variante QA foi instalada:

```bash
adb shell pm list packages | grep botaodopanico
```

Esperado: aparecer `com.botaodopanico.app.qa` sem remover a instalacao principal.

---

## Parte 8 - Validacoes apos instalar

1. Abrir o app **Botao do Panico QA** no aparelho.
2. Confirmar que o icone e nome nao se confundem com a instalacao principal.
3. Verificar se o app inicia sem crash.
4. Se o backend estiver acessivel, validar login e fluxo principal.

Comandos uteis:

```bash
adb shell pm list packages | grep botaodopanico
```

```bash
adb logcat | grep -Ei "botaodopanico|ReactNative|AndroidRuntime|FATAL"
```

---

## Parte 9 - Problemas comuns neste projeto

### 9.1 `gradlew` ainda nao existe

O diretorio Android nativo pode ser recriado pelo prebuild. Rode o build principal uma vez:

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/build-mobile-apk.sh mainline
```

### 9.2 Java incorreto

Se o Gradle falhar com problemas de JDK, force Java 17:

```bash
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

### 9.3 WSL nao ve o aparelho, Windows ve

Use `ADB_SERVER_SOCKET` apontando para o daemon do Windows ou execute o `adb` no ambiente que ja enxerga o dispositivo.

### 9.4 So mudar o nome do app nao basta

Se voce trocar apenas o nome exibido e mantiver o mesmo pacote Android, o Android substitui a instalacao existente. Para coexistencia, o pacote precisa ser diferente.

---

## Parte 10 - Referencias internas

- `package.json`
- `scripts/build-mobile-apk.sh`
- `scripts/build_and_install_mobile.sh`
- `scripts/check_env.sh`
- `apps/mobile/app.config.js`
- `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`
