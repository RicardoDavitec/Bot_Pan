# Plano — Integracao rastreador veicular Teltonika FMC130 (VitaGuard / Bot_Pan)

> **Publico-alvo:** Prefeitura de Franca, SAMU, gestores de contrato, equipe tecnica de TI e operacao.  
> **Objetivo:** justificar e planejar a **complementacao** do rastreamento por celular (ja existente) com **hardware veicular dedicado**, integrado ao mesmo painel VitaGuard.  
> **Status:** proposta tecnica — **nao implementado** em codigo (Fase 8.3 / evolucao P4).  
> **Data:** 2026-07-02

---

## Sumario executivo (decisores)

O VitaGuard **ja rastreia viaturas e estacoes moveis pelo smartphone** (APK vc50, foreground service, fila offline, mapa ao vivo). Essa solucao e **adequada para piloto, baixo custo inicial e cobertura do cidadao em alerta**.

Para **operacao critica 24h do SAMU** — ambulancia em deslocamento, tela bloqueada, 4G oscilante, operador com multiplas funcoes — a experiencia de campo e a literatura de telemetria indicam **limites estruturais do celular** que nao se eliminam apenas com melhorias de software.

A proposta e um modelo **hibrido**:

| Camada | Tecnologia | Papel |
|--------|------------|-------|
| **Cidadao / alerta pessoal** | Celular VitaGuard | Panico, saude, sub-eventos GPS, audio |
| **Viatura / estacao movel** | Teltonika FMC130 (ou equivalente homologado) | Posicao continua, ignicao, telemetria veicular |
| **Central de operacao** | Painel VitaGuard (web) | Mapa unificado, metricas, historico |

**Beneficio principal para o municipio:** trilha de viatura **confiavel para auditoria, SLA e resposta a ocorrencia**, sem substituir o app que o cidadao ja usa. **Um unico painel**, duas fontes de GPS complementares.

**Investimento incremental:** hardware + instalacao + chip M2M por viatura; integracao software estimada em **1 sprint backend + 1 sprint validacao operacional** (detalhes na secao 8).

---

## 1. Contexto — o que o VitaGuard ja faz hoje

### 1.1 Rastreamento por celular (implementado — P4 / 8.2)

| Recurso | Descricao |
|---------|-----------|
| Estacao movel | Task GPS em background, FGS Android, envio ~30 s, fila offline |
| Alerta pânico/saude | Sub-eventos 30 s / 15 m, trilha tracejada no mapa admin |
| Backend | `StationPosition`, SSE `/stations/stream`, geofence, viagens, paradas |
| Mapa | Trilha **solida** (estacao) vs **tracejada** (usuario em alerta) |

Referencia tecnica: [PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md), APK **vc50**.

### 1.2 Limites observados em campo (justificativa honesta)

Durante QA e operacao real, mesmo apos melhorias de rede (timeout, NetInfo, fila offline), persistem riscos **inerentes ao smartphone**:

| Risco | Impacto operacional SAMU |
|-------|--------------------------|
| Android encerra/suspende app (Doze, fabricante) | **Buraco na trilha** durante corrida |
| Bateria do aparelho | Viatura parada sem posicao se celular descarregar |
| Celular pessoal/corporativo compartilhado | Operador leva aparelho; viatura fica sem rastreio |
| GPS interno do phone (cabine metalica) | Acuracia pior; amostras **descartadas** (> 80 m) |
| 4G compartilhado com voz/dados do operador | Instabilidade de envio HTTP intermitente |
| Reinicio pos-reboot | FGS de localizacao exige **abrir app** (Android 12+) |
| Dependencia humana | Esquecer de iniciar rastreio, permissao revogada |

> **Mensagem para o cliente:** o celular continua sendo a melhor opcao para **alerta do cidadao** e **fase piloto de frota**. Para **conta publica, auditoria de deslocamento e SLA de emergencia**, o rastreador veicular reduz risco institucional.

---

## 2. Por que Teltonika FMC130 (ou equivalente da mesma classe)

### 2.1 Perfil do dispositivo

O **Teltonika FMC130** e um rastreador **4G LTE** para instalacao fixa em veiculo, com:

