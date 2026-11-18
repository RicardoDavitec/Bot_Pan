---
id: ARQ-003
tipo: arquitetura
titulo: "Niveis de abrangencia e matriz de capabilities"
codigo: F1.S110.P2
status: aprovado
versao: 1.0.0
data: 2026-11-18
autor: Ricardo
classificacao: interno
---
# Níveis de abrangência e matriz de capabilities

## 1. Introdução e metas

Transformar o Botão do Pânico em **níveis de abrangência configuráveis**: todo o código permanece no monorepo; **uso e acesso** são controlados por nível. Metas: curva de aprendizagem institucional, RH gradual, multi-cliente (stack por instalação agora; SaaS depois).

Documento de decisão: [`adr/adr_003_niveis_abrangencia_capabilities.md`](./adr/adr_003_niveis_abrangencia_capabilities.md).  
Plano: `docs/05_progresso/planos_ativos/niveis_abrangencia_capabilities-18_11_26-08_46.md`.  
Matriz detalhada: `docs/05_progresso/planos_ativos/anexos/NA_matriz_capabilities-18_11_26.md`.

## 2. Restrições

- Nível = **teto da instalação** (tenant lógico = stack). Cidadão não tem override de nível.
- **Proibido** flavor/APK por `coverageLevel` (um artefato mobile + PWA).
- Troca de nível: só `ADMIN_MASTER` + auditoria; N1 com confirmação de risco.
- Downgrade com **graça**: eventos/chats OPEN terminam o ciclo; novos usos da capability negada são bloqueados.
- N4 ainda respeita fail-closed SAMU (`rn_001_fail_closed_samu.md`).
- Chat do titular em camuflagem: default off (`rn_003_chat_titular_camuflagem.md`).
- Sem Google Roads em loop; SIGS só via API SAMU.

## 3. Contexto e escopo

| Nível | Nome | Resumo |
|------:|------|--------|
| 1 | Simplório | Titular + contatos; pânico + camuflado; portal mínimo/autônomo; **não recomendável** |
| 2 | Simples | + chat interativo; gestão ativa no portal |
| 3 | Pânico & Saúde | + HEALTH / cuidador / SIGS; painel completo Safe Vida |
| 4 | Integrado SAMU | + SOS / chat CRU / 192 sob capabilities externas |

Fora do escopo imediato: SaaS com `tenantId`; overrides por usuário/estação; flavors por nível.

## 4. Estratégia da solução

1. Campo `coverageLevel: 1|2|3|4` em `AppSettings`.
2. Módulo backend deriva matriz imutável de capabilities (não espalhar `if (level === n)`).
3. Endpoint de leitura `{ level, capabilities, warnings[] }` para APK, PWA e painel.
4. UI esconde; API rejeita (fail-closed).
5. Ordem: `coverageLevel` → matriz local → (se N4) capabilities SAMU.

## 5. Visão de blocos

```mermaid
flowchart TB
  ADM["ADMIN_MASTER"] -->|coverageLevel| CFG["AppSettings"]
  CFG --> MAT["Matriz capabilities"]
  MAT --> API["Guards API"]
  MAT --> CAP["GET capabilities"]
  CAP --> APK["APK unico"]
  CAP --> PWA["PWA"]
  CAP --> WEB["Painel Safe Vida"]
  API --> PG[(Postgres)]
  MAT -->|N4| SAMU["Fail-closed SAMU"]
```

## 6. Visão de execução

No boot/login, clients chamam o endpoint de capabilities e cacheiam com revalidação. Cada rota sensível no Nest consulta a matriz antes de escrever. Downgrade grava o nível novo; usos novos falham; ciclos OPEN seguem até encerrar. Em `CAMOUFLAGE`, seed/join/write do titular na sala só após opt-in auditado (RN-045).

Pontos de enforcement: cadastro HEALTH/CUIDADOR/BOTH; nova sala/chat; acionamento HEALTH; rotas SAMU; menus do painel; seed da sala.

## 7. Visão de implantação

Mesmo stack atual (Docker no servidor de homolog/produção por cliente). `coverageLevel` entra em `AppSettings` (JSON/chave existente do mecanismo de config), sem multi-tenant no Postgres nesta fase. Um deploy por prefeitura/organização; troca de nível não exige rebuild do APK. N4 depende das flags/capabilities do SAMU no ambiente.

## 8. Conceitos transversais

- **Capability:** booleano derivado do nível (e, em N4, do SAMU).
- **Graça no downgrade:** recurso já OPEN termina; novo uso bloqueado.
- **Fail-closed:** UI esconde e API rejeita o que a matriz nega.
- Copy de avisos (N1 e chat em camuflagem) em português do Brasil com acentuação.

## 9. Decisões

Ver [ADR-003](./adr/adr_003_niveis_abrangencia_capabilities.md). Resumo aprovado em 18/11/2026:

| Tema | Decisão |
|---|---|
| Tenant | Instalação = cliente; SaaS depois |
| UX cidadão | Só o teto do município |
| Abordagem | Matriz de capabilities |
| Quem muda | `ADMIN_MASTER` |
| N1 | Selecionável com aviso |
| Downgrade | Graça |
| Chat | Interativo desde N2 |
| Camuflagem + chat titular | Default off + ciência no opt-in |
| Mobile | Sem flavors por nível |

## 10. Requisitos de qualidade

- Um lugar de verdade para o nível (sem drift de flags soltas).
- Auditoria: `coverage_level_changed`; ciência N1; ciência opt-in camuflagem; `capability_denied` em log.
- Homologação por nível (checklist do anexo NA) antes do aceite da Linha 11.

## 11. Riscos e dívida técnica

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Rotas/UI sem guard da matriz | Alta | Alto | F2.S140–F2.S142 + specs F3.S20 |
| Admin escolhe N1 sem RH | Média | Alto | Aviso + confirmação; copy “não recomendável” |
| Downgrade com eventos saúde abertos | Média | Médio | Graça até fechar; depois bloqueio |
| SaaS futuro exige remodelar tenant | Baixa | Médio | Matriz estável; `coverageLevel` migra depois |
| Flavor por nível ressurgir como “otimização” | Baixa | Alto | Restrição explícita no ADR/ARQ |

## 12. Glossário

| Termo | Sentido aqui |
|---|---|
| `coverageLevel` | Inteiro 1–4 na config da instalação |
| Capability | Flag derivada do nível (ex.: `chat`, `health`, `samu`) |
| N1 Simplório | Pânico+camuflado+contatos; portal mínimo |
| Graça | Ciclo OPEN existente termina após downgrade |
| Opt-in camuflagem | Ciência versionada para o titular usar chat em `CAMOUFLAGE` |
