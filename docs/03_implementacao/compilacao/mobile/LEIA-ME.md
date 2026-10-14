# Mobile - compilacao e instalacao

Documentacao para gerar e instalar o APK Android do app mobile mantido em `Bot_Pan/apps/mobile`.

O fluxo atual usa Expo + React Native com prebuild local, gera um APK de release standalone e instala via ADB. Depois da instalacao, o app roda sem Expo Go e sem Metro no aparelho.

| Documento | Publico |
|-----------|---------|
| [Guia completo passo a passo](GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md) | Operacao, suporte e quem vai executar build/installacao manualmente |
| [Centro de distribuicao](CENTRO_DISTRIBUICAO.md) | Publicacao APK no portal e backup AAB/IPA para lojas |
| [FCM Firebase H1](FCM_FIREBASE_H1_SETUP.md) | Configuracao Firebase + Expo push |
| [**Corrigir FCM no Expo (passo a passo)**](GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md) | Upload FCM V1 quando push falha com erro de server key |

Guia rapido tecnico: [06-guias-rapidos/mobile](../../06-guias-rapidos/mobile/LEIA-ME.md).