- GNSS multi-constelacao (GPS, GLONASS, Galileo, BeiDou)
- Alimentacao **12/24 V** da bateria da viatura (+ bateria interna de backup)
- Entradas/saidas digitais (ignicao, sirene, portas — conforme instalacao)
- Acelerometro (eventos de conducao, colisao — configuravel)
- Bluetooth (sensores externos, OBD adaptador opcional)
- Protocolo **Teltonika AVL** (Codec 8/8E) — padrao de mercado em frotas publicas
- Configuracao remota (FOTA) e registro em plataformas compatíveis

**Nota de licitacao:** o plano e **agnosticamente Teltonika**; qualquer AVL com protocolo documentado (Concox, Queclink, Suntech) pode ser integrado pelo mesmo gateway, desde que homologado pela TI municipal.

### 2.2 Comparativo tecnico — FMC130 vs celular VitaGuard

| Criterio | Teltonika FMC130 | Celular (VitaGuard vc50) |
|----------|------------------|---------------------------|
| **Proposito** | Telematica veicular 24/7 | App multiuso (alerta + rastreio) |
| **Alimentacao** | Bateria da viatura | Bateria do aparelho |
| **GPS** | Antena dedicada / posicao otimizada | Chip interno; cabine atenua sinal |
| **Frequencia posicao** | Configuravel (ex. 5–30 s fixo) | ~30 s + filtros acuracia/distancia |
| **Background** | Nativo, sem permissao do usuario | FGS + permissoes + excecao bateria |
| **Pos-reboot** | Retoma automaticamente | Requer intervencao (Android 12+) |
| **Rede** | Chip M2M dedicado | Compartilha com uso humano |
| **Ignicao motor** | Entrada fisica ou virtual | Nao disponivel |
| **Auditoria** | IMEI fixo por viatura | Usuario/dispositivo variavel |
| **Custo inicial/viatura** | Medio (hardware + instalacao) | Baixo (app existente) |
| **Custo de falha operacional** | Baixo | **Alto** (trilha incompleta em emergencia) |

### 2.3 Comparativo funcional — o que muda para o SAMU

| Necessidade operacional | Celular sozinho | Com FMC130 |
|-------------------------|-----------------|--------------|
| Saber **onde esta a ambulancia agora** | Sim (com ressalvas) | **Sim, continuo** |
| Historico **confiavel** para sindicancia/contrato | Fragil | **Robusto** |
| Detectar **saida da base** (geofence) | Sim, se GPS ativo | **Sim**, com ignicao + GPS |
| Tempo em local de atendimento (parada) | Sim (metricas 8.2.g/h) | **Sim**, com menos gaps |
| Provar deslocamento em auditoria TCE/CGM | Dificil com buracos | **Facilitado** |
| Operador **nao precisa lembrar** de abrir app | Nao | **Sim** |
| Alerta cidadao fora da viatura | **Sim** | Nao (nao e o papel do AVL) |

---

## 3. Modelo hibrido recomendado (visao para Prefeitura e SAMU)

```mermaid
flowchart LR
  subgraph cidadao [Cidadao e equipe a pe]
    APP[VitaGuard Mobile]
  end

  subgraph viatura [Viatura SAMU / frota]
    FMC[Teltonika FMC130]
  end

  subgraph ingest [Camada de ingestao municipal]
    GW[Gateway AVL TCP ou Traccar]
  end

  subgraph vitaguard [VitaGuard]
    API[Backend Bot_Pan]
    WEB[Painel /admin/eventos]
  end

  APP -->|HTTP JWT sub-eventos| API
  FMC -->|Codec 8 LTE| GW
  GW -->|Webhook REST API Key| API
  API --> WEB
```

### 3.1 Papel de cada fonte no mapa

| Fonte | Visual no mapa | Uso |
|-------|----------------|-----|
| `MOBILE` (estacao) | Trilha **solida** azul | Piloto, reserva, viatura sem AVL |
| `AVL` (FMC130) | Trilha **solida** azul escuro / badge "AVL" | **Fonte oficial** da viatura |
| Alerta usuario | Trilha **tracejada** vermelha/laranja | Panico/saude cidadao |

Regra operacional sugerida: quando a viatura tiver FMC130 ativo, o painel **prioriza AVL** sobre celular para posicao da estacao movel (celular vira backup).

---

## 4. Integracao com o backend Bot_Pan (plano tecnico)

