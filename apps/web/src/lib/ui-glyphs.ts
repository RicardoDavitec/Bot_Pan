/**
 * Biblioteca de glifos UI (Unicode + mapa Lucide/Ionicons).
 *
 * Padrao compartilhavel Bot_Pan e samu-operacional: mesmo `id` semantico,
 * mesmo fallback Unicode. Vetor preferido: Lucide no web SAMU, Ionicons no
 * app Bot_Pan. Nao usar este fallback em poll/SSE de mapa pago.
 *
 * Levantamento e conflitos: `docs/02-arquitetura/UI_GLYPHS.md`
 * (SAMU: `docs/02_arquitetura/UI_GLYPHS.md`).
 */

export type UiGlyphProduct = 'botpan' | 'samu';

export type UiGlyphDef = {
  /** Fallback Unicode (web sem Lucide / RN sem Ionicons). */
  char: string;
  codepoint: string;
  role: string;
  /** Nome Lucide (`lucide-react`). Null = nao ha equivalente usado. */
  lucide: string | null;
  /** Nome Ionicons (`@expo/vector-icons`). */
  ion: string | null;
  products: readonly UiGlyphProduct[];
};

export const UI_GLYPHS = {
  panelExpand: {
    char: '▶',
    codepoint: 'U+25B6',
    role: 'Expandir painel/menu lateral (estado recolhido)',
    lucide: 'ChevronRight',
    ion: 'chevron-forward',
    products: ['botpan', 'samu'],
  },
  panelCollapse: {
    char: '◀',
    codepoint: 'U+25C0',
    role: 'Recolher painel/menu lateral (estado aberto)',
    lucide: 'ChevronLeft',
    ion: 'chevron-back',
    products: ['botpan', 'samu'],
  },
  disclosureOpen: {
    char: '▼',
    codepoint: 'U+25BC',
    role: 'Acordeao/grupo aberto (conteudo abaixo)',
    lucide: 'ChevronDown',
    ion: 'chevron-down',
    products: ['botpan', 'samu'],
  },
  disclosureClosed: {
    char: '▶',
    codepoint: 'U+25B6',
    role: 'Acordeao/grupo fechado',
    lucide: 'ChevronRight',
    ion: 'chevron-forward',
    products: ['botpan', 'samu'],
  },
  disclosureCollapseUp: {
    char: '▲',
    codepoint: 'U+25B2',
    role: 'Grupo aberto com chevron para cima (legado RO SAMU)',
    lucide: 'ChevronUp',
    ion: 'chevron-up',
    products: ['samu'],
  },
  deskCollapse: {
    char: '◀',
    codepoint: 'U+25C0',
    role: 'Deprecated: use panelCollapse. Retração horizontal de coluna/painel',
    lucide: 'ChevronLeft',
    ion: 'chevron-back',
    products: ['botpan', 'samu'],
  },
  close: {
    char: '✕',
    codepoint: 'U+2715',
    role: 'Fechar modal, overlay ou drawer',
    lucide: 'X',
    ion: 'close',
    products: ['botpan', 'samu'],
  },
  removeChip: {
    char: '×',
    codepoint: 'U+00D7',
    role: 'Remover item de chip (CID, tag)',
    lucide: 'X',
    ion: 'close',
    products: ['samu'],
  },
  approve: {
    char: '✓',
    codepoint: 'U+2713',
    role: 'Aprovar, salvo, entregue, lido, registrado',
    lucide: 'Check',
    ion: 'checkmark',
    products: ['botpan', 'samu'],
  },
  fail: {
    char: '✗',
    codepoint: 'U+2717',
    role: 'Falha / notificacao nao recebida',
    lucide: 'X',
    ion: 'close-circle',
    products: ['botpan'],
  },
  doneEmpty: {
    char: '✅',
    codepoint: 'U+2705',
    role: 'Empty state: nada pendente',
    lucide: 'CheckCircle2',
    ion: 'checkmark-circle',
    products: ['botpan'],
  },
  live: {
    char: '●',
    codepoint: 'U+25CF',
    role: 'Canal ao vivo conectado (SSE)',
    lucide: 'Circle',
    ion: 'radio-button-on',
    products: ['botpan'],
  },
  urgencyHigh: {
    char: '!',
    codepoint: 'U+0021',
    role: 'Urgencia alta no label do pin do mapa',
    lucide: 'AlertTriangle',
    ion: 'warning',
    products: ['botpan'],
  },
  urgencyMed: {
    char: '•',
    codepoint: 'U+2022',
    role: 'Urgencia media no label do pin do mapa',
    lucide: 'Circle',
    ion: 'ellipse',
    products: ['botpan'],
  },
  info: {
    char: 'ℹ',
    codepoint: 'U+2139',
    role: 'Abrir detalhe do usuario / informacao',
    lucide: 'Info',
    ion: 'information-circle-outline',
    products: ['botpan'],
  },
  loading: {
    char: '⏳',
    codepoint: 'U+23F3',
    role: 'Carregando',
    lucide: 'Loader2',
    ion: 'hourglass-outline',
    products: ['botpan', 'samu'],
  },
  passwordShow: {
    char: '👁',
    codepoint: 'U+1F441',
    role: 'Mostrar senha',
    lucide: 'Eye',
    ion: 'eye-outline',
    products: ['botpan', 'samu'],
  },
  passwordHide: {
    char: '🙈',
    codepoint: 'U+1F648',
    role: 'Ocultar senha (legado emoji; preferir EyeOff/eye-off)',
    lucide: 'EyeOff',
    ion: 'eye-off-outline',
    products: ['botpan', 'samu'],
  },
  settings: {
    char: '⚙️',
    codepoint: 'U+2699 U+FE0F',
    role: 'Configuracoes',
    lucide: 'Settings',
    ion: 'settings-outline',
    products: ['botpan', 'samu'],
  },
  users: {
    char: '👥',
    codepoint: 'U+1F465',
    role: 'Usuarios / pendentes',
    lucide: 'Users',
    ion: 'people',
    products: ['botpan', 'samu'],
  },
  user: {
    char: '👤',
    codepoint: 'U+1F464',
    role: 'Usuario no campo de login',
    lucide: 'User',
    ion: 'person-outline',
    products: ['samu'],
  },
  lock: {
    char: '🔒',
    codepoint: 'U+1F512',
    role: 'Campo senha',
    lucide: 'Lock',
    ion: 'lock-closed-outline',
    products: ['samu'],
  },
  shield: {
    char: '🛡️',
    codepoint: 'U+1F6E1 U+FE0F',
    role: 'Acessos e permissoes',
    lucide: 'Shield',
    ion: 'shield-checkmark-outline',
    products: ['botpan'],
  },
  records: {
    char: '🗂️',
    codepoint: 'U+1F5C2 U+FE0F',
    role: 'Cadastro / arquivos de usuarios',
    lucide: 'FolderOpen',
    ion: 'file-tray-full-outline',
    products: ['botpan'],
  },
  contacts: {
    char: '📇',
    codepoint: 'U+1F4C7',
    role: 'Contatos',
    lucide: 'Contact',
    ion: 'people-outline',
    products: ['botpan'],
  },
  caregiver: {
    char: '🩺',
    codepoint: 'U+1FA7A',
    role: 'Cuidadores / saude',
    lucide: 'Stethoscope',
    ion: 'medkit',
    products: ['botpan', 'samu'],
  },
  location: {
    char: '📍',
    codepoint: 'U+1F4CD',
    role: 'Local, estacao, endereco',
    lucide: 'MapPin',
    ion: 'location-outline',
    products: ['botpan', 'samu'],
  },
  reports: {
    char: '📊',
    codepoint: 'U+1F4CA',
    role: 'Relatorios',
    lucide: 'BarChart3',
    ion: 'stats-chart-outline',
    products: ['botpan', 'samu'],
  },
  package: {
    char: '📦',
    codepoint: 'U+1F4E6',
    role: 'Distribuicao / pacote APK',
    lucide: 'Package',
    ion: 'cube-outline',
    products: ['botpan', 'samu'],
  },
  mobile: {
    char: '📱',
    codepoint: 'U+1F4F1',
    role: 'Portal / app movel',
    lucide: 'Tablet',
    ion: 'phone-portrait-outline',
    products: ['botpan'],
  },
  docs: {
    char: '📘',
    codepoint: 'U+1F4D8',
    role: 'Documentos / politicas',
    lucide: 'ClipboardList',
    ion: 'document-text-outline',
    products: ['botpan'],
  },
  audioOn: {
    char: '🔊',
    codepoint: 'U+1F50A',
    role: 'Som ligado / ouvir audio',
    lucide: 'Volume2',
    ion: 'volume-high-outline',
    products: ['botpan'],
  },
  audioOff: {
    char: '🔇',
    codepoint: 'U+1F507',
    role: 'Som desligado',
    lucide: 'VolumeX',
    ion: 'volume-mute-outline',
    products: ['botpan'],
  },
  alarm: {
    char: '🚨',
    codepoint: 'U+1F6A8',
    role: 'Alarme / alerta visual ativo',
    lucide: 'Siren',
    ion: 'warning',
    products: ['botpan', 'samu'],
  },
  alarmOff: {
    char: '🚫',
    codepoint: 'U+1F6AB',
    role: 'Alerta visual desligado',
    lucide: 'Ban',
    ion: 'ban',
    products: ['botpan'],
  },
  warning: {
    char: '⚠',
    codepoint: 'U+26A0',
    role: 'Aviso / chamado designado a reconhecer',
    lucide: 'AlertTriangle',
    ion: 'warning-outline',
    products: ['samu'],
  },
  ambulance: {
    char: '🚑',
    codepoint: 'U+1F691',
    role: 'Hub ocorrencia / unidade movel',
    lucide: 'Truck',
    ion: 'medical',
    products: ['samu'],
  },
  wrench: {
    char: '🔧',
    codepoint: 'U+1F527',
    role: 'Manutencao da viatura',
    lucide: 'Wrench',
    ion: 'construct-outline',
    products: ['samu'],
  },
  camouflage: {
    char: '🥗',
    codepoint: 'U+1F957',
    role: 'Modo camuflagem (app calorias)',
    lucide: null,
    ion: 'nutrition',
    products: ['botpan'],
  },
  bell: {
    char: '🔔',
    codepoint: 'U+1F514',
    role: 'Bolha flutuante / notificacao',
    lucide: 'Bell',
    ion: 'notifications',
    products: ['botpan'],
  },
} as const satisfies Record<string, UiGlyphDef>;

