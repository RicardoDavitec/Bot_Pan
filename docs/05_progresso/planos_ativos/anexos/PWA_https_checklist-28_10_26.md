# Anexo — Checklist HTTPS / PWA (F2.S101.P1)

> Plano Linha 9 · `pwa_paliativo_pre_ios-28_10_26-11_21.md`

PWA exige origem segura (HTTPS ou localhost). Servidor de producao-teste ja usa nginx TLS.

| # | Item | Onde | Status |
|---|------|------|--------|
| 1 | `manifest.webmanifest` servido em HTTPS | `apps/web/public/manifest.webmanifest` | codigo |
| 2 | Link `<link rel="manifest">` no HTML | `apps/web/index.html` | codigo |
| 3 | Icones 192 / 512 / apple-touch | `apps/web/public/icons/` | codigo |
| 4 | `theme-color` / `apple-mobile-web-app-capable` | `index.html` | codigo |
| 5 | Certificado valido no nginx (VM067) | deploy existente | operacional — conferir no F4.S1 |
| 6 | Service worker so registra em secure context | F2.S101.P2 | seguinte |
| 7 | `start_url` `/pwa` sob o mesmo host | manifest | codigo |

**Nao fazer nesta estacao:** alterar certificados no servidor (usuario/ops).
