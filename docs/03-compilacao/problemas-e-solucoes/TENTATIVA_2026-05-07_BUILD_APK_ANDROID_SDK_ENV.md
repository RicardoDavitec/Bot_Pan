# Tentativa tecnica - 2026-05-07 - Build APK mobile com falha de SDK Android

## Tentativa executada
- Comando: `bash scripts/build-mobile-apk.sh paralelo`
- Contexto: gerar APK novo e independente da versao anterior (variant `paralelo`).

## Falha ou resultado observado
- Build falhou com erro:
  - `SDK location not found. Define a valid SDK location with an ANDROID_HOME environment variable or by setting the sdk.dir path in local.properties`
- Efeito: Gradle interrompeu antes de `assembleRelease` concluir.

## Mudanca aplicada
1. Identificado SDK instalado em: `/home/ricardodavid/Android/Sdk`.
2. Variaveis exportadas antes do build:
   - `ANDROID_HOME=/home/ricardodavid/Android/Sdk`
   - `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64`
3. Arquivo criado/atualizado:
   - `apps/mobile/android/local.properties` com `sdk.dir=/home/ricardodavid/Android/Sdk`
4. Build repetido em modo nao interativo (`CI=1`) para evitar prompt de dirty worktree.

## Resultado apos ajuste
- Build finalizado com sucesso.
- APK gerado em:
  - `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`
- Artefato versionado para distribuicao/commit:
  - `releases/mobile/apk/bot_pan_paralelo_v1.0.1_vc4_2026-05-07_09-25.apk`
- Checksum SHA256:
  - `32918e4fdcaf66ecbeefc0fe6950c18df73aa77003978958ef422068d0e6f984`

## Proximo item do plano/checklist
1. Commitar alteracoes (incluindo APK versionado e checksum) seguindo padrao do repositorio.
2. Fazer push para remoto.
3. Executar pull na estacao WSL2 com USB para instalacao nos dispositivos.
