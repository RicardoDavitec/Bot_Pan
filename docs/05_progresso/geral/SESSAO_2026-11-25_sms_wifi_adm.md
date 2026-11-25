---
id: SESSAO-2026-11-25-sms-wifi-adm
tipo: sessao
titulo: SMS Gateway no Wi-Fi ADM + MAC hardware fixo
data: 2026-11-25
autor: Ricardo
---

# Sessão 2026-11-25 — SMS no Wi-Fi ADM

## Sumário executivo

Celular do chip Algar saiu da ponte USB/estação e passou a operar só no Wi-Fi **ADM** (`172.21.220.67:8080`). Documentação OPS-001 / ARQ-002 atualizada. Testes de conexão pelo painel/VM067 OK. MAC de hardware da rede ADM fixado e registrado (`d8:68:a0:5e:1a:ae`) em docs, `.env` local e `.env.example`.

## Commits da sessão

| SHA | Mensagem |
|-----|----------|
| `ace9ecb` | style(web): titulo Eventos ao Vivo vira EVENTOS |
| `4475678` | docs(ops): servidor SMS no wifi ADM sem ponte USB |
| `4ab0617` | docs(ops): MAC hardware fixo do chip SMS na ADM |

## Problemas

- Estação `172.21.200.x` não alcança o celular no ADM (filtro de intranet); diagnóstico válido só no VM067 / painel.
- Reserva DHCP (MAC → IP) e ACL TCP 8080 só de `172.21.31.167` ainda dependem da TI de rede — não configuráveis no Bot_Pan/VM067.

## Decisões

- Topologia ativa: Wi-Fi ADM direto; USB/`adb`/`portproxy` = contingência (OPS-001 §3).
- Privacidade Wi-Fi do Galaxy: **Usar MAC do dispositivo**; referência `SMS_DEVICE_WIFI_MAC=d8:68:a0:5e:1a:ae`.
- Fallback Twilio permanece ligado nesta topologia.

## Próximas ações

1. Pedir à TI: reserva DHCP `d8:68:a0:5e:1a:ae` → `172.21.220.67`.
2. Pedir à TI: ACL `172.21.31.167` → `172.21.220.67:8080/tcp` (demais origens negadas).
3. Manter celular com bateria sem restrição / Local Server ligado / carregador (risco Doze).
4. Seguir plano vigente em `docs/05_progresso/planos_ativos/README.md`.
