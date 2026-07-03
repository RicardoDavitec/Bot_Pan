# AAB — Google Play Store

Bundles Android (`.aab`) para upload no Play Console.

## Gerar novo AAB

```bash
cd /home/wsl/projetos/Bot_Pan
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./scripts/build-mobile-aab.sh vitaguard
```

Saida: `bot_pan_vitaguard_v<version>_vc<code>_<timestamp>.aab`

## Arquivos locais (nao commitar binarios)

Mantenha copias nomeadas aqui e registre em [REGISTRO_VERSOES.md](../REGISTRO_VERSOES.md).

## Checksum

Apos cada build:

```bash
sha256sum releases/mobile/aab/bot_pan_vitaguard_*.aab > releases/mobile/aab/<nome>.aab.sha256
```

Guia completo: [PLAY_STORE_RELEASE.md](../../docs/06-guias-rapidos/mobile/PLAY_STORE_RELEASE.md)
