# Gap — Cliente web / PWA paliativo (pre-iOS)

> Criado: 28/10/2026 11:47 (Linha 9 · S0.P2).
> Plano: `docs/05_progresso/planos_ativos/pwa_paliativo_pre_ios-28_10_26-11_21.md`
> Matriz: `docs/05_progresso/planos_ativos/anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`

## Objetivo deste arquivo

Listar **lacunas** de regra de negocio formal para o cliente web (PWA). **Nao inventa RN** —
so aponta o que falta documentar em `RN-BP-*` / `DOMINIO_REGRAS_NEGOCIO.md` antes do aceite S5.

## Lacunas identificadas


| ID gap | Tema | Situacao atual | Acao sugerida (PO) |
|--------|------|----------------|--------------------|
| GAP-PWA-01 | Existencia de cliente iOS | Manuais: “hoje so Android” | Formalizar: iOS via **PWA paliativa** ate IPA |
| GAP-PWA-02 | Paridade funcional APK × PWA | So na matriz congelada da Linha 9 | RN ou secao: PWA = essencial foreground; OEM/FSI so APK |
| GAP-PWA-03 | Roteamento de instalacao | Portal so fala APK | RN operacional: Android→APK; iOS/incomum→PWA; override manual |
| GAP-PWA-04 | Ciencia do usuario | Texto rascunho no anexo | Aceitar copy UI (abaixo) ou redigir antes de S3 |
| GAP-PWA-05 | Push web | RN-031 fala Expo/canal Android | Esclarecer: Web Push best-effort; SMS permanece; Expo/FCM do APK intacto |
| GAP-PWA-06 | Disparo sem permissao GPS/mic | Espirito APK (nao bloquear titular) | Confirmar mesma regra na PWA (matriz ja diz) |
| GAP-PWA-07 | Aparencia e telas a mais na PWA | Pedido PO 03/11/2026: deixar a PWA parecida com o APK no que o browser permite | Nao e RN nova. Extensao **F2.S105–F2.S110** reusa os paths do APK. OEM, FSI, bolha e app morto continuam so no APK. Formalizar em RN so se o PO pedir antes de **F4.S1** |

## Texto de ciencia do usuario (UI) — proposto S0.P2

Usar no portal (`/portal/app` ramo iOS/PWA) e na shell PWA (banner/aviso):

> No iPhone e em outros aparelhos sem o aplicativo Android, você usa a versão web (PWA). Ela permite pedir socorro e responder alertas com o navegador aberto ou com o atalho na tela inicial. Recursos de proteção avançada (alarme com o app fechado, configurações do fabricante) existem **somente no aplicativo Android (APK)**.

Constante sugerida no codigo (S3+): `PWA_CIENCIA_LIMITACOES` em `apps/web/src/lib/`.

### Camuflagem (F2.S111)

- PWA: toggle em Configuracoes + UI cosmética + `triggerMode=CAMOUFLAGE` (RN-033 no titular; **RN-044** para contatos/cuidadores/ops).
- Titular **nunca** recebe alarme do próprio acionamento (**RN-043**).
- Ícone/launcher camuflado: continua só no APK.

## Fora deste gap

- Escrever RN-BP novas sem pedido do PO
- Alterar matriz congelada S0.P1
