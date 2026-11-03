# F2.S5 - Onda 4 - Coerencia codigo x documentacao

> Achados: SUG-015, 016, 017, 018, 019, 020, 021, 038

---

## Matriz de coerencia apurada

| Tema | `ARQUITETURA.md` diz | Codigo mostra | Veredito |
|---|---|---|---|
| Modulos backend | 7 itens genericos | **17 dominios** | Doc muito defasada |
| Rate limiting | "previsto para implementacao" | existe e esta **mal configurado** (SUG-033) | Doc desatualizada |
| Salas de comunicacao | **nao mencionado** | `PanicEventRoom*`, 3 flags por usuario, par ordenado | Ausente |
| Cuidadores | **nao mencionado** | 5 modelos | Ausente |
| Estacoes / unidades moveis | **nao mencionado** | maquina de estados + geofence + guarnicao | Ausente |
| Integracao SIGS (SQL Server) | **nao mencionado** | `samu-sigs-proxy`, `sigs-cadastro-import`, `User.sigsMatricula` | Ausente - e a mais sensivel |
| SAMU | "flags + M2M, nao webhook generico" | confirmado | **Coerente** |

A documentacao de **processo** (`05_progresso`, pendencias, checklists) esta viva e disciplinada. A
documentacao **tecnica de dominio** e que esta defasada.

---

## F2.S5.P1 - Publicar `docs/01_requisitos/DOMINIO_REGRAS_NEGOCIO.md`

Fonte de verdade unica, derivada do codigo, com RN-001 a RN-041. Cada RN com arquivo e trecho de origem.
Nao reescrever o `ARQUITETURA.md` manualmente antes disso.

Resumo das RN novas apuradas na 2a rodada:

| ID | Regra | Origem |
|---|---|---|
| RN-026 | Cadastro publico so aceita TITULAR, CONTATO, CUIDADOR | `PUBLIC_SIGNUP_ROLES` |
| RN-027 | `service` HEALTH ou BOTH **exige** vinculo SIGS | `serviceRequiresSigs()` |
| RN-028 | `publicCode` = YYMMDD + seq(4) + digito modulo 11, fuso `America/Sao_Paulo` | `panic-event-code.ts` |
| RN-029 | Maximo de 9.999 eventos por dia | `Math.min(9999, ...)` |
| RN-031 | Push Expo: 2 mensagens por contato, canal `emergency-alerts-v3`, so o token mais recente | `latestExpoByUser` |
| RN-033 | Em CAMOUFLAGE, push ao titular e disfarcado ("A sua pizza esta a caminho!") | `notifyOwnerOfReadReceipt` |
| RN-034 | SMS leva deep link `botaodopanico://received/<id>` | `buildImmediateSmsMessage` |
| RN-035 | Sala semeada com TITULAR + contatos ATIVO + cuidadores, respeitando `roomToolEnabled` e `roomJoinEnabled` | `seed()` |
| RN-037 | Cuidador enxerga **somente** eventos HEALTH dos seus `healthUsers` | `findCaregiverReceived` |
| RN-039 | Entrada normalizada aceita PT-BR: SAUDE, PANICO, CAMUFLAGEM, DISFARCE, BAIXO, MEDIO, ALTO | `normalizeText` |
| RN-041 | Contato ve apenas eventos posteriores ao aceite do vinculo | **novo** (F2.S4.P1) |

**Elogio tecnico registrado:** `normalizeText()` com `NFD` + remocao de diacriticos e defesa elegante
contra divergencia de payload entre Android, iOS e integracoes. O digito verificador modulo 11 no
`publicCode` permite ao operador detectar codigo ditado errado por telefone - cuidado que poucos sistemas
municipais tem.

---

## F2.S5.P3 - SUG-015 - `recognizedAt` para `acknowledgedAt`

Hibrido portugues-ingles convivendo com o status `ACKNOWLEDGED`. Confunde e gera bug de mapeamento.

```sql
-- apps/backend/prisma/migrations/<ts>_rename_recognized_at/migration.sql
ALTER TABLE "PanicEvent" RENAME COLUMN recognized_at TO acknowledged_at;
-- View de compatibilidade temporaria, remover apos migrar web e mobile
CREATE VIEW panic_event_compat AS
  SELECT *, acknowledged_at AS recognized_at FROM "PanicEvent";
```