export type UiGlyphId = keyof typeof UI_GLYPHS;

export function uiGlyph(id: UiGlyphId): string {
  return UI_GLYPHS[id].char;
}

/** Divergencias encontradas; o `canonical` e o id a usar daqui pra frente. */
export const UI_GLYPH_CONFLICTS = [
  {
    purpose: 'Acordeao / grupo de nav',
    botpan: '▾ U+25BE / ▸ U+25B8 (triangulo pequeno)',
    samu: '▼ U+25BC / ▶ U+25B6 (triangulo cheio)',
    canonical: 'disclosureOpen / disclosureClosed',
    question:
      'Mesma funcao, desenhos diferentes. Canonical: ▼/▶ (legivel a 12px; ja usado no CollapsibleSection SAMU web+APK). Bot_Pan deixa de usar ▾/▸.',
  },
  {
    purpose: 'Recolher painel lateral',
    botpan: '◀ ▶ Unicode no botao redondo',
    samu: 'Lucide ChevronLeft / ChevronRight (sem glifo)',
    canonical: 'panelCollapse / panelExpand',
    question:
      'Nao misturar com acordeao. Painel = esquerda/direita. Acordeao = baixo/direita. SAMU APK usava ▶/▼ no mesmo controle de secao — e o par certo de acordeao, nao o de sidebar.',
  },
  {
    purpose: 'Grupo aberto na mesa RO',
    botpan: '—',
    samu: '▲ aberto / ▼ fechado (invertido vs CollapsibleSection)',
    canonical: 'disclosureOpen (▼) / disclosureClosed (▶)',
    question:
      'Por que ▲ no aberto? Semantica “clique para recolher para cima”, oposta ao ▼ “conteudo abaixo”. Canonical do acordeao e ▼ aberto. RO deve migrar.',
  },
  {
    purpose: 'Recolher colunas CRU',
    botpan: '◀ no sidebar (panelCollapse)',
    samu: 'legado ASCII de mesa; agora Lucide ChevronLeft/Right',
    canonical: 'panelCollapse / panelExpand',
    question:
      'E3 (17/09): retração horizontal unificada com chevron. deskCollapse fica alias deprecado de panelCollapse. Nao usar chrome ASCII de mesa.',
  },
  {
    purpose: 'Fechar vs remover chip',
    botpan: '✕ U+2715 fecha modal e tambem rejeita usuario',
    samu: 'Lucide X fecha; × U+00D7 remove CID',
    canonical: 'close (✕) vs removeChip (×) vs fail (✗)',
    question:
      'Tres x diferentes. ✕ fechar; × chip; ✗ falha. Rejeitar usuario nao deve reusar close — usar fail ou botao textual.',
  },
  {
    purpose: 'Mostrar / ocultar senha',
    botpan: 'web 👁️ U+1F441+FE0F / 🙈; app Ionicons eye / eye-off',
    samu: 'APK 👁 (sem FE0F) / 🙈; web Lucide Lock+User (sem toggle de olho)',
    canonical: 'passwordShow 👁 / vetor EyeOff no hide',
    question:
      '🙈 nao e “olho fechado”; e macaco. Bot_Pan app ja acertou com eye-off. Web dos dois deve ir para Eye/EyeOff. Enquanto houver Unicode, hide permanece 🙈 so por paridade do que ja esta na tela.',
  },
  {
    purpose: 'Alarme vs aviso',
    botpan: '🚨 alerta visual / modal; 🚫 off',
    samu: '⚠ chamado designado no HUB APK',
    canonical: 'alarm 🚨 vs warning ⚠',
    question:
      'Nao sao a mesma coisa. 🚨 = sirene/alarme em loop. ⚠ = atencao operacional (reconhecer chamado). Nao unificar o glifo.',
  },
  {
    purpose: 'Loading',
    botpan: '⏳ so em pendentes; resto e texto',
    samu: 'Lucide Loader2',
    canonical: 'loading + Loader2',
    question:
      'Nao espalhar ⏳. Preferir spinner vetorial; Unicode so se nao houver Lucide/Ionicons.',
  },
] as const;
