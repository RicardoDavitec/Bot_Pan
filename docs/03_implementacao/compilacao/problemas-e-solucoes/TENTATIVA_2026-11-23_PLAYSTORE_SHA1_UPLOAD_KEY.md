# Tentativa tecnica - 2026-11-23 - AAB rejeitado: upload key SHA1 incorreta

## Tentativa executada

- AAB: `releases/mobile/aab/bot_pan_vitaguard_v2.29_vc69_23-11-26_10-19.aab`
- Build: `npm run build:mobile:aab:vitaguard` com `apps/mobile/signing/Chave_Vitaguard.keystore` (alias `vitaguard-key`)
- Pacote: `br.gov.sp.franca.vitaguard`
- Versao: `2.29` / versionCode `69`

## Falha

Play Console:

- Esperado: `SHA1 71:F3:7F:38:F9:53:91:22:DA:AF:6C:5F:98:96:8D:49:C5:AB:E4:99`
- Enviado: `SHA1 FC:97:E6:C1:4C:B7:CC:8A:23:8E:F8:D3:78:E1:F6:68:22:15:99:C9`

## Diagnostico

| Fonte | SHA1 |
|-------|------|
| Play (Upload key certificate) | `71:F3:…` |
| `~/.secrets/Chave_vitaguard.keystore` | `FC:97:…` (mesmo arquivo em `apps/mobile/signing/`) |
| `~/.secrets/google-play-upload-key.bin` | nao e JKS/PKCS12/PEM legivel com as senhas locais |

Causa: a upload key registrada no app **nao** e a keystore presente nesta estacao. Ja observado em `SESSAO_2026-09-22_apk_usb_vitaguard.md`.

## Caminhos

1. **Recuperar** o keystore que gera `71:F3:…` (backup da epoca do AAB `v2.09_vc50_*_play`), colocar em `apps/mobile/signing/`, alinhar `keystore.properties` (alias/senhas) e rebuild do AAB.
2. **Reset da upload key** no Play Console (Integridade do app), enviando o PEM da chave atual:
   - `releases/mobile/aab/upload_certificate_FC97_vitaguard-key.pem`
   - Apos aprovacao do Google, o Console passa a exigir `FC:97:…` e o AAB `vc69` (ou um novo build) pode ser reenviado.

## Proximo passo operacional

PO/infra: escolher (1) ou (2). Sem uma das duas, nenhum rebuild nesta maquina sera aceito pelo Play.
