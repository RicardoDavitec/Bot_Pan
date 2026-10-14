# Tentativa tecnica - 2026-05-11 - Upload AAB rejeitado por assinatura SHA1 incorreta

## Tentativa executada
- Contexto: envio de AAB do app VitaGuard para rascunho de producao no Google Play Console.
- Build realizado com:
  - `./scripts/build-mobile-aab.sh vitaguard`
- AAB enviado:
  - `releases/mobile/aab/bot_pan_vitaguard_v1.0.1_vc6_11-05-26_07-07.aab`

## Falha ou resultado observado
- Play Console rejeitou o bundle com erro de certificado de assinatura:
  - Esperado: `SHA1 F5:A8:B2:C3:48:E0:01:BA:1B:80:64:93:ED:A4:1E:F9:A8:0B:42:B8`
  - Enviado: `SHA1 A6:B7:1B:B8:6D:90:C1:F1:07:79:F1:A4:A2:E7:A9:6E:BB:39:AA:3E`

## Diagnostico tecnico
1. O projeto usa `keystore.properties` no build release Android:
   - `apps/mobile/android/keystore.properties`
2. O `storeFile` configurado e relativo ao modulo `app`:
   - `storeFile=release.keystore`
   - arquivo real: `apps/mobile/android/app/release.keystore`
3. Fingerprint da keystore release atual (confirmado com `keytool`):
   - `SHA1: A6:B7:1B:B8:6D:90:C1:F1:07:79:F1:A4:A2:E7:A9:6E:BB:39:AA:3E`

## Causa raiz
- O AAB foi assinado com uma upload key diferente da upload key esperada pelo app no Play Console.
- Nao e possivel "escolher" uma SHA1 arbitraria no mesmo par de chaves; a SHA1 e derivada da chave privada.

## Mudanca aplicada
- Ajustado o caminho do `storeFile` para a nova keystore:
  - `apps/mobile/android/keystore.properties` -> `storeFile=../vita-guard-release.keystore`
- Acao de correção definida:
  1. Recuperar a keystore original que gera `SHA1 F5:A8:...` e apontar no `keystore.properties`; ou
  2. Solicitar reset da upload key no Play Console para aceitar a keystore atual `A6:B7:...`.

## Observacao adicional
- A nova keystore gerada em `apps/mobile/android/vita-guard-release.keystore` possui:
  - `SHA1: 27:75:7A:C5:77:DF:8B:06:1E:EE:4E:0E:02:E7:BF:D6:95:B8:38:2B`
- Esta SHA1 nao e a mesma exigida pelo Play Console (`F5:A8:...`).
- Certificado publico exportado para reset da upload key:
  - `apps/mobile/android/upload_certificate.pem`

## Proximo item do plano/checklist
1. Abrir `Play Console > Setup > App integrity` e confirmar qual certificado esta exigido em "Upload key certificate".
2. Se a chave `F5:A8:...` nao estiver disponivel localmente, iniciar reset da upload key com o PEM da chave atual.
3. Gerar novo AAB apos definicao da chave aceita pelo Play e repetir upload.