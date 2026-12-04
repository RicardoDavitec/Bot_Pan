# Registro de versoes mobile — VitaGuard

Artefatos binarios (`.apk`, `.aab`) ficam em `releases/mobile/` **localmente** — nao commitar no git (tamanho + assinatura).

Checksums `.sha256` e este registro **podem** ser commitados.

## Play Store — AAB assinado (Chave_Vitaguard)

| versionCode | versionName | Arquivo local | SHA256 | Play track | Data |
|-------------|-------------|---------------|--------|------------|------|
| 73 | 2.33 | `aab/bot_pan_vitaguard_v2.33_vc73_04-12-26_07-03.aab` | `de2cc9311515df517c616a49b65f83541ac87baf36310eda55c9a44f636c3831` | pendente (SHA1 desta estacao FC:97 ≠ Play 71:F3) | 2026-12-04 |
| 70 | 2.30 | `aab/bot_pan_vitaguard_v2.30_vc70_26-11-26_09-52.aab` | `743fa12e99ab936d59c5029ba8a8d4fd2fa968731785cc1ba345468d6c6d3730` | pendente (SHA1 desta estacao FC:97 ≠ Play 71:F3) | 2026-11-26 |
| 52 | 2.11 | `aab/bot_pan_vitaguard_v2.11_vc52_22-09-26_10-42.aab` | `ae786592cd6d919e2d0e55b5d3ec40d8a9a06ddcbc99de4fb8dd0d5736771cbf` | **pendente** (SHA1 desta estacao ≠ doc 71:F3) | 2026-09-22 |
| 50 | 2.09 | `aab/bot_pan_vitaguard_v2.09_vc50_03-07-26_play.aab` | ver `aab/bot_pan_vitaguard_v2.09_vc50_03-07-26_play.aab.sha256` | Teste interno | 2026-07-03 |

### Notas da versao 52 (Play Console)

- Escala do cuidador + busca de cuidador + chat direto
- Teclado: `softwareKeyboardLayoutMode=resize` (CO3.P5)
- Perfis operador web / cuidador (plano CO)
- SHA1 desta estacao (`~/.secrets/Chave_vitaguard.keystore`, alias `vitaguard-key`): `FC:97:E6:C1:4C:B7:CC:8A:23:8E:F8:D3:78:E1:F6:68:22:15:99:C9`
- SHA1 documentada do ultimo Play (vc50): `71:F3:7F:38:F9:53:91:22:DA:AF:6C:5F:98:96:8D:49:C5:AB:E4:99` — conferir no Console antes de enviar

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
| 73 | `apk/bot_pan_vitaguard_v2.33_vc73_04-12-26_07-01.apk` | SHA256 `cf33a9aed476803da49a99bf5014e0f7861b4b82044b184355ff81ca151150bd`. Pacote `br.gov.sp.franca.vitaguard`. versionName `2.33`. App Link do SMS. |
| 72 | `apk/bot_pan_vitaguard_v2.32_vc72_03-12-26_14-03.apk` | SHA256 `296f011ef9f54858ca2d9f8a655bf0526742b45a73d1d58d0f52ea1a3291abf2`. Pacote `br.gov.sp.franca.vitaguard`. versionName `2.32`. |
| 70 | `apk/bot_pan_vitaguard_v2.30_vc70_26-11-26_09-50.apk` | SHA256 `4e7d78979c67db542254613bb2c6893163f0aa595f3339b5b46c155eddc44dad`. Pacote `br.gov.sp.franca.vitaguard`. |
| 52 | `apk/bot_pan_vitaguard_v2.11_vc52_22-09-26_10-41.apk` | Assinado upload key local (`FC:97…`); uninstall se APK anterior era debug |
| 50 | `apk/bot_pan_vitaguard_v2.09_vc50_02-07-26_08-23.apk` | Build local pre-Play signing unificado |

## Credenciais de assinatura

Ver `apps/mobile/signing/README.md` — keystore **nao** vai para o git.
