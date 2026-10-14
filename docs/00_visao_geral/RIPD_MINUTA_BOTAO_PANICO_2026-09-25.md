# Minuta — Relatório de Impacto à Proteção de Dados (RIPD)

**Serviço:** Botão do Pânico municipal / VitaGuard (Bot_Pan)  
**Controlador:** Prefeitura Municipal de Franca  
**Data da minuta:** 25/09/2026  
**Status:** minuta técnica para o encarregado e a Administração. **Não** substitui o RIPD protocolado.

## 1. Tratamentos descritos

| Tratamento | Base (a validar pelo jurídico) | Dados |
|------------|--------------------------------|-------|
| Alerta de pânico | Execução de política pública / proteção da vida | Identidade do titular, localização, áudio de emergência, contatos |
| Pedido de socorro de saúde | Atenção à saúde | Identidade, dado de saúde declarado, localização, matrícula SIGS quando houver |
| Painel operacional | Atribuição legal do serviço | Os mesmos, acessíveis a operador autenticado |

Não misturar no mesmo parágrafo a finalidade policial (190) e a clínica (192).

## 2. Encarregado

A política de cookies da Prefeitura cita o encarregado municipal. Esta minuta **não** altera essa designação. O serviço deve constar no processo interno com o mesmo contato institucional.

## 3. Riscos e medidas já no código

- Dois bancos (Bot_Pan ≠ SAMU).
- Integração fail-closed (flags no SAMU).
- Políticas públicas e aceite no login (24/09/2026).
- Sem API paga de mapa em loop.

Pendências: trilha específica “quem leu endereço de vítima”; cadeia ICP/WORM (roadmap).

## 4. Transferência internacional

OSRM/Nominatim locais preferidos. Geocoding/Directions Google, se ligados, são pontuais na chave servidor — registrar no RIPD final se permanecerem.

## 5. Próximo ato administrativo

Protocolar esta minuta (ou versão jurídica) como RIPD do serviço e arquivar o aceite do encarregado. Sem dado de titular neste arquivo.
