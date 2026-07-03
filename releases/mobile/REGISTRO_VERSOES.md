# Registro de versoes mobile — VitaGuard

Artefatos binarios (`.apk`, `.aab`) ficam em `releases/mobile/` **localmente** — nao commitar no git (tamanho + assinatura).

Checksums `.sha256` e este registro **podem** ser commitados.

## Play Store — AAB assinado (Chave_Vitaguard)

| versionCode | versionName | Arquivo local | SHA256 | Play track | Data |
|-------------|-------------|---------------|--------|------------|------|
| 50 | 2.09 | `aab/bot_pan_vitaguard_v2.09_vc50_03-07-26_play.aab` | ver `aab/bot_pan_vitaguard_v2.09_vc50_03-07-26_play.aab.sha256` | Teste interno | 2026-07-03 |

### Notas da versao 50 (Play Console)

- Rastreador estacao movel: resiliencia 4G, fila offline, NetInfo
- Alerta panico/saude: GPS em segundo plano durante alerta ativo
- Estabilidade rastreio Android 12+ (FGS)
- Upload key SHA1: `71:F3:7F:38:F9:53:91:22:DA:AF:6C:5F:98:96:8D:49:C5:AB:E4:99`

### Proxima versao

1. Incrementar `versionCode` em `apps/mobile/app.config.js`
2. `./scripts/build-mobile-aab.sh vitaguard`
3. Atualizar esta tabela + gerar `.sha256`
4. Upload no Play Console

## APK local (USB / campo)

| versionCode | Arquivo | Observacao |
|-------------|---------|------------|
| 50 | `apk/bot_pan_vitaguard_v2.09_vc50_02-07-26_08-23.apk` | Build local pre-Play signing unificado |

## Credenciais de assinatura

Ver `apps/mobile/signing/README.md` — keystore **nao** vai para o git.
