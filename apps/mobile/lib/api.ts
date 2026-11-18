import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearStorage, getStoredRefreshToken, setStoredToken, setStoredRefreshToken } from '@/lib/storage';
import { runPasswordChangeRequired, runUnauthorizedHandler } from '@/lib/unauthorized';
import { getDeviceSigninToken } from '@/lib/device-signin';
import { AUDIO_CONSENT_VERSION, TERMS_VERSION } from '@/lib/settings';

const TOKEN_KEY = '@panico_token';

// Valor vem do app.config.js (extra.apiUrl). Bloqueia localhost para evitar builds apontando local.
const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';
const configuredApiUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? PROD_API_URL;
const API_URL = /localhost|127\.0\.0\.1/i.test(configuredApiUrl)
  ? PROD_API_URL
  : configuredApiUrl;
const DEFAULT_TIMEOUT_MS = 15000;

function getToken(): string | null {
  if (typeof global === 'undefined') return null;
  try {
    return (global as unknown as { __token?: string }).__token ?? null;
  } catch {
    return null;
  }
}

async function getTokenAsync(): Promise<string | null> {
  const fromMemory = getToken();
  if (fromMemory) return fromMemory;
  try {
    const stored = await AsyncStorage.getItem(TOKEN_KEY);
    if (stored) {
      setToken(stored);
      return stored;
    }
  } catch {}
  return null;
}

/** S1.P2 (SUG-002): áudio do evento só pelo endpoint autenticado; token no header, nunca na URL. */
export async function authenticatedAudioSource(
  audioUrl: string,
): Promise<{ uri: string; headers?: Record<string, string> }> {
  const uri = audioUrl.startsWith('/') ? `${API_URL}${audioUrl}` : audioUrl;
  const token = await getTokenAsync();
  return token ? { uri, headers: { Authorization: `Bearer ${token}` } } : { uri };
}

export function setToken(token: string | null) {
  try {
    (global as unknown as { __token?: string }).__token = token ?? undefined;
  } catch {}
}

/** RN-014 (S4.P8): audio so e gravado com consentimento especifico, concedido e nao revogado. */
export function hasAudioConsent(u: Pick<User, 'audioConsentAt' | 'audioConsentRevokedAt'> | null | undefined): boolean {
  return Boolean(u?.audioConsentAt && !u.audioConsentRevokedAt);
}

/** Titular ainda nao respondeu ao pedido de consentimento de audio. */
export function audioConsentUndecided(u: Pick<User, 'audioConsentAt' | 'audioConsentRevokedAt'> | null | undefined): boolean {
  return Boolean(u && !u.audioConsentAt && !u.audioConsentRevokedAt);
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'TITULAR' | 'CONTATO' | 'CUIDADOR' | 'OPERADOR' | 'ADMIN_MASTER' | string;
  accountStatus?: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'INACTIVE' | string;
  mustChangePassword?: boolean;
  cpf?: string;
  phone?: string;
  service?: 'PANIC' | 'HEALTH' | 'BOTH' | null;
  contact?: boolean;
  roomToolEnabled?: boolean;
  roomJoinEnabled?: boolean;
  roomPrivateEnabled?: boolean;
  sigsSearchEnabled?: boolean;
  roomToolOpen?: boolean;
  audioConsentVersion?: string | null;
  audioConsentAt?: string | null;
  audioConsentRevokedAt?: string | null;
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface CaregiverHealthUser {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  service?: string;
  active: boolean;
}

export interface CaregiverScheduleSlot {
  id?: string;
  dayOfWeek: number;
  period: string;
  startMinutes: number;
  endMinutes: number;
  healthUserId?: string | null;
  healthUserName?: string | null;
}

export interface CaregiverProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  active: boolean;
  notes?: string | null;
  healthUsers: CaregiverHealthUser[];
  schedules: CaregiverScheduleSlot[];
}

export interface StationProfile {
  id: string;
  name: string;
  kind: 'FIXED' | 'MOBILE';
  description?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  scheduleNotes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  accuracyM?: number | null;
  active: boolean;
  lastPositionAt?: string | null;
}