### 4.1 O que reutilizar (sem reinventar)

O backend **ja possui** o pipeline necessario para exibir e analisar posicoes:

| Componente existente | Caminho / endpoint |
|---------------------|-------------------|
| Posicao estacao | `POST /stations/me/position` |
| Batch offline | `POST /stations/me/positions/batch` |
| Mapa tempo real | `GET /stations/map` + SSE `/stations/stream` |
| Historico | Tabela `StationPosition` |
| Metricas | Geofence, `StationTrip`, `StationServiceStop` |
| Config GPS | `app-settings.json` + `/stations/tracking-config` |

A integracao AVL **alimenta o mesmo modelo** `StationPosition`, evitando segundo mapa ou duplicacao de UX.

### 4.2 Extensao de dados proposta (Prisma)

```prisma
enum StationPositionSource {
  MOBILE
  AVL
}

model Station {
  // ... campos existentes ...
  trackerDeviceImei   String?  @unique @map("tracker_device_imei")
  trackerAvlEnabled   Boolean  @default(false) @map("tracker_avl_enabled")
  trackerAvlModel     String?  @map("tracker_avl_model")  // ex. "FMC130"
}

model StationPosition {
  // ... campos existentes ...
  source     StationPositionSource @default(MOBILE)
  speedKmh   Float?                @map("speed_kmh")
  ignition   Boolean?
  rawPayload Json?                 @map("raw_payload")  // auditoria opcional
}
```

### 4.3 Novo endpoint de ingestao (device → servidor)

**Proposta:** `POST /stations/avl/position` (autenticacao por **API Key por viatura** ou por frota, nao JWT de usuario).

```json
{
  "imei": "352094089123456",
  "latitude": -20.5389,
  "longitude": -47.4012,
  "accuracyM": 5,
  "speedKmh": 42.5,
  "ignition": true,
  "capturedAt": "2026-07-02T14:30:00.000Z"
}
```

Fluxo:

1. Gateway AVL recebe pacote Codec 8 do FMC130.
2. Gateway resolve `imei` → `Station.id` (cadastro admin).
3. Gateway chama `POST /stations/avl/position` com API Key municipal.
4. Backend executa `persistPosition()` existente + emite SSE.
5. Metricas (geofence, viagem, parada) rodam **iguais** as do mobile.

**Seguranca:** API Key rotacionavel, IP allowlist do gateway, HTTPS, rate limit, log de auditoria.

### 4.4 Gateway AVL (opcoes)

| Opcao | Pros | Contras |
|-------|------|---------|
| **Traccar** (open source) | Maduro, suporta Teltonika, webhook HTTP | +1 servico Docker |
| **Servico NestJS TCP** (Codec 8) | Controle total, sem vendor lock | Desenvolvimento + manutencao protocolo |
| **Flespi / Wialon** (SaaS) | Rapido | Custo recorrente, dados fora se nao self-host |

**Recomendacao municipal:** **Traccar self-hosted** no mesmo VPS/docker da Prefeitura + forwarder leve para Bot_Pan — equilibrio entre prazo e soberania dos dados.

### 4.5 Admin Web — cadastro

Extensao em `/admin/estacoes` (estacao movel):

- Campo **IMEI** do rastreador
- Toggle **“Rastreador veicular (AVL) ativo”**
- Modelo / observacoes de instalacao
- Indicador de **ultima posicao AVL** vs **ultima posicao mobile**
- Status: online / offline (> N min sem posicao)

---

## 5. Beneficios institucionais (argumentos para contrato)

### 5.1 Transparencia e prestacao de contas

- Trilha continua vinculada a **viatura identificada (IMEI)**, nao a funcionario ou aparelho pessoal.
- Exportacao de historico alinhada a exigencias de **TCE**, **CGM** e relatorios de contrato de gestao.
- Reducao de contestacao: “a ambulancia nao estava no local” → evidencia independente do celular.

### 5.2 Operacao SAMU

- Central ve **deslocamento real** durante ocorrencia, com menos atraso e menos buracos.
- Correlacao **ignicao + movimento** distingue viatura parada em atendimento vs desligada na base.
- Base para indicadores: tempo de resposta, tempo na cena, km por plantao (ja preparado em 8.2.g/h).

