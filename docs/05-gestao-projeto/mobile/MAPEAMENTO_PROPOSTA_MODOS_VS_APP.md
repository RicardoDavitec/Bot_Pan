# Mapeamento: PROPOSTA_MODOS vs app mobile atual

Documento de referência da proposta: [PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md](../geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md).

Código analisado: `apps/mobile/app/**` (Expo Router), `apps/mobile/lib/**`, estado em **Bot_Pan_Cursor** (branch de trabalho típica `vertente_cursor`).

---

## Visão geral

| Bloco da proposta | Onde deveria viver (rotas sugeridas) | Estado no app |
|-------------------|--------------------------------------|-----------------|
| 1. Entrada / escolha inicial | `app/index.tsx` + eventual `app/welcome.tsx` | **Parcial** — só redireciona token → `/(tabs)` ou `/login`; sem “modo ativo”, sem atalho explícito de config de teste |
| 2. Cadastro com modos concomitantes | `app/register.tsx` | **Parcial** — cadastro completo (dados, CEP, contatos, `supportOnly`); **falta** seleção Pânico / Emergência / Ambos, prioridade, layout padrão (camuflado/discreto), token convite, fingerprint, URL de teste no formulário |
| 3. Configuração comum | `app/(tabs)/profile.tsx` ou `app/(tabs)/settings.tsx` | **Parcial** — “Modo discreto” (camuflagem tipo pizzaria) + dados pessoais; **falta** prioridade entre modos, “modo ativo”, escolha layout IMC vs discreto, bloco IP/API de teste (só não-prod) |
| 4. Modo Pânico — layout camuflado (IMC real) | `app/(tabs)/index.tsx` (variante camuflada) | **Parcial / divergente** — camuflagem é **“Pizzaria Express”**, não **calculadora de IMC** funcional como na proposta |
| 5. Modo Pânico — layout discreto | `app/(tabs)/index.tsx` (variante normal) | **Implementado** — botão PÂNICO, countdown, áudio, envio, status |
| 6. Modo Emergência assistencial | `app/(tabs)/emergency/index.tsx` (tab condicional) | **Parcial (MVP)** — tab **Emergência** aparece quando `Modo assistencial` está ligado em Meus dados; ecrã com resumo local e atalhos para histórico/contatos; **falta** API de caso clínico / risco dinâmico |
| 7. Status unificado pós-evento | `app/(tabs)/index.tsx` (fases) + `received/*` | **Parcial** — status do envio no próprio fluxo de pânico; alertas recebidos em `received/`; **falta** unificar etiqueta modo/layout no UI |
| 8. Histórico com tags (modo + layout) | `app/(tabs)/history.tsx` + `[id].tsx` | **Parcial** — lista eventos da API; **falta** tag “Pânico camuflado / discreto / Emergência” se backend não enviar (hoje não exibe) |
| Login | `app/login.tsx` | **Implementado** |
| Contatos | `app/(tabs)/contacts.tsx` | **Implementado** |
| Alertas recebidos | `app/(tabs)/received/*` | **Implementado** |
| Navegação por tabs | `app/(tabs)/_layout.tsx` | **Implementado** — ícones e labels mudam com `disguiseMode` (Pedidos vs Pânico) |

---

## Detalhe por secção da PROPOSTA

### Diretriz de produto e regras de negócio (secções “Diretriz” / “Regras”)

| Regra (resumo) | App atual |
|-----------------|-----------|
| Dois modos concomitantes no cadastro (Pânico + Emergência saúde) | **Não** — cadastro não grava flags de modo; backend pode ter campos não expostos no form |
| Prioridade configurável; tela principal segue prioridade | **Não** — sempre abre stack `(tabs)`; tab inicial fixa no layout |
| Layout pânico: camuflado **ou** discreto | **Só** alternância global “modo discreto” (pizzaria) vs botão vermelho; **não** há opção “IMC” vs “pizzaria” |
| Modo emergência = acompanhamento assistencial | **Não** — sem ecrã dedicado |
| IP/URL em teste na config | **Não** no UI — base vem de `app.config.ts` / `.env` em build, não de preferências persistidas |
| Primeiro uso → signup obrigatório; depois “fingerprint” / login automático | **Parcial** — fluxo token em `index.tsx`; **não** há signup obrigatório guiado nem biometria |
| GPS + contingência manual | **Parcial** — pânico pede localização e gravação; contingência manual na proposta não mapeada 1:1 |

