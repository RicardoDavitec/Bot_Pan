# Credenciais de assinatura Android (Play Store)

Pasta **persistente** — nao e apagada pelo `expo prebuild --clean`.

## Arquivos

| Arquivo | Commitar? |
|---------|-----------|
| `keystore.properties.example` | Sim |
| `Chave_Vitaguard.keystore` | **Nao** |
| `keystore.properties` | **Nao** |

## Setup inicial

```bash
cp apps/mobile/signing/keystore.properties.example apps/mobile/signing/keystore.properties
# Edite storePassword e keyPassword
# Coloque Chave_Vitaguard.keystore nesta pasta
```

Alias da chave: **vitaguard**

## Gerar AAB

```bash
cd /home/wsl/projetos/Bot_Pan
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./scripts/build-mobile-aab.sh vitaguard
```

Guia completo: [PLAY_STORE_RELEASE.md](../../docs/06-guias-rapidos/mobile/PLAY_STORE_RELEASE.md)