export interface RegisterResult {
  user?: User;
  message?: string;
  accountStatus?: 'PENDING' | 'ACTIVE' | 'REJECTED' | string;
}

export interface UserDevice {
  id: string;
  userId: string;
  deviceIdentifier: string;
  platform: 'android' | 'ios' | 'web' | string;
  appVersion?: string | null;
  deviceName?: string | null;
  active: boolean;
  lastSeenAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PanicEventReceived {
  id: string;
  userId: string;
  createdAt: string;
  subEvent?: number;
  status: string;
  eventType?: 'PANIC' | 'HEALTH';
  triggerMode?: 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH';
  healthRiskProfile?: 'LOW' | 'MEDIUM' | 'HIGH' | null;
  latitude: number;
  longitude: number;
  accuracyM: number;
  capturedAt: string;
  audioUrl: string | null;
  addressStreet?: string | null;
  addressNeighborhood?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  user?: { id: string; name: string; email: string; cpf: string };
}

/**
 * Tenta renovar silenciosamente o access token sem interromper o fluxo do usuário.
 * Nível 1 — refresh token (7 dias, AsyncStorage)
 * Nível 2 — device signin token (270 dias, SecureStore)
 * Retorna o novo access token ou null se todos os níveis falharem.
 */
async function attemptSilentReAuth(): Promise<string | null> {
  // Nível 1: refresh token
  const storedRefresh = await getStoredRefreshToken();
  if (storedRefresh) {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: storedRefresh, refresh_token: storedRefresh }),
      });
      const data = (await res.json().catch(() => ({}))) as any;
      const newAccess = data.access_token ?? data.accessToken;
      const newRefresh = data.refresh_token ?? data.refreshToken;
      if (res.ok && newAccess) {
        setToken(newAccess);
        await setStoredToken(newAccess);
        if (newRefresh) await setStoredRefreshToken(newRefresh);
        return newAccess;
      }
    } catch {}
  }

  // Nível 2: device signin token (SecureStore — expira em 270 dias)
  try {
    const deviceToken = await getDeviceSigninToken();
    if (deviceToken) {
      const res = await fetch(`${API_URL}/auth/device-signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signinToken: deviceToken }),
      });
      const data = (await res.json().catch(() => ({}))) as any;
      const newAccess = data.access_token ?? data.accessToken;
      const newRefresh = data.refresh_token ?? data.refreshToken;
      if (res.ok && newAccess) {
        setToken(newAccess);
        await setStoredToken(newAccess);
        if (newRefresh) await setStoredRefreshToken(newRefresh);
        return newAccess;
      }
    }
  } catch {}

  return null;
}

/** Erro de API com código legível por máquina (S0.P4) e status HTTP. */
export type ApiError = Error & { code?: string; status?: number };

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getTokenAsync();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  } else {
    delete headers['Content-Type'];
  }

  let res: Response;
  const controller = new AbortController();
  const timeoutMs =
    typeof (options as { timeoutMs?: unknown }).timeoutMs === 'number'
      ? ((options as { timeoutMs?: number }).timeoutMs as number)
      : DEFAULT_TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers, signal: controller.signal });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/aborted|aborterror/i.test(msg)) {
      throw new Error('A requisição demorou demais. Tente novamente.');
    }
    if (/network request failed|failed to fetch|network error/i.test(msg)) {
      throw new Error('Sem conexão. Tente novamente.');
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }

  // Para endpoints de autenticação (login/register), 401 significa credenciais inválidas.
  // Não tratar como sessão expirada — deixar cair no bloco !res.ok que mostra a mensagem real.
  const isPublicAuthEndpoint =
    path === '/auth/login' ||
    path === '/auth/register' ||
    path === '/auth/device-signin' ||
    path === '/auth/password/start' ||
    path === '/auth/password/complete';

  if (res.status === 401 && !isPublicAuthEndpoint && path !== '/auth/refresh') {
    const newAccess = await attemptSilentReAuth();
    if (newAccess) {
      try {
        const newHeaders = { ...headers, Authorization: `Bearer ${newAccess}` };
        const retryRes = await fetch(`${API_URL}${path}`, { ...options, headers: newHeaders });
        if (retryRes.ok) {
          const text = await retryRes.text();
          return (text ? JSON.parse(text) : {}) as T;
        }
      } catch {}
    }
    setToken(null);
    await clearStorage().catch(() => {});
    runUnauthorizedHandler();
    throw new Error('Sessão expirada. Faça login novamente.');
  }
  if (res.status === 401 && !isPublicAuthEndpoint) {
    setToken(null);
    await clearStorage().catch(() => {});
    runUnauthorizedHandler();
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    if (res.status === 403 && err.code === 'PASSWORD_CHANGE_REQUIRED') {
      runPasswordChangeRequired();
    }
    // S0.P4: propagar o código de erro do backend (ex.: SEARCH_QUOTA_EXCEEDED) para a tela chavear
    // por código, não por texto da mensagem.
    const error = new Error(err.message || 'Erro na requisição') as ApiError;
    if (typeof err.code === 'string') error.code = err.code;
    error.status = res.status;
    throw error;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : {}) as T;
}

export type SosPatientOption = {
  id: string;
  name: string;
  service: 'PANIC' | 'HEALTH' | 'BOTH' | null;
  self: boolean;
};

export const samuSos = {
  patients: () => api<SosPatientOption[]>('/integrations/samu/sos/patients'),
};

export const caregivers = {
  me: () => api<CaregiverProfile>('/caregivers/me'),
  searchHealthUsers: (q: string) =>
    api<CaregiverHealthUser[]>(`/caregivers/me/health-users/search?q=${encodeURIComponent(q)}`),
  linkHealthUser: (healthUserId: string) =>
    api<CaregiverProfile>('/caregivers/me/health-users', {
      method: 'POST',
      body: JSON.stringify({ healthUserId }),
    }),
  unlinkHealthUser: (healthUserId: string) =>
    api<CaregiverProfile>(`/caregivers/me/health-users/${healthUserId}`, { method: 'DELETE' }),
  transitGap: () => api<{ minutes: number }>('/caregivers/transit-gap'),
  searchContext: () =>
    api<{ titulars: { id: string; name: string; service: string }[]; transitGapMinutes: number }>(
      '/caregivers/search-context',
    ),
  searchAvailable: (body: {
    name?: string;
    titularUserId?: string;
    windows: { dayOfWeek: number; startMinutes?: number; endMinutes?: number }[];
  }) =>
    api<{
      titular: { id: string; name: string };
      days: {
        dayOfWeek: number;
        matches: {
          caregiverUserId: string;
          caregiverName: string;
          phone: string | null;
          startMinutes: number;
          endMinutes: number;
          slotId: string;
        }[];
      }[];
    }>('/caregivers/available/search', { method: 'POST', body: JSON.stringify(body) }),
  createHire: (body: {
    caregiverUserId: string;
    titularUserId?: string;
    dayOfWeek: number;
    startMinutes: number;
    endMinutes: number;
  }) =>
    api<{ id: string; status: string }>('/caregivers/hire-requests', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  listAssignments: () =>
    api<
      {
        titular: { id: string; name: string };
        caregiverUserId: string;
        name: string;
        phone: string | null;
        email: string;
        slots: { dayOfWeek: number; startMinutes: number; endMinutes: number; period: string }[];
      }[]
    >('/caregivers/assignments'),
  removeAssignment: (caregiverUserId: string, titularUserId?: string) => {
    const query = titularUserId ? `?titularUserId=${encodeURIComponent(titularUserId)}` : '';
    return api(`/caregivers/assignments/${caregiverUserId}${query}`, { method: 'DELETE' });
  },
  cancelHire: (id: string) => api(`/caregivers/hire-requests/${id}`, { method: 'DELETE' }),
  listHires: () =>
    api<
      {
        id: string;
        status: string;
        dayOfWeek: number;
        startMinutes: number;
        endMinutes: number;
        titular: { id: string; name: string };
        caregiver: { id: string; name: string; phone: string | null };
      }[]
    >('/caregivers/hire-requests'),
  acceptHire: (id: string) => api(`/caregivers/me/hire-requests/${id}/accept`, { method: 'POST' }),
  rejectHire: (id: string) => api(`/caregivers/me/hire-requests/${id}/reject`, { method: 'POST' }),
  replaceDay: (body: {
    dayOfWeek: number;
    slots: { healthUserId: string; startMinutes: number; endMinutes: number }[];
  }) =>
    api<CaregiverProfile>('/caregivers/me/schedules/day', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  listDirectMessages: (caregiverUserId: string, titularUserId?: string) => {
    const query = new URLSearchParams({ caregiverUserId });
    if (titularUserId) query.set('titularUserId', titularUserId);
    return api<{
      titularUserId: string;
      caregiverUserId: string;
      messages: { id: string; body: string; authorUserId: string; authorName: string; createdAt: string }[];
    }>(`/caregivers/direct-messages?${query.toString()}`);
  },
  sendDirectMessage: (body: { caregiverUserId: string; titularUserId?: string; body: string }) =>
    api<{ id: string; body: string; authorUserId: string; authorName: string; createdAt: string }>(
      '/caregivers/direct-messages',
      { method: 'POST', body: JSON.stringify(body) },
    ),
};

export const stations = {
  me: () => api<StationProfile>('/stations/me'),
  reportPosition: (payload: {
    latitude: number;
    longitude: number;
    accuracyM?: number;
    capturedAt?: string;
  }) =>
    api<StationProfile>('/stations/me/position', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const auth = {
  login: async (email: string, password: string) => {
    const res = await api<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, consentVersion: TERMS_VERSION }),
    });
    const access: string = res?.access_token ?? res?.accessToken;
    const refresh: string | undefined = res?.refresh_token ?? res?.refreshToken;
    const mustChangePassword: boolean = Boolean(res?.mustChangePassword);
    // backend não retorna user no login — busca via /auth/me com o token recém emitido
    setToken(access);
    let user: User | null = null;
    try {
      user = await api<User>('/auth/me');
    } catch (_) {}
    return {
      access_token: access,
      refresh_token: refresh,
      mustChangePassword,
      user,
    } as {
      access_token: string;
      refresh_token?: string;
      mustChangePassword: boolean;
      user: User | null;
    };
  },
  passwordStart: (identifier: string) =>
    api<{ message: string }>('/auth/password/start', {
      method: 'POST',
      body: JSON.stringify({ identifier: identifier.trim() }),
    }),
  passwordComplete: (data: { identifier: string; code: string; newPassword: string }) =>
    api<{ message: string }>('/auth/password/complete', {
      method: 'POST',
      body: JSON.stringify({ ...data, identifier: data.identifier.trim() }),
    }),
  register: (data: {
    name: string;
    email: string;
    cpf: string;
    password: string;
    cep?: string;
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    phone?: string;
    profileType?: 'TITULAR' | 'CONTATO' | 'CUIDADOR';
    service?: 'PANIC' | 'HEALTH' | 'BOTH';
    signupJustification?: string;
    inviteCode?: string;
  }) =>
    api<RegisterResult>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ ...data, consentVersion: TERMS_VERSION }),
    }),
  deviceSignin: (signinToken: string) =>
    api<any>('/auth/device-signin', {
      method: 'POST',
      body: JSON.stringify({ signinToken }),
    }),
  registerDeviceSigninToken: (data: {
    deviceIdentifier: string;
    platform: 'android' | 'ios' | 'web';
    appVersion?: string;
    deviceName?: string;
  }) =>
    api<{ signinToken: string; expiresAt: string; message: string }>('/auth/device-signin-token', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  logout: () => api<{ message: string }>('/auth/logout', { method: 'POST' }),
  deactivate: (reason?: string) =>
    api<{ message: string }>('/auth/deactivate', {
      method: 'POST',
      body: JSON.stringify(reason ? { reason } : {}),
    }),
  me: () => api<User>('/auth/me'),
  updateMe: (data: Partial<User>) => api<User>('/auth/me', { method: 'PATCH', body: JSON.stringify(data) }),
  setAudioConsent: (granted: boolean) =>
    api<User>('/auth/me/audio-consent', {
      method: 'PUT',
      body: JSON.stringify({ granted, version: AUDIO_CONSENT_VERSION }),
    }),
  lookupSigsCadastro: () =>
    api<SigsCadastroLookup>('/auth/me/sigs-cadastro', { method: 'POST' }),
};

export type SigsCadastroFields = {
  matricula: string;
  displayName: string;
  name: string;
  cpf: string | null;
  phone: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
};

export type SigsCadastroLookup =
  | { mode: 'cpf'; fields: SigsCadastroFields }
  | { mode: 'choose'; candidates: SigsCadastroFields[] }
  | { mode: 'none' };

/** Co-contato: só o nome (RN-BP §6.1). */
export type CoContact = {
  id: string;
  name: string;
};

export type ContactPeerGroup = {
  owner: { id: string; name: string };
  peers: CoContact[];
};

export type SupportLink = {
  id: string;
  userId: string;
  user: { id: string; name: string };
};

export type ContactInviteReceived = {
  id: string;
  userId: string;
  invitedAt: string;
  user: { id: string; name: string; city?: string | null };
};

export type MyContact = {
  id: string;
  kind: 'LINK' | 'INVITE';
  status: 'PENDENTE' | 'ATIVO' | 'ENCERRADO' | 'CONVITE';
  name: string;
  displayName?: string | null;
  phone: string;
  email?: string | null;
  invitedAt?: string | null;
  expiresAt?: string | null;
};

/** S0.P5: itens locais têm `id`; candidatos do SIGS vêm sem conta (source 'SIGS', CPF mascarado). */
export type ContactSearchResult = {
  id?: string;
  name: string;
  city?: string | null;
  source?: 'LOCAL' | 'SIGS';
  cpfMasked?: string | null;
};

export type ContactPreview = { id: string; name: string; phone: string; email: string | null };

export type ContactInviteInput = {
  name: string;
  phone: string;
  email?: string;
  cpf?: string;
  displayName?: string;
};

export const contacts = {
  list: () => api<MyContact[]>('/contacts'),
  /** Até 2 buscas / 15 min; 429 = usar entrada manual. */
  search: (name: string) => api<ContactSearchResult[]>(`/contacts/search?name=${encodeURIComponent(name)}`),
  preview: (id: string) => api<ContactPreview>(`/contacts/search/${id}/preview`),
  listPeers: () => api<ContactPeerGroup[]>('/contacts/peers'),
  listMySupportLinks: () => api<SupportLink[]>('/contacts/supporting'),
  listMyInvites: () => api<ContactInviteReceived[]>('/contacts/my-invites'),
  acceptInvite: (id: string) =>
    api<{ message: string; ownerName: string }>(`/contacts/invites/${id}/accept`, { method: 'POST' }),
  retireContactRole: (justification: string) =>
    api<{ message: string; endedLinks: number }>('/contacts/supporting/retire', {
      method: 'POST',
      body: JSON.stringify({ justification }),
    }),
  declineInvite: (id: string, reason?: string) =>
    api<{ message: string }>(`/contacts/invites/${id}/decline`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  leaveAsContact: (id: string, justification: string) =>
    api<{ message: string; ownerName: string }>(`/contacts/supporting/${id}/leave`, {
      method: 'POST',
      body: JSON.stringify({ justification }),
    }),
  create: (data: { contactUserId: string; displayName?: string }) =>
    api<MyContact>('/contacts', { method: 'POST', body: JSON.stringify(data) }),
  invite: (data: ContactInviteInput) =>
    api<{ message: string }>('/contacts/invite', { method: 'POST', body: JSON.stringify(data) }),
  resend: (id: string) => api<{ message: string }>(`/contacts/invite/${id}/resend`, { method: 'POST' }),
  update: (id: string, data: { displayName?: string }) =>
    api<MyContact>(`/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string, reason?: string) =>
    api(`/contacts/${id}`, { method: 'DELETE', body: JSON.stringify({ reason }) }),
};

export const deviceTokens = {
  /** Registra o token do dispositivo; o backend usa o userId do JWT. */
  register: (data: {
    token: string;
    platform: 'android' | 'ios' | 'web';
    deviceIdentifier?: string;
    appVersion?: string;
    deviceName?: string;
  }) =>
    api<unknown>('/device-tokens', { method: 'POST', body: JSON.stringify(data) }),
};

export const devices = {
  sync: (data: {
    deviceIdentifier: string;
    platform: 'android' | 'ios' | 'web';
    appVersion?: string;
    deviceName?: string;
    camouflageEnabled?: boolean;
    healthModeEnabled?: boolean;
    healthRiskProfile?: 'LOW' | 'MEDIUM' | 'HIGH';
  }) => api('/devices/sync', { method: 'POST', body: JSON.stringify(data) }),
  list: () => api<UserDevice[]>('/devices'),
  remove: (id: string) => api<{ message: string; device: UserDevice }>(`/devices/${id}`, { method: 'DELETE' }),
};

/**
 * Envia o evento de emergência imediatamente (sem áudio) via JSON.
 * A lógica de refresh de token é herdada de api().
 * O áudio é anexado posteriormente via updatePanicEventAudio().
 */
export async function sendPanicEvent(payload: {
  latitude: number;
  longitude: number;
  accuracyM: number;
  capturedAt: string;
  eventType?: 'PANIC' | 'HEALTH';
  triggerMode?: 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH';
  healthRiskProfile?: 'LOW' | 'MEDIUM' | 'HIGH';
  audioDurationS?: number;
  /** S4.P6: cuidador aciona em nome do titular vinculado. */
  onBehalfOfUserId?: string;
  addressStreet?: string;
  addressNeighborhood?: string;
  addressCity?: string;
  addressState?: string;
}): Promise<PanicEventReceived> {
  return api<PanicEventReceived>('/panic-events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Faz upload do áudio gravado para um evento já criado (POST /:id/audio; S4.P5).
 * Chamado após o disparo imediato, em background — falha não cancela o evento (fila em panic-audio-queue).
 * Inclui retry automático via refresh token em caso de 401.
 */
export async function updatePanicEventAudio(
  eventId: string,
  audio: { uri: string; name: string; type: string },
): Promise<PanicEventReceived> {
  const formData = new FormData();
  formData.append('audio', audio as unknown as Blob);

  const token = await getTokenAsync();
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const doRequest = async (authHeaders: Record<string, string>): Promise<Response> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    try {
      return await fetch(`${API_URL}/panic-events/${eventId}/audio`, {
        method: 'POST',
        headers: authHeaders,
        body: formData,
        signal: controller.signal,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (/aborted|aborterror/i.test(msg)) throw new Error('A requisição demorou demais. Tente novamente.');
      if (/network request failed|failed to fetch|network error/i.test(msg)) throw new Error('Sem conexão. Tente novamente.');
      throw e;
    } finally {
      clearTimeout(timeout);
    }
  };

  let res = await doRequest(headers);

  if (res.status === 401) {
    const newAccess = await attemptSilentReAuth();
    if (newAccess) {
      try {
        res = await doRequest({ Authorization: `Bearer ${newAccess}` });
      } catch {}
    }
    if (res.status === 401) {
      throw new Error('Sessão expirada ao enviar áudio.');
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Erro ao enviar áudio');
  }

  return res.json() as Promise<PanicEventReceived>;
}

export interface NotificationStatusItem {
  contactId: string;
  contactName: string;
  contactUserId: string | null;
  /** Honesto desde S2.P2: true so com entrega comprovada. */
  received: boolean;
  deliveryStatus?: 'DELIVERED' | 'PENDING' | 'FAILED';
  channels?: { sms: boolean; push: boolean };
  failureReason?: string | null;
  answer?: 'ACKNOWLEDGED' | 'REJECTED' | null;
  readAt: string | null;
}

export const panicEvents = {
  list: () => api<unknown[]>('/panic-events'),
  received: () => api<PanicEventReceived[]>('/panic-events/received'),
  getReceived: (id: string) => api<PanicEventReceived>(`/panic-events/received/${id}`),
  getReceivedCoContacts: (id: string) => api<CoContact[]>(`/panic-events/received/${id}/co-contacts`),
  get: (id: string) => api<PanicEventReceived & { notificationLogs?: unknown[] }>(`/panic-events/${id}`),
  getNotificationStatus: (id: string) => api<NotificationStatusItem[]>(`/panic-events/${id}/notification-status`),
  markRead: (id: string) => api<unknown>(`/panic-events/${id}/read`, { method: 'POST' }),
  acknowledgeAlert: (id: string, status: 'ACKNOWLEDGED' | 'REJECTED' = 'ACKNOWLEDGED') =>
    api<{ id: string; panicEventId: string; status: string; acknowledgedAt: string; responseTimeS: number }>(
      `/panic-events/${id}/acknowledge-alert`,
      {
        method: 'POST',
        body: JSON.stringify({ status }),
      },
    ),
  rooms: () =>
    api<
      {
        id: string;
        status: string;
        eventType: string;
        createdAt: string;
        titularName: string;
        roomOpenedAt?: string | null;
      }[]
    >('/panic-events/rooms'),
  openRoom: (id: string) =>
    api<{ created: boolean; roomOpenedAt: string }>(`/panic-events/${id}/room/open`, { method: 'POST' }),
  pendingRooms: (since: string) =>
    api<{ id: string; eventType: string; createdAt: string; titularName: string; roomOpenedAt: string }[]>(
      `/panic-events/rooms/pending?since=${encodeURIComponent(since)}`,
    ),
  room: (id: string) =>
    api<{
      status: string;
      writable: boolean;
      selfUserId: string;
      participants: { userId: string; name: string; role: string }[];
      messages: { id: string; body: string; authorUserId: string | null; authorRole: string; authorName: string; createdAt: string }[];
    }>(`/panic-events/${id}/room`),
  postRoom: (id: string, body: string) =>
    api(`/panic-events/${id}/room`, { method: 'POST', body: JSON.stringify({ body }) }),
  optInCamouflageChat: (id: string, acknowledgeRisk = true) =>
    api<{ optedIn: boolean; version: string; copy: string }>(`/panic-events/${id}/camouflage-chat-opt-in`, {
      method: 'POST',
      body: JSON.stringify({ acknowledgeRisk }),
    }),
  roomPair: (id: string, peerUserId: string) =>
    api<{
      writable: boolean;
      selfUserId: string;
      peerName: string;
      messages: { id: string; body: string; authorUserId: string | null; authorRole: string; authorName: string; createdAt: string }[];
    }>(`/panic-events/${id}/room/pair?peerUserId=${encodeURIComponent(peerUserId)}`),
  postRoomPair: (id: string, peerUserId: string, body: string) =>
    api(`/panic-events/${id}/room/pair`, {
      method: 'POST',
      body: JSON.stringify({ peerUserId, body }),
    }),
  close: (id: string) => api<PanicEventReceived>(`/panic-events/${id}/close`, { method: 'PATCH' }),
  createSubEvent: (
    id: string,
    payload: {
      latitude: number;
      longitude: number;
      accuracyM: number;
      capturedAt: string;
      addressStreet?: string;
      addressNeighborhood?: string;
      addressCity?: string;
      addressState?: string;
    },
  ) => api<PanicEventReceived>(`/panic-events/${id}/sub-event`, { method: 'POST', body: JSON.stringify(payload) }),
};
