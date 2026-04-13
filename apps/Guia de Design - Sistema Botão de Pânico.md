# GUIA DE DESIGN GRÁFICO
## Sistema de Botão de Pânico - Aplicação Mobile

---

## 1. IDENTIDADE VISUAL RECOMENDADA

### 1.1 Logo Principal Recomendada: **VitaGuard**

**Justificativa:**
- Comunica proteção e segurança (escudo)
- Associação clara com saúde (batimento cardíaco)
- Cores transmitem confiabilidade + urgência
- Melhor reconhecimento em situações de estresse
- Adequada para contexto de emergência

### 1.2 Logo Secundária: **PulseAid**

**Uso:** Contextos de suporte, ajuda humanizada, educação do usuário
- Reforça aspecto de cuidado e assistência
- Menos "agressiva" que VitaGuard

---

## 2. PALETA DE CORES PRINCIPAL

### Cores Primárias
| Cor | Código | Uso | Psicologia |
|-----|--------|-----|-----------|
| **Azul Profundo** | #003D7A | Botões principais, headers, navegação | Confiança, segurança, autoridade |
| **Vermelho Alerta** | #E63946 | Botão de pânico, alertas críticos | Urgência, ação imediata, perigo |
| **Verde Vitalidade** | #06A77D | Status ativo, confirmações, sucesso | Vida, esperança, segurança |
| **Cinza Neutro** | #F1F1F1 | Backgrounds, campos de entrada | Clareza, profissionalismo |

### Cores Secundárias
| Cor | Código | Uso |
|-----|--------|-----|
| **Azul Claro** | #0077B6 | Elementos interativos, links |
| **Laranja Atenção** | #FF8C42 | Avisos moderados, informações importantes |
| **Vermelho Escuro** | #A4161A | Estados de erro, situações críticas |

---

## 3. TIPOGRAFIA

### Fonte Principal
- **Família:** Inter, Roboto ou Poppins (sem serifa)
- **Uso:** Títulos, botões, navegação
- **Razão:** Legibilidade em telas pequenas, modernidade, acessibilidade

### Fonte Secundária
- **Família:** Open Sans ou Lato
- **Uso:** Corpo de texto, descrições, informações
- **Razão:** Excelente legibilidade em tamanhos pequenos

### Hierarquia Tipográfica
```
H1 (Títulos principais): 28-32px | Bold | #003D7A
H2 (Subtítulos): 20-24px | SemiBold | #003D7A
H3 (Seções): 16-18px | SemiBold | #003D7A
Body (Texto padrão): 14-16px | Regular | #333333
Caption (Pequeno): 12-13px | Regular | #666666
```

---

## 4. COMPONENTES DE INTERFACE

### 4.1 Botão de Pânico (Elemento Central)

