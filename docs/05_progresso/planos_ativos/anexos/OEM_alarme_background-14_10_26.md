# Anexo — Protecao OEM e alarme em background

> Anexo do plano `protecao_oem_alarme_background-14_10_26-11_51.md`
> Tambem referencia da Auditoria **S2.P8** (hotfix + Guia Xiaomi).
> Fonte bruta: `docs/05_progresso/pendencias/Diagnostico_OEM_alarme_background_2026-10-14.md`

## Decisao 14/10/2026 (hibrido)

| Escopo | Onde vive |
|--------|-----------|
| S0 (mic, catch, baseline) + Guia Xiaomi MVP | Auditoria **S2.P8** (linha vigente) |
| Obs, OemSettings, protection-state, FSI fail-loud, FGS, heartbeat, multi-OEM | Linha 6 concorrente (plano OEM S1–S3) |

## Principio

> Degradar evidencia (sem GPS, sem audio) e aceitavel. **Perder o alerta do titular nunca e.**
> No contato: sem protecao OEM completa, o app deve **avisar** e oferecer teste — nunca fingir que esta seguro.

## Arquitetura (6 camadas — entregar por onda)

```text
 L1 Deteccao        → fabricante, marca, modelo, API, GMS?          (S1)
 L2 Perfis OEM      → JSON embutido (+ gancho remoto)               (S2.P1)
 L3 Estado          → OK | FALTA | NAO_VERIFICAVEL                  (S2.P3)
 L4 Acoes nativas   → OemSettings (Kotlin, padrao Overlay)          (S2.P2)
 L5 Interface       → guia + banner + Testar protecao               (S2.P4)
 L6 Observabilidade → log local, ExitInfo, heartbeat                (S1 + S3.P3)
```

Cada camada tem teste proprio. Falha em L4 nao derruba L3 (item vira NAO_VERIFICAVEL + "Ja fiz").

## Perfil Xiaomi (prioridade UAT)

```json
{
  "id": "xiaomi",
  "match": { "manufacturer": ["xiaomi"], "brand": ["xiaomi", "redmi", "poco"] },
  "steps": [
    { "id": "notifications", "kind": "NOTIFICATIONS", "verifiable": true },
    { "id": "fsi", "kind": "FULL_SCREEN_INTENT", "verifiable": true },
    { "id": "battery", "kind": "BATTERY_EXEMPT", "verifiable": true },
    { "id": "autostart", "kind": "AUTOSTART", "verifiable": false },
    { "id": "popup", "kind": "BG_POPUP", "verifiable": "best-effort" },
    { "id": "lockscreen", "kind": "LOCKSCREEN", "verifiable": "best-effort" },
    { "id": "pin", "kind": "PIN_RECENTS", "verifiable": false }
  ]
}
```

Perfil **generico** obrigatorio para qualquer fabricante desconhecido: notificacoes + FSI + bateria.

## Ordem fixa de pedido (L3)

1. Notificacoes (Android 13+)
2. Localizacao em uso
3. Localizacao o tempo todo (so se necessario ao fluxo de rastro pos-push)
4. Microfone
5. FSI (API 34+)
6. Sobreposicao (so se bolha ativa)
7. Isencao de bateria
8. Passos do perfil OEM (autostart etc.)

Pedir **uma por vez**, a partir de tela dedicada — nunca no `import` de `register-panic-background.ts`.

## Degradacao (nunca bloquear disparo)

| Negacao | Comportamento |
|---------|----------------|
| Sem GPS FG/BG | Alerta sai sem posicao / sem rastro; painel sinaliza |
| Sem microfone | Alerta sai sem audio; loga permissao |
| Sem FSI | Notificacao na bandeja; UI pede toque; banner "protecao incompleta" |
| Sem autostart OEM | Banner + guia; heartbeat detecta morte silenciosa (S3) |

## S0 — Detalhe do hotfix do microfone

**Bug original:** `result.status ?? granted ? 'granted' : 'denied'` — `??` antes do ternario faz qualquer `status` nao nulo virar granted.

**Estado em 14/10/2026:** `permissions.ts` mistura a correcao sugerida com o corpo antigo (`status` indefinido, `canAskAgain` duplicado). Tratar como **arquivo inconsistente** ate S0.P1.

**Correcao alvo:**