### Estrutura de páginas proposta (numerada no doc)

1. **Tela de entrada** — Hoje: `app/index.tsx` só carrega token. **Falta:** marca, modo ativo, atalhos explícitos, config de teste.
2. **Cadastro com modos** — Hoje: `app/register.tsx`. **Falta:** checkboxes Pânico/Emergência/Ambos, prioridade, layout padrão, convite/token, fingerprint, campo servidor teste.
3. **Config comum** — Hoje: parte em `app/(tabs)/profile.tsx`. **Falta:** blocos “modo ativo”, “prioridade”, “layout pânico”, “ajustes de teste” como no doc.
4. **Pânico camuflado (IMC)** — Hoje: camuflagem em `app/(tabs)/index.tsx` é **outra metáfora** (pedido). **Falta:** UI IMC peso/altura/resultado + gatilho oculto conforme wireframe da proposta.
5. **Pânico discreto** — Alinhado em espírito ao botão grande + texto de apoio (já existe).
6. **Emergência assistencial** — **Gap maior:** criar rota/tab (ex.: `app/(tabs)/emergency/_layout.tsx` + `index.tsx`) com resumo paciente/risco/status e CTAs “Abrir caso” / histórico clínico; depende de modelo de dados (API) para “caso” vs só `panic-events`.
7. **Status** — Parcialmente coberto no fluxo do `index` tab e em `received/` para alertas **recebidos**.
8. **Histórico** — `history.tsx`: enriquecer com **tags** quando API ou cliente tiver `mode` / `layout` (proposta pede histórico único com identificação).

---

## Arquivos concretos (checklist de implementação)

| Ficheiro / rota | Ação sugerida |
|-----------------|---------------|
| `app/register.tsx` | Campos + persistência (ou API) para modos habilitados, prioridade, layout padrão; origem cadastro livre vs convite |
| `lib/settings.ts` | **Feito (base):** `get/set/subscribe` para `emergencyEnabled`, `priorityMode` (`panic` \| `emergency`), `panicCamouflageKind` (`pizza` \| `imc` — UI IMC ainda por ligar no separador Pânico) |
| `app/(tabs)/_layout.tsx` | Tab **Emergência** condicional se `emergencyEnabled`; ícones/labels conforme proposta |
| `app/(tabs)/emergency/index.tsx` | **Novo** — ecrã assistencial mínimo (mock dados até API) |
| `app/(tabs)/index.tsx` | Ramo camuflado: componente **IMC** opcional quando `panicLayout === 'imc'`; manter ou renomear fachada atual |
| `app/(tabs)/profile.tsx` | Secções: prioridade, modo ativo, layout pânico, URL teste (`__DEV__` ou flag) |
| `app/index.tsx` | Opcional: welcome se primeiro acesso sem preferências de modo |
| `lib/api.ts` / backend | Contratos para `mode`/`layout` em eventos e perfil (quando existirem) |

---

## Dependências de backend (fora do âmbito só UI)

- Modelo de **perfil** com: modos ativos, prioridade, layout padrão.
- Opcional: entidade **“caso assistencial”** ou metadados em `panic-events` para distinguir **Emergência** vs **Pânico** e tipo de layout.
- Registro de **origem** de cadastro (já mencionado em `DECISOES.md`).

---

## Leitura recomendada cruzada

- [PLANO_MOCK_ATENDIMENTO_EMERGENCIA_SAUDE.md](../geral/PLANO_MOCK_ATENDIMENTO_EMERGENCIA_SAUDE.md) — telas de perfil de risco e jornada assistencial.
- [ESCOPO_CONSOLIDADO_PLATAFORMA_EMERGENCIA_SAUDE.md](../geral/ESCOPO_CONSOLIDADO_PLATAFORMA_EMERGENCIA_SAUDE.md) — posicionamento do produto.

Última atualização: mapeamento gerado contra a estrutura de ficheiros do monorepo **Bot_Pan_Cursor** (`apps/mobile` com Expo Router).