**Especificações:**
- **Tamanho:** Mínimo 80x80px (mobile), 120x120px (ideal)
- **Forma:** Circular com borda dupla
- **Cor:** Vermelho Alerta (#E63946)
- **Ícone:** Coração + raio ou cruz médica
- **Animação:** Pulso contínuo (efeito de ondas)
- **Feedback:** Vibração + som de confirmação
- **Posição:** Centro inferior ou flutuante (FAB)

**Estados:**
- **Normal:** Vermelho sólido com sombra
- **Hover:** Vermelho mais escuro + escala 1.1
- **Pressionado:** Feedback háptico + animação de pulso acelerado
- **Ativo:** Pulsação contínua com ondas expandindo

### 4.2 Botões Secundários

**Especificações:**
- **Cor Padrão:** Azul Profundo (#003D7A)
- **Cor Hover:** Azul Claro (#0077B6)
- **Cor Desativado:** Cinza (#CCCCCC)
- **Borda:** 2px arredondada (8-12px)
- **Padding:** 12-16px vertical, 20-24px horizontal

### 4.3 Cards de Contatos/Serviços

**Especificações:**
- **Fundo:** Branco (#FFFFFF) com sombra suave
- **Borda:** 1px cinza claro (#E0E0E0)
- **Raio:** 12px
- **Ícone:** 48x48px, cores variadas por categoria
- **Espaçamento:** 16px entre cards

---

## 5. LAYOUT E ESTRUTURA DE TELAS

### 5.1 Tela Principal (Home)

```
┌─────────────────────────────┐
│ Header                      │  ← Azul Profundo
│ Status do Usuário           │
├─────────────────────────────┤
│                             │
│     [BOTÃO DE PÂNICO]       │  ← Vermelho, Circular, Pulsante
│                             │
├─────────────────────────────┤
│ Status: ✓ Ativo             │  ← Verde
│ Contatos Registrados: 5     │
│ Última Ativação: 3 dias     │
├─────────────────────────────┤
│ Atalhos Rápidos             │
│ [Chamar Polícia] [Ambulância]│
│ [Contato 1]     [Contato 2] │
└─────────────────────────────┘
```

### 5.2 Tela de Cadastro de Contatos

```
┌─────────────────────────────┐
│ ← Meus Contatos             │  ← Header com voltar
├─────────────────────────────┤
│ Contatos de Emergência      │  ← Seção com ícone
│ ┌─────────────────────────┐ │
│ │ 👤 João Silva           │ │  ← Card com avatar
│ │ (11) 98765-4321         │ │
│ │ [Editar] [Remover]      │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 👤 Maria Santos         │ │
│ │ (11) 99876-5432         │ │
│ │ [Editar] [Remover]      │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ Serviços de Emergência      │  ← Seção
│ ┌─────────────────────────┐ │
│ │ 🚔 Polícia              │ │
│ │ 190 - Sempre Ativo      │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│      [+ Adicionar Contato]  │  ← Botão de ação
└─────────────────────────────┘
```

### 5.3 Tela de Histórico de Eventos

```
┌─────────────────────────────┐
│ ← Histórico                 │
├─────────────────────────────┤
│ Filtros: [Todos] [Acionado] │
│          [Cancelado]        │
├─────────────────────────────┤
│ 📅 15 de Abril - 14:32      │  ← Data/Hora
│ 🔴 Botão Acionado           │  ← Status em vermelho
│ Contatos notificados: 3     │
│ Serviços: Polícia, Ambulância│
│ ─────────────────────────   │
│ 📅 12 de Abril - 09:15      │
│ ⚠️  Acionamento Cancelado    │  ← Status em laranja
│ Cancelado após 2 minutos    │
└─────────────────────────────┘
```

### 5.4 Tela de Configurações

```
┌─────────────────────────────┐
│ ← Configurações             │
├─────────────────────────────┤
│ PERFIL                      │
│ Nome: [Campo de texto]      │
│ Email: [Campo de texto]     │
│ Telefone: [Campo de texto]  │
├─────────────────────────────┤
│ SEGURANÇA                   │
│ 🔐 Senha                    │
│ 🔔 Notificações             │
│ ⏱️  Tempo de Confirmação     │
├─────────────────────────────┤
│ PRIVACIDADE                 │
│ 📊 Compartilhar Dados       │
│ 🗑️  Limpar Histórico        │
└─────────────────────────────┘
```

---

## 6. SISTEMA DE ÍCONES

### Categorias e Cores

| Categoria | Ícone | Cor | Uso |
|-----------|-------|-----|-----|
| **Emergência Médica** | 🏥 | Verde (#06A77D) | Ambulância, hospitais |
| **Segurança Pública** | 🚔 | Azul (#003D7A) | Polícia, bombeiros |
| **Contatos Pessoais** | 👤 | Laranja (#FF8C42) | Amigos, familiares |
| **Alerta/Perigo** | ⚠️ | Vermelho (#E63946) | Situações críticas |
| **Sucesso/Ativo** | ✓ | Verde (#06A77D) | Confirmações |
| **Informação** | ℹ️ | Azul Claro (#0077B6) | Dicas, ajuda |

---

## 7. ANIMAÇÕES E TRANSIÇÕES

### 7.1 Animação do Botão de Pânico

**Efeito Pulso:**
- Duração: 1.5s (contínuo)
- Escala: 1.0 → 1.15 → 1.0
- Opacidade da borda: 1.0 → 0.3 → 1.0
- Easing: ease-in-out

**Ao Pressionar:**
- Feedback háptico (vibração)
- Som de alerta (opcional)
- Escala: 1.0 → 0.95 → 1.0 (200ms)
- Animação de confirmação (checkmark)

### 7.2 Transições entre Telas

- **Tipo:** Slide suave (300ms)
- **Easing:** cubic-bezier(0.4, 0, 0.2, 1)
- **Direção:** Esquerda para direita (voltar), direita para esquerda (avançar)

### 7.3 Carregamento

- **Indicador:** Spinner circular com cores alternadas
- **Duração:** 2s por rotação
- **Cores:** Azul → Verde → Azul

---

## 8. ACESSIBILIDADE

### 8.1 Contraste

- **Mínimo:** WCAG AA (4.5:1 para texto)
- **Ideal:** WCAG AAA (7:1 para texto)
- **Botão de Pânico:** Mínimo 7:1 (crítico)

### 8.2 Tamanhos

- **Botões interativos:** Mínimo 48x48px
- **Texto:** Mínimo 14px
- **Espaçamento:** Mínimo 8px entre elementos

### 8.3 Navegação

- **Foco visível:** Borda de 2px em cor contrastante
- **Leitura de tela:** Labels descritivos em todos os botões
- **Atalhos:** Suporte a teclado completo

---

## 9. RESPONSIVIDADE

### Breakpoints

| Dispositivo | Largura | Ajustes |
|------------|---------|---------|
| **Mobile** | < 600px | Layout single-column, botão 80x80px |
| **Tablet** | 600-1024px | Layout dual-column, botão 100x100px |
| **Desktop** | > 1024px | Layout multi-column, botão 120x120px |

---

## 10. PALETA EXPANDIDA PARA CONTEXTOS

### Contexto: Violência Doméstica
- **Cor Primária:** Roxo (#8B4789) - Proteção, dignidade
- **Cor Secundária:** Rosa (#E75480) - Empatia, suporte
- **Uso:** Banners educativos, seções de ajuda

### Contexto: Emergência Médica
- **Cor Primária:** Verde (#06A77D) - Vida, esperança
- **Cor Secundária:** Azul Claro (#0077B6) - Confiança médica
- **Uso:** Informações de saúde, contatos médicos

### Contexto: Segurança Pública
- **Cor Primária:** Azul Profundo (#003D7A) - Autoridade
- **Cor Secundária:** Amarelo (#FFD60A) - Atenção
- **Uso:** Informações de polícia, bombeiros

---

## 11. REQUISITOS TÉCNICOS

### Formatos de Exportação
- **Logo:** SVG (escalável), PNG 512x512px, PDF
- **Ícones:** SVG, PNG 48x48px e 96x96px
- **Imagens:** WebP (otimizado), PNG (fallback)

### Performance
- **Tamanho máximo de imagem:** 200KB
- **Animações:** GPU-aceleradas (transform, opacity)
- **Carregamento:** Lazy loading para imagens

### Compatibilidade
- **iOS:** 12.0+
- **Android:** 8.0+
- **Navegadores:** Chrome, Safari, Firefox (últimas 2 versões)

---

## 12. GUIA DE ESTILO PARA COPY

### Tone of Voice
- **Urgência:** Direto, claro, sem ambiguidade
- **Empatia:** Humanizado, acolhedor, respeitoso
- **Segurança:** Confiante, profissional, tranquilizador

### Exemplos de Copy

| Contexto | Copy |
|----------|------|
| Botão de Pânico | "CHAMAR AJUDA AGORA" ou "ATIVAR PROTEÇÃO" |
| Confirmação | "Ajuda está a caminho. Você está seguro(a)." |
| Erro | "Não conseguimos contatar os serviços. Tentando novamente..." |
| Sucesso | "✓ Contatos notificados com sucesso" |

---

## 13. FLUXO DE CORES POR ESTADO

### Estado do Aplicativo

```
INATIVO (Cinza)
  ↓
ATIVO (Verde)
  ↓
BOTÃO PRESSIONADO (Vermelho pulsante)
  ↓
ENVIANDO (Laranja com loading)
  ↓
CONFIRMADO (Verde com checkmark)
  ↓
ATIVO NOVAMENTE (Verde)
```

---

## 14. CASOS DE USO ESPECÍFICOS

### Cenário 1: Violência Doméstica
- **Cor Dominante:** Roxo + Vermelho
- **Mensagem:** "Você não está sozinho(a)"
- **Ícone:** Escudo + figura humana
- **Botão:** "CHAMAR AJUDA AGORA"

### Cenário 2: Emergência Médica
- **Cor Dominante:** Verde + Azul
- **Mensagem:** "Ambulância a caminho"
- **Ícone:** Coração + cruz médica
- **Botão:** "CHAMAR AMBULÂNCIA"

### Cenário 3: Segurança Pública
- **Cor Dominante:** Azul + Amarelo
- **Mensagem:** "Polícia notificada"
- **Ícone:** Escudo + sirene
- **Botão:** "CHAMAR POLÍCIA"

---

## 15. CHECKLIST DE IMPLEMENTAÇÃO

- [ ] Paleta de cores definida em variáveis CSS/SCSS
- [ ] Tipografia importada e configurada
- [ ] Componentes de botão criados (primário, secundário, pânico)
- [ ] Cards de contato/serviço desenvolvidos
- [ ] Animações implementadas (pulso, transições)
- [ ] Ícones otimizados e integrados
- [ ] Testes de acessibilidade (WCAG AA mínimo)
- [ ] Responsividade testada (mobile, tablet, desktop)
- [ ] Performance otimizada (Lighthouse 90+)
- [ ] Testes de usabilidade com usuários reais
- [ ] Documentação de design finalizada
- [ ] Guia de estilo compartilhado com time