```ts
export async function requestMicrophonePermission(): Promise<boolean> {
  const result = await Audio.requestPermissionsAsync();
  if (result.granted || result.status === 'granted') return true;
  const canAskAgain = result.canAskAgain !== false;
  Alert.alert(
    'Permissao negada',
    canAskAgain
      ? 'O app precisa do microfone para gravar audio em caso de emergencia.'
      : 'Abra as configuracoes do app para permitir o uso do microfone.',
    [
      { text: 'Abrir configuracoes', onPress: () => Linking.openSettings() },
      { text: 'Cancelar', style: 'cancel' },
    ],
  );
  return false;
}
```

Teste: mock `requestPermissionsAsync` → `{ status: 'denied', granted: false }` → `false`.

## OemSettings — regra de abertura

- Nunca confiar so em `resolveActivity` (Android 11+ package visibility).
- `try { startActivity(candidato) } catch { proximo }`; esgotou → `ACTION_APPLICATION_DETAILS_SETTINGS`.
- Candidatos Xiaomi/Huawei/Oppo/Vivo/Transsion: lista no diagnostico secao 6.1; versionar e atualizar com telemetria S1.

## AppOps MIUI (opcional, best-effort)

`checkOpNoThrow` ops 10020/10021 via reflexao — pode sumir em HyperOS novo. Se `null` → NAO_VERIFICAVEL + teste real. **Nao** usar como unica prova de protecao.

## Portoes de aceite (resumo)

| Onda | Portao |
|------|--------|
| S0 | Mic denied → false; vitaguard compila; baseline Poco escrita |
| S1 | 8 h background Poco com log/ExitInfo util |
| S2 | Leigo &lt; 5 min na Poco; Testar protecao OK |
| S3 | App morto + tela bloqueada: alerta acende na Poco e em 1 aparelho stock; Forcar parada → aviso painel |

## Checklist manual Poco F5 (HyperOS / Android 15)

Usar no aceite S0.P3 e S2.P4:

- [ ] Autostart VitaGuard ligado
- [ ] Bateria: Sem restricoes
- [ ] Notificacoes + canal emergencia com som
- [ ] FSI concedido (API 34+)
- [ ] Overlay se bolha usada
- [ ] App morto (swipe recentes): alerta de teste chega?
- [ ] Outro app em 1º plano: chega?
- [ ] Tela bloqueada: acende / abre FSI?
- [ ] Apos Forcar parada: so heartbeat (S3) detecta

## Baseline Poco F5 (S2.P8)

Roteiro fixo para medir antes e depois do guia (mesmo aparelho, mesma conta contato, alerta disparado
pelo titular de teste). Preencher no aceite da S2 com o APK do guia instalado.

| Cenario | Antes do guia (APK vc65) | Depois do guia | Observacao |
|---------|--------------------------|----------------|------------|
| App em 1o plano | | | |
| App em background (outro app aberto) | | | |
| App morto (arrastado dos recentes) | relato UAT 14/10: nao toca | | |
| Tela bloqueada, app morto | | | |
| Botao "Testar protecao" (alarme local 20 s, app morto) | n/a | | |

Versao HyperOS/Android, data e quem testou: ____.

Guia entregue (S2.P8): tela `Protecao do aparelho` (`app/device-protection.tsx`, acesso em Permissoes
de alerta). Perfil `xiaomi` (Xiaomi/Redmi/Poco): notificacoes, FSI, bateria (verificaveis), inicio
automatico e travar nos recentes ("Ja fiz"), pop-up em segundo plano e tela de bloqueio (best-effort,
"Ja fiz"). Perfil `generico` para os demais. `OverlayPermission.openOemSettings(kind)` tenta os
componentes MIUI (`AutoStartManagementActivity`, `PermissionsEditorActivity`, `HiddenAppsConfigActivity`)
com `startActivity` + `catch` e cai nos detalhes do app. "Testar protecao" agenda alarme local no canal
`emergency-alerts-v3`; no modo discreto o texto e de lembrete de refeicao. Limite: o teste local nao
prova a entrega do push FCM com app morto (isso e Linha 6, heartbeat S3).

## Relacao com Auditoria S2

| Auditoria S2 | Este plano |
|--------------|------------|
| Verdade do status (ACK, rejected, delivery) | Entrega fisica no aparelho |
| SSE / SLA / origem imutavel | OEM / FSI / bateria / heartbeat |
| Nao duplicar P1–P7 | Complementa com cadeia ao contato |