### 5.3 Continuidade do servico publico

- Funciona com tela bloqueada, app fechado, operador atendendo paciente ou em radio.
- Sobrevive a troca de turno **sem depender** de login no celular.
- Chip M2M corporativo: prioridade operacional vs plano consumer.

### 5.4 Seguranca patrimonial

- Deteccao de uso indevido fora de area (geofence + ignicao).
- Eventos de acelerometro ( freada brusca ) — politica interna de direcao defensiva.
- Dispositivo **preso ao veiculo** — menor risco de furto do ativo de rastreamento.

---

## 6. O celular continua necessario — mensagem equilibrada

Para nao parecer “vender hardware”, deixar explicito:

| Cenario | Solucao correta |
|---------|-----------------|
| Morador aciona panico em casa | **Celular** |
| Equipe de saude comunitaria a pe | **Celular** |
| Viatura SAMU em plantao 24h | **FMC130 + celular backup** |
| Piloto com 2 ambulancias, orcamento limitado | **Celular** (fase 1) → AVL (fase 2) |

O VitaGuard **nao substitui** o investimento em AVL onde a criticidade exige; **complementa** com alerta humano e camada civica.

---

## 7. Estimativa de rollout por fases

### Fase A — Piloto (2 viaturas SAMU)

| Item | Entrega |
|------|---------|
| Aquisicao | 2× FMC130 + instalacao + 2× chip M2M |
| Software | Gateway Traccar + endpoint `/stations/avl/position` |
| Admin | Cadastro IMEI + indicador fonte AVL |
| QA | 1 semana comparando trilha AVL vs celular no mesmo mapa |
| Criterio de sucesso | ≥ 95% cobertura temporal da trilha AVL em plantao 12 h |

### Fase B — Frota SAMU + Guarda (escala)

- Lote licitacao hardware + instalacao padronizada
- API Key por secretaria (SAMU / Guarda / Defesa Civil)
- SLA monitoramento: alerta se viatura > 3 min sem posicao em plantao

### Fase C — Inteligencia operacional

- Dashboard: km/dia, tempo fora da base, paradas > N min
- Integracao ignicao com metricas de viagem existentes
- Relatorio mensal automatico para gestao (PDF/CSV)

---

## 8. Custos (ordem de grandeza — referencia licitacao)

Valores ilustrativos para **planejamento**; substituir por cotacao formal.

| Item | Faixa estimada (BRL) | Observacao |
|------|------------------------|------------|
| FMC130 (unit.) | R$ 400 – R$ 700 | Volume e contrato |
| Instalacao (unit.) | R$ 150 – R$ 300 | Cabeamento ignicao |
| Chip M2M / mes | R$ 15 – R$ 35 | Dados baixo volume |
| Gateway Traccar | R$ 0 (self-host) | Infra existente VPS |
| Integracao VitaGuard | Esforco interno / contrato TI | ~2 sprints |

**TCO 12 meses (1 viatura):** hardware + instalacao + 12× chip — comparar com **custo de uma ocorrencia mal auditada** ou aparelho celular dedicado + plano + suporte.

---

## 9. Riscos e mitigacoes

| Risco | Mitigacao |
|-------|-----------|
| Instalacao mal feita (ignicao) | Oficina credenciada + checklist SAMU |
| IMEI trocado sem atualizar cadastro | Procedimento operacional + alerta posicao de IMEI desconhecido |
| Gateway AVL indisponivel | Health check + fila local no Traccar + celular backup |
| Duplicidade mobile + AVL | Regra de prioridade AVL no mapa |
| LGPD / localizacao continua | Politica publica + base legal gestao de frota publica |

---

## 10. FAQ — reuniao com Prefeitura / SAMU

**P: Substituimos o app VitaGuard?**  
R: **Nao.** O app continua para alerta cidadao e backup. O FMC130 e camada **veicular oficial**.

**P: O mapa muda para o operador?**  
R: **Nao.** Mesma tela `/admin/eventos`; trilha da viatura fica mais continua. Opcional: badge “AVL”.

**P: E se o rastreador falhar?**  
R: Celular permanece como **fonte secundaria** se rastreio mobile estiver ativo.

**P: Precisamos de internet no carro?**  
R: Sim — chip 4G no FMC130 (M2M). Independente do celular do condutor.

