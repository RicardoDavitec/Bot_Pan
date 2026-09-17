# Glifos UI (Unicode, emoji, ícones)

Levantamento **17/09/2026** nos módulos web e app de **Bot_Pan** e **samu-operacional**. Biblioteca canônica: `apps/web/src/lib/ui-glyphs.ts` (arquivo espelhado nos dois produtos).

Produtos independentes: copiar o padrão, não unificar repositório.

## Onde está o código

| Produto | Biblioteca | Doc |
|---------|------------|-----|
| Bot_Pan | `apps/web/src/lib/ui-glyphs.ts` | este arquivo |
| SAMU | `apps/web/src/lib/ui-glyphs.ts` | `docs/02_arquitetura/UI_GLYPHS.md` |

Uso: `uiGlyph('panelCollapse')` — nunca literal `◀` solto em JSX novo.

Vetor preferido quando a tela já tem biblioteca de ícones:

- SAMU web: **Lucide** (`lucide-react`) — nomes em `UI_GLYPHS.*.lucide`
- Bot_Pan app: **Ionicons** (`@expo/vector-icons`) — nomes em `UI_GLYPHS.*.ion`
- Unicode só como fallback (web Bot_Pan, APK SAMU, bolha nativa)

Pinos de mapa Bot_Pan continuam em `apps/web/src/assets/icons/` (SVG/PNG), não nesta lib.

## Por que os símbolos divergiam

Não houve catálogo. Cada tela escolheu o que “cabia” no teclado. Função igual, desenho diferente — e às vezes o mesmo desenho para funções diferentes.

## Conflitos (questionar e normatizar)

### 1. Acordeão / grupo de menu

| | Glifo | Código |
|---|---|---|
| Bot_Pan (antes) | ▾ / ▸ | U+25BE / U+25B8 |
| SAMU CollapsibleSection | ▼ / ▶ | U+25BC / U+25B6 |
| **Canonical** | ▼ / ▶ | `disclosureOpen` / `disclosureClosed` |

**Por quê não ▾/▸?** Triângulo pequeno some a 12px. SAMU web+APK já usavam o par cheio. Bot_Pan nav group passou a este par.

### 2. Recolher painel lateral ≠ acordeão

| | Recolher | Expandir |
|---|---|---|
| Bot_Pan web | ◀ Unicode | ▶ Unicode |
| SAMU web | Lucide `ChevronLeft` | Lucide `ChevronRight` |
| SAMU APK seção | ▶ fechado | ▼ aberto |

**Por quê não misturar ▶/▼ com ◀/▶?** Painel empurra **horizontalmente**. Acordeão revela conteúdo **abaixo**. O APK SAMU acertou o par de acordeão; a sidebar SAMU acertou o vetor horizontal. Canonical: `panelCollapse`/`panelExpand` (◀/▶ ou ChevronLeft/Right). Não usar ▼ na sidebar.

### 3. Mesa RO: ▲ aberto vs ▼ aberto

RO agrupava com **▲ = aberto** e **▼ = fechado** — invertido em relação ao `CollapsibleSection`.

**Por quê ▲?** Semântica “clique para recolher para cima”, comum em grids, mas oposta ao resto do CRU. Canonical do acordeão é **▼ aberto**. A mesa RO passou a `disclosureOpen`/`disclosureClosed`.

### 4. Retração horizontal nas mesas CRU (E3, 17/09)

Antes o SAMU usava chrome ASCII de mesa no botão de coluna; a sidebar já era Lucide `ChevronLeft`/`ChevronRight`.

**Canonical:** `panelCollapse` / `panelExpand` (mesmo par da sidebar). `deskCollapse` fica **alias deprecado**. Não reintroduzir chrome ASCII.

### 5. Três “xis”

| Glifo | Código | Função | Canonical |
|---|---|---|---|
| ✕ | U+2715 | Fechar modal | `close` |
| × | U+00D7 | Tirar chip CID | `removeChip` |
| ✗ | U+2717 | Falha / rejeitar | `fail` |

Bot_Pan usava ✕ para **fechar e rejeitar**. Rejeitar usuário passou a `fail` (✗).

### 6. Senha: macaco vs olho

| | Mostrar | Ocultar |
|---|---|---|
| Bot_Pan web | 👁️ (U+1F441+FE0F) | 🙈 |
| SAMU APK | 👁 (sem VS16) | 🙈 |
| Bot_Pan app | Ionicons `eye-outline` | `eye-off-outline` |
| SAMU web | Lucide `Lock`/`User` (sem toggle) | — |

**Por quê 🙈?** Não é olho fechado; é macaco. O app Bot_Pan já usa o par certo. Canonical Unicode temporário: `passwordShow` 👁 / `passwordHide` 🙈. Próximo passo visual: Lucide `Eye`/`EyeOff` no web.

### 7. Alarme 🚨 vs aviso ⚠

Não unificar. **🚨** (`alarm`) = sirene em loop. **⚠** (`warning`) = chamado designado a reconhecer no HUB SAMU.

### 8. Loading

⏳ só numa tela Bot_Pan; SAMU usa `Loader2`. Não espalhar ampulheta. Preferir spinner vetorial.

## Inventário Bot_Pan (antes da lib)

**Web chrome:** ▶ ◀ ▾ ▸ ✕ ✓ ● • ! ℹ ⏳ ✅  
**Web emoji:** ⚙️ 👥 🛡️ 🗂️ 📇 🩺 📍 📊 📦 📱 📘 🙈 👁️ 🔊 🔇 🚨 🚫  
**App:** Ionicons na maior parte; Unicode 📍 🚨 🔔 🥗 🍎 🍌 🍚 ✓ ✗

## Inventário SAMU (antes da lib)

**Web vetor:** Lucide (`ChevronLeft/Right`, `X`, `Settings`, `Users`, `MapPin`, `Loader2`, `Stethoscope`, `Radio`, `Truck`, …)  
**Web Unicode:** ▼ ▶ ▲ ✓ × `</>`  
**APK:** ▶ ▼ ⚠ ✓ 👤 🔒 🙈 👁 🚑 🔧 ⚙️

## Regras daqui pra frente

1. JSX novo: `uiGlyph('id')` ou Lucide/Ionicons com o nome do catálogo.
2. Painel horizontal ≠ acordeão vertical. Horizontal = `panelCollapse`/`panelExpand`.
3. Não ligar glifo em poll/SSE/GPS (custo Maps).
4. Ao mudar um `char` canônico, editar os **dois** `ui-glyphs.ts` no mesmo ciclo.

Conflitos tipados: `UI_GLYPH_CONFLICTS` no mesmo arquivo TS.