Arquivos a atualizar: `panic-events.service.ts` (6 ocorrencias: `panicEventSelect`, `markAsRead`,
`acknowledgeByAdmin`, `acknowledgeAlert`), `apps/web/src/pages/PainelEventos.tsx`,
`apps/mobile/src/types/panic.ts`.

---

## F2.S5.P4 - SUG-016, 017, 020, 021 - Constantes, enums e indices

**SUG-016** - numero magico `audioDurationS ?? 30`:

```ts
// apps/backend/src/config/panic.config.ts  (NOVO)
export const PANIC_AUDIO_DURATION_S = Number(process.env.PANIC_AUDIO_DURATION_S ?? 30);
// Evento de saude pode exigir janela maior
export const HEALTH_AUDIO_DURATION_S = Number(process.env.HEALTH_AUDIO_DURATION_S ?? 45);
```

**SUG-017** - `Station.service` e `String @default("PANIC")` enquanto `User.service` e enum: dois tipos
para o mesmo conceito. Converter para `UserService` impede `"panic"`, `"Panic"`, `"PANC"` no banco.

**SUG-020** - confirmar unicidade de `Device`. O codigo usa
`where: { userId_deviceIdentifier: { userId, deviceIdentifier } }`, o que **exige**
`@@unique([userId, deviceIdentifier])` - validar no schema.

**SUG-021** - `locationTrail` sem campo `source`. Hoje o operador **nao distingue** posicao ao vivo de
sincronizacao de fila *offline* - e pode correr para um endereco onde a vitima esteve ha 2 horas.

```ts
// apps/backend/src/panic-events/dto/create-sub-event.dto.ts
@IsOptional() @IsIn(['LIVE', 'OFFLINE_SYNC', 'MANUAL'])
source?: 'LIVE' | 'OFFLINE_SYNC' | 'MANUAL';
```

---

## F2.S5.P5 - SUG-019 - Separar criacao do upload de audio

`@ApiConsumes('application/json', 'multipart/form-data')` no mesmo endpoint: o Swagger UI nao lida bem e o
`FileInterceptor` processa corpo JSON de forma distinta.

**Ganho principal nao e documental:** hoje um audio de 15 MB em rede 3G pode **atrasar o alerta por
minutos**. Separando, o evento e criado **antes** do upload.

```ts
// apps/backend/src/panic-events/panic-events.controller.ts
@Post()                       // JSON puro: rapido, o alerta sai primeiro
create(@Request() req, @Body() dto: CreatePanicEventDto) { ... }

@Post(':id/audio')            // multipart: complementa depois, sem bloquear
@UseInterceptors(FileInterceptor('audio', {
  storage: panicAudioStorage, fileFilter: panicAudioFilter,
  limits: { fileSize: 15 * 1024 * 1024 },
}))
uploadAudio(@Request() req, @Param('id') id: string, @UploadedFile() file: any) { ... }
```

No mobile: enfileirar o upload e retentar em *background* (`expo-task-manager`).

---

## F2.S5.P6 - SUG-018 - Decisao de negocio pendente: cuidador pode acionar?

`isCuidador` e importado em `panic-events.service.ts` mas o `create()` so usa `canTriggerOwnAlert`.
RN-006 diz **nao**. Porem o cuidador que encontra o paciente inconsciente e exatamente quem **mais**
precisa do botao.

Se a resposta for **sim**, e mudanca de modelo relevante:

```prisma
model PanicEvent {
  userId            String   // VITIMA (titular)
  triggeredByUserId String?  // quem apertou, se diferente
  triggeredByRole   String?  // TITULAR | CUIDADOR
}
```

### Outras perguntas de negocio em aberto

1. Contato de confianca pode **cancelar** alerta falso? Hoje so titular e operador.
2. Qual o **SLA** (*Service Level Agreement*, acordo de nivel de servico) de reconhecimento? Sem alvo nao
   ha como alarmar atraso.
3. Trote e mau uso: existe fluxo de penalizacao? Qual a taxonomia de `incidentOutcome`?
4. O que e o modulo `snap/`? Captura de foto ou *snapshot* de estado?
5. **Dois perfis, dois destinos:** PANIC vai para Guarda Municipal ou PM e HEALTH para SAMU? **Nao ha
   modulo de despacho para seguranca publica** - so SAMU. Onde esta o roteamento do perfil de violencia
   domestica? (SUG-038, possivelmente a maior lacuna funcional do produto.)