**P: Funciona com a ambulancia ligada/desligada?**  
R: Sim — ignicao configuravel; posicao continua com alimentacao da viatura.

**P: Quanto tempo para piloto?**  
R: **4–6 semanas** apos entrega hardware: instalacao + gateway + cadastro + QA paralelo.

---

## 11. Proximos passos tecnicos (checklist implementacao)

- [ ] **8.3.a** Cotacao FMC130 + instalacao + chip M2M (gestao / compras)
  <!-- glpi: plan_start="2026-06-30 15:09:56" plan_end="2026-06-30 15:24:56" real_start="2026-06-30 15:09:56" real_end="2026-06-30 15:24:56" temporal_source="correlated" -->
- [ ] **8.3.b** PoC Traccar docker + 1 dispositivo de teste
  <!-- glpi: plan_start="2026-06-30 15:24:56" plan_end="2026-06-30 15:39:56" real_start="2026-06-30 15:24:56" real_end="2026-06-30 15:39:56" temporal_source="correlated" -->
- [ ] **8.3.c** Migration Prisma (`source`, `trackerDeviceImei`, campos AVL)
  <!-- glpi: plan_start="2026-06-30 15:39:56" plan_end="2026-06-30 15:54:56" real_start="2026-06-30 15:39:56" real_end="2026-06-30 15:54:56" temporal_source="correlated" -->
- [ ] **8.3.d** Endpoint `POST /stations/avl/position` + API Key
  <!-- glpi: plan_start="2026-06-30 15:54:56" plan_end="2026-06-30 16:09:56" real_start="2026-06-30 15:54:56" real_end="2026-06-30 16:09:56" temporal_source="correlated" -->
- [ ] **8.3.e** Forwarder Traccar → Bot_Pan
  <!-- glpi: plan_start="2026-06-30 16:09:56" plan_end="2026-07-02 16:02:26" real_start="2026-06-30 16:09:56" real_end="2026-07-02 16:02:26" temporal_source="interpolated" -->
- [ ] **8.3.f** Admin Web — cadastro IMEI e status AVL
  <!-- glpi: plan_start="2026-07-02 16:02:26" plan_end="2026-07-04 15:54:56" real_start="2026-07-02 16:02:26" real_end="2026-07-04 15:54:56" temporal_source="interpolated" -->
- [ ] **8.3.g** Mapa — prioridade AVL + legenda visual
  <!-- glpi: plan_start="2026-07-04 15:54:56" plan_end="2026-07-04 16:09:56" real_start="2026-07-04 15:54:56" real_end="2026-07-04 16:09:56" temporal_source="correlated" -->
- [ ] **8.3.h** QA piloto 2 viaturas SAMU (relatorio comparativo mobile vs AVL)
  <!-- glpi: plan_start="2026-07-04 16:09:56" plan_end="2026-07-04 16:24:56" real_start="2026-07-04 16:09:56" real_end="2026-07-04 16:24:56" temporal_source="correlated" -->

---

## 12. Referencias

- [Plano rastreio GPS estacoes 8.2](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md)
- [Refinamentos gerais Jun/2026](./Refinamentos%20gerais%20Jun26.md) — P4
- Teltonika FMC130 — ficha tecnica oficial: https://teltonika-gps.com/product/fmc130/
- Traccar — documentacao device protocols: https://www.traccar.org/
- Codigo atual: `apps/backend/src/stations/stations.service.ts`, `apps/mobile/lib/station-tracking/`

---

## Anexo A — Texto sugerido para ata ou termo de referencia (trecho)

> *A Prefeitura Municipal, por meio do SAMU / Secretaria responsavel, adota modelo de rastreamento **hibrido** na plataforma VitaGuard: (i) aplicativo movel para alertas de emergencia cidada e rastreio complementar; (ii) dispositivo telematico veicular tipo Teltonika FMC130 (ou equivalente), instalado fixamente na ambulancia, como **fonte primaria de geolocalizacao da viatura** para fins operacionais, de auditoria e prestacao de contas. A integracao ocorrera no painel unico ja em uso, sem alteracao de fluxo para o operador da central, garantindo continuidade de servico, rastreabilidade e conformidade com boas praticas de gestao de frotas publicas de urgencia e emergencia.*
