/**
 * Perfis OEM de proteção do alarme em background (S2.P8, anexo OEM_alarme_background).
 * Sem dependência de React Native: testável em Node.
 */
export type OemStepKind =
  | 'NOTIFICATIONS'
  | 'FULL_SCREEN_INTENT'
  | 'BATTERY_EXEMPT'
  | 'AUTOSTART'
  | 'BG_POPUP'
  | 'LOCKSCREEN'
  | 'PIN_RECENTS';

/** `true` = o app lê o estado; `false`/`best-effort` = só o usuário confirma ("Já fiz"). */
export type OemVerifiable = true | false | 'best-effort';

export type OemStep = {
  id: string;
  kind: OemStepKind;
  verifiable: OemVerifiable;
  title: string;
  howTo: string;
};

export type OemProfile = {
  id: 'xiaomi' | 'generic';
  label: string;
  steps: OemStep[];
};

export type DeviceIdentity = {
  manufacturer?: string | null;
  brand?: string | null;
  model?: string | null;
};

const BASE_STEPS: OemStep[] = [
  {
    id: 'notifications',
    kind: 'NOTIFICATIONS',
    verifiable: true,
    title: 'Notificacoes ligadas',
    howTo: 'Permita notificacoes e deixe o canal "Alertas de emergencia" com som.',
  },
  {
    id: 'fsi',
    kind: 'FULL_SCREEN_INTENT',
    verifiable: true,
    title: 'Notificacao em tela cheia',
    howTo: 'Permita que o app abra o alerta em tela cheia com a tela bloqueada.',
  },
  {
    id: 'battery',
    kind: 'BATTERY_EXEMPT',
    verifiable: true,
    title: 'Bateria sem restricoes',
    howTo: 'Em Economia de bateria, escolha "Sem restricoes" para este app.',
  },
];

const XIAOMI_STEPS: OemStep[] = [
  ...BASE_STEPS,
  {
    id: 'autostart',
    kind: 'AUTOSTART',
    verifiable: false,
    title: 'Inicio automatico',
    howTo: 'Em Seguranca > Permissoes > Inicio automatico, ligue este app.',
  },
  {
    id: 'popup',
    kind: 'BG_POPUP',
    verifiable: 'best-effort',
    title: 'Abrir janelas em segundo plano',
    howTo: 'Em Outras permissoes, permita "Exibir janelas pop-up em segundo plano".',
  },
  {
    id: 'lockscreen',
    kind: 'LOCKSCREEN',
    verifiable: 'best-effort',
    title: 'Mostrar na tela de bloqueio',
    howTo: 'Em Outras permissoes, permita "Mostrar na tela de bloqueio".',
  },
  {
    id: 'pin',
    kind: 'PIN_RECENTS',
    verifiable: false,
    title: 'Travar nos apps recentes',
    howTo: 'Abra os apps recentes, segure o card deste app e toque no cadeado.',
  },
];

const XIAOMI_BRANDS = ['xiaomi', 'redmi', 'poco'];

export function resolveOemProfile(device: DeviceIdentity): OemProfile {
  const manufacturer = (device.manufacturer ?? '').trim().toLowerCase();
  const brand = (device.brand ?? '').trim().toLowerCase();
  if (manufacturer === 'xiaomi' || XIAOMI_BRANDS.includes(brand)) {
    return { id: 'xiaomi', label: 'Xiaomi / Redmi / Poco', steps: XIAOMI_STEPS };
  }
  return { id: 'generic', label: 'Android', steps: BASE_STEPS };
}

export type OemStepState = 'OK' | 'FALTA' | 'NAO_VERIFICAVEL';

/**
 * Estado do passo: verificável usa a leitura do sistema; não verificável depende do "Já fiz".
 * Leitura ausente (falha da camada nativa) vira NAO_VERIFICAVEL, nunca OK.
 */
export function stepState(step: OemStep, read: boolean | null | undefined, confirmed: boolean): OemStepState {
  if (step.verifiable === true && typeof read === 'boolean') return read ? 'OK' : 'FALTA';
  return confirmed ? 'OK' : 'NAO_VERIFICAVEL';
}

export function protectionComplete(states: OemStepState[]): boolean {
  return states.length > 0 && states.every((s) => s === 'OK');
}
