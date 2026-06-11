---
name: build-mobile
description: "Gera APK release do mobile Bot_Pan no WSL e fornece comando adb install para PowerShell no Windows. Use para build mobile, APK release, instalar no celular, teste em device ou validacao apos mudancas no apps/mobile."
argument-hint: "Informe variante (paralelo/mainline/vitaguard) e se o APK ja foi gerado ou precisa ser construido."
---

# Skill: build-mobile

Gera **APK release** no WSL e prepara a **instalacao via ADB no PowerShell do Windows**.

## Divisao de ambiente (obrigatoria)

| Etapa | Onde executar | Comando |
|-------|---------------|---------|
| Gerar APK | **WSL** | `./scripts/build-mobile-apk.sh` |
| Instalar no aparelho | **PowerShell Windows** | `adb install -r "..."` |

**Nao instalar pelo WSL.** Neste ambiente, `adb install` a partir do WSL nao funciona de forma confiavel; o usuario deve copiar o comando gerado e executar no PowerShell do Windows com o celular em USB.

## Quando usar

- Testar mudancas do mobile em aparelho fisico
- Usuario pede APK, build release ou subir app no celular
- Apos feature mobile que exige validacao nativa

## O que NAO substitui APK

| Comando | Gera APK? |
|---------|-----------|
| `npx tsc --noEmit` | Nao |
| `npm run build` (backend) | Nao |
| `expo start` / Expo Go | Nao |

## Variantes

| Variante | npm / script | Uso |
|----------|--------------|-----|
| `paralelo` | `npm run build:mobile:apk:paralelo` | **Padrao** — QA, coexiste com app principal |
| `mainline` | `npm run build:mobile:apk:mainline` | Release principal |
| `vitaguard` | `./scripts/build-mobile-apk.sh vitaguard` | So se solicitado |

## Fluxo no WSL (gerar APK)

1. Confirmar alteracoes salvas e backend acessivel (se depender de API nova).
2. Validar ambiente:

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/check_env.sh
```

3. Gerar APK release (padrao `paralelo`):

```bash
export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-17-openjdk-amd64}"
./scripts/build-mobile-apk.sh paralelo
```

4. Confirmar artefato:

```text
/home/wsl/projetos/Bot_Pan/apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

O script executa `expo prebuild --platform android --clean` e `./gradlew assembleRelease`.

## Saida obrigatoria apos o build

Apos APK gerado com sucesso, **sempre** entregar ao usuario um bloco pronto para **copiar e colar no PowerShell do Windows**.

### Passo 1 — obter caminho Windows (no WSL)

```bash
wslpath -w /home/wsl/projetos/Bot_Pan/apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

Usar o valor retornado no comando abaixo. Se `wslpath` falhar, usar o padrao deste repo:

```text
\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk
```

### Passo 2 — bloco para o usuario (PowerShell Windows)

Entregar exatamente neste formato, com caminho completo:

```powershell
adb devices
adb install -r "\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```

Substituir o caminho pelo resultado de `wslpath -w` quando disponivel.

Verificar instalacao (opcional):

```powershell
adb shell pm list packages | Select-String botaodopanico
```

## Regras

- Build sempre no WSL; install sempre via comando PowerShell para o usuario.
- Nao sugerir `./scripts/build_and_install_mobile.sh` como fluxo principal (usa adb no WSL).
- Nao substituir build APK por `tsc --noEmit` quando o objetivo for teste em device.
- `JAVA_HOME` java-17 se Gradle falhar por versao de Java.
- Falha de build: skill `registrar-tentativa` em `docs/03-compilacao/`.
- Nao commitar APK em `android/app/build/`.

## Troubleshooting

| Sintoma | Acao |
|---------|------|
| `gradlew` ausente | Rodar `build-mobile-apk.sh` (faz prebuild) |
| Gradle falha com Java | `export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64` |
| `adb devices` vazio no PowerShell | USB debugging ativo; driver OK; tentar outra porta USB |
| `adb` nao reconhecido no PowerShell | Android platform-tools no PATH do Windows |
| APK substitui app errado | Confirmar variante `paralelo` vs `mainline` |
| Feature de API ausente | Backend atualizado e `.env` do mobile correto |

## Referencias

- `scripts/build-mobile-apk.sh`
- `docs/06-guias-rapidos/mobile/APK_RELEASE_USB_ADB.md`
- `docs/03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md`

## Ordem fixa de saida

1. **Resultado objetivo** — APK gerado (sim/nao), variante, caminho WSL
2. **Comando PowerShell** — bloco `adb install -r` com caminho Windows completo para copiar/colar
3. **Estado do plano/checklist** — teste em device pendente ou concluido
4. **Proximo passo** — validar no aparelho ou seguir refinamentos
