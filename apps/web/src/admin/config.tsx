import React, { useEffect, useState, type ReactNode } from 'react';
import { stopEmergencyAlarm, testEmergencyAlarm } from './emergency-alarm';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from './local-settings';

type PanelPreference = { alarmSoundEnabled: boolean; alarmVisualEnabled: boolean };
import { SamuIntegrationBadge } from '../components/admin/samu-integration-badge';
import { CoverageLevelCard } from '../components/admin/coverage-level-card';
import { MaintToggle } from '../components/maint-toggle';
import { useCoverageCapabilities } from '../hooks/use-coverage-capabilities';
import type { CoverageCapabilitiesResponse } from '../lib/coverage-capabilities';

type AppSettings = {
  deviceSigninTokenExpirationDays?: number;
  refreshTokenExpirationDays?: number;
  passwordExpirationMonths?: number;
  passwordMinLength?: number;
  panicEscalationSlaSeconds?: number;
  healthEscalationSlaSeconds?: number;
  panicPushReminderEnabled?: boolean;
  panicPushReminderIntervalSeconds?: number;
  panicPushReminderMaxCount?: number;
  gpsTrackingEnabled?: boolean;
  gpsSendIntervalSeconds?: number;
  gpsMinDistanceMeters?: number;
  gpsMaxAccuracyMeters?: number;
  gpsGeofenceRadiusMeters?: number;
  gpsStopMinDurationSeconds?: number;
  gpsStopMaxSpeedKmh?: number;
  gpsOfflineQueueMaxItems?: number;
  gpsBackgroundTrackingEnabled?: boolean;
  gpsSnapToRoadsEnabled?: boolean;
  mapsPoiBusiness?: boolean;
  mapsPoiGovernment?: boolean;
  mapsPoiMedical?: boolean;
  mapsPoiSchool?: boolean;
  mapsPoiPark?: boolean;
  mapsPoiTransit?: boolean;
  mapsTrailGapMinutes?: number;
  mapsTrailMaxPoints?: number;
  mapsTrailLimitRecentWindow?: boolean;
  mapsTrailMaxMinutes?: number;
  caregiverTransitGapMinutes?: number;
  importSigsCadastroEnabled?: boolean;
  autoApprovePanicSignup?: boolean;
  autoApproveContactSignup?: boolean;
  operatorCloseInactivityMinutes?: number;
  panicAudioDurationS?: number;
  healthAudioDurationS?: number;
  smsPrimaryChannel?: 'device' | 'twilio';
  smsDeviceEnabled?: boolean;
  smsDeviceBaseUrl?: string;
  smsDeviceUsername?: string;
  smsDevicePassword?: string;
  smsDevicePasswordSet?: boolean;
  smsDeviceCarrier?: string;
  smsDeviceSenderPhone?: string;
  smsDeviceSimNumber?: number;
  smsTwilioFallbackEnabled?: boolean;
};

type SmsChannelStatus = {
  ready?: boolean;
  primary?: 'device' | 'twilio';
  deviceReady?: boolean;
  twilioReady?: boolean;
  twilioFallback?: boolean;
  legacyTwilio?: boolean;
};

type SmsProbeStep = {
  id?: string;
  status?: 'pass' | 'fail' | 'warn';
  message?: string;
  ms?: number;
  httpStatus?: number;
};

type SmsProbeBody = {
  ok?: boolean;
  error?: string;
  httpStatus?: number;
  summary?: string;
  checkedUrl?: string | null;
  steps?: SmsProbeStep[];
};

function smsProbeMessage(body: SmsProbeBody) {
  if (typeof body.summary === 'string' && body.summary.trim()) return body.summary;
  if (body.ok) return 'O celular respondeu. O canal do chip está alcançável.';
  if (body.error === 'sms_device_url_invalid') return 'Informe a URL do celular com http ou https, sem usuário e senha no endereço.';
  if (body.error === 'sms_device_unreachable') return 'Não foi possível alcançar o celular. Confira o Wi-Fi, a porta e se o aplicativo está em modo servidor.';
  if (body.error === 'sms_device_timeout') return 'O celular não respondeu a tempo.';
  if (body.error === 'sms_device_health_not_found') return 'O endereço respondeu, mas não é o servidor de SMS esperado.';
  if (body.httpStatus === 401 || body.error === 'sms_device_http_401') return 'O celular recusou o usuário ou a senha.';
  if (body.httpStatus === 500 || body.error === 'sms_device_http_500') return 'O celular respondeu, mas o teste de saúde dele falhou porque o aparelho está sem internet. O SMS do chip não depende disso.';
  return 'Não foi possível testar o celular.';
}

function smsProbeStepLabel(status?: SmsProbeStep['status']) {
  if (status === 'pass') return 'OK';
  if (status === 'warn') return 'Aviso';
  return 'Falha';
}

function BoolCheck({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="bool-check">
      <input
        type="checkbox"
        className="bool-check-input"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="bool-check-text">
        <span className="bool-check-label">{label}</span>
        {hint ? <span className="bool-check-hint">{hint}</span> : null}
      </span>
    </label>
  );
}

export default function AdminConfig({ accessToken }: { accessToken: string | null }) {
  const [settings, setSettings] = useState<AppSettings>({});
  const [alarmSettings, setAlarmSettings] = useState<AlarmLocalSettings>(() => loadAlarmLocalSettings());
  const [saving, setSaving] = useState(false);
  const [testingAlarm, setTestingAlarm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [smsStatus, setSmsStatus] = useState<SmsChannelStatus | null>(null);
  const [smsNotice, setSmsNotice] = useState<string | null>(null);
  const [smsProbeSteps, setSmsProbeSteps] = useState<SmsProbeStep[]>([]);
  const [probingSms, setProbingSms] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testingSms, setTestingSms] = useState(false);
  const [showSmsPassword, setShowSmsPassword] = useState(false);
  const { data: coverageSnap, reload: reloadCoverage } = useCoverageCapabilities(accessToken);
  const [coverageView, setCoverageView] = useState<CoverageCapabilitiesResponse | null>(null);
  const coverage = coverageView ?? coverageSnap;

  useEffect(() => {
    const headers: HeadersInit = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    fetch('/api/admin/config', { credentials: 'include', headers })
      .then((r) => r.json())
      .then(setSettings)
      .catch((e) => setError(String(e)));
    fetch('/api/admin/config/sms/status', { credentials: 'include', headers })
      .then((r) => (r.ok ? (r.json() as Promise<SmsChannelStatus>) : null))
      .then((body) => {
        if (body) setSmsStatus(body);
      })
      .catch(() => {});
    fetch('/api/admin/config/me', { credentials: 'include', headers })
      .then((r) => (r.ok ? (r.json() as Promise<PanelPreference>) : null))
      .then((pref) => {
        if (!pref) return;
        const next = { soundEnabled: pref.alarmSoundEnabled, visualEnabled: pref.alarmVisualEnabled };
        saveAlarmLocalSettings(next);
        setAlarmSettings(next);
      })
      .catch(() => {});
  }, [accessToken]);

  function updateField<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  function updateAlarmField<K extends keyof AlarmLocalSettings>(key: K, value: AlarmLocalSettings[K]) {
    setAlarmSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveAlarmLocalSettings(next);
      void fetch('/api/admin/config/me', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ alarmSoundEnabled: next.soundEnabled, alarmVisualEnabled: next.visualEnabled }),
      }).catch(() => {});
      return next;
    });
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      // coverageLevel só muda em PUT /coverage/level (card dedicado); smsDevicePasswordSet é só leitura.
      const { coverageLevel: _coverageLevel, smsDevicePasswordSet: _pwdSet, ...payload } = settings as Record<
        string,
        unknown
      > & { coverageLevel?: number; smsDevicePasswordSet?: boolean };
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify(payload),
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const typedPassword = (settings.smsDevicePassword ?? '').trim();
      const body = await res.json();
      setSettings(body);
      if (typedPassword && body.smsDevicePasswordSet) {
        setSmsNotice('A senha digitada foi gravada. O campo esvazia de propósito: o sistema não devolve a senha.');
      }
      const headers: HeadersInit = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      const statusRes = await fetch('/api/admin/config/sms/status', { credentials: 'include', headers });
      if (statusRes.ok) setSmsStatus(await statusRes.json());
      // Não deixa o Salvar geral “puxar” o card de nível para o default do fail-closed.
      const freshCoverage = await reloadCoverage();
      setCoverageView(freshCoverage);
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  async function probeSms() {
    setProbingSms(true);
    setSmsNotice(null);
    setSmsProbeSteps([]);
    try {
      const res = await fetch('/api/admin/config/sms/probe', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          baseUrl: settings.smsDeviceBaseUrl ?? '',
          username: settings.smsDeviceUsername ?? '',
          password: settings.smsDevicePassword ?? '',
        }),
      });
      const body = (await res.json().catch(() => ({ ok: false }))) as SmsProbeBody;
      setSmsNotice(smsProbeMessage(body));
      setSmsProbeSteps(Array.isArray(body.steps) ? body.steps : []);
    } catch (e) {
      setSmsNotice(String(e));
      setSmsProbeSteps([]);
    } finally {
      setProbingSms(false);
    }
  }

  async function sendTestSms() {
    setTestingSms(true);
    setSmsNotice(null);
    setSmsProbeSteps([]);
    try {
      const res = await fetch('/api/admin/config/sms/test', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ to: testTo }),
      });
      const body = await res.json().catch(() => ({ ok: false }));
      if (body.ok) {
        const via = body.channel === 'twilio' ? 'pela Twilio' : 'pelo chip Algar';
        if (body.fallbackFrom && (body.deviceError === 'sms_device_http_401' || body.deviceError === 'sms_device_http_403')) {
          setSmsNotice('O celular recusou o usuário ou a senha. A mensagem saiu pela Twilio. Copie os dois em Ajustes, Local Server, grave no painel e teste de novo.');
        } else if (body.fallbackFrom) {
          setSmsNotice(`O chip falhou (${body.deviceError || 'sem detalhe'}) e a mensagem saiu ${via}.`);
        } else {
          setSmsNotice(`Mensagem de teste enviada ${via}.`);
        }
      } else if (body.error === 'sms_invalid_recipient_phone') {
        setSmsNotice('Informe um celular brasileiro com DDD.');
      } else if (body.error === 'sms_gateway_not_configured') {
        setSmsNotice('Nenhum canal está pronto. Grave a URL do celular ou ligue a Twilio no servidor.');
      } else if (body.error === 'sms_device_http_401' || body.error === 'sms_device_http_403') {
        setSmsNotice('O celular recusou o usuário ou a senha. Copie os dois em Ajustes, Local Server, grave no painel e teste de novo.');
      } else if (body.error === 'sms_device_timeout' || body.error === 'sms_device_unreachable') {
        setSmsNotice('O celular não respondeu. Confira o cabo, o aplicativo em modo servidor e a URL já gravada.');
      } else {
        setSmsNotice('O teste não foi enviado. Confira o celular e salve a configuração antes de tentar de novo.');
      }
    } catch (e) {
      setSmsNotice(String(e));
    } finally {
      setTestingSms(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Configurações do Sistema</h2>
        <p>Alarme do seu usuário e parâmetros técnicos do sistema, gravados no banco (valem em qualquer navegador e sobrevivem a atualizações).</p>
      </div>
      <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qmant1">
        <span className="maint-tag">qmant1</span>
        <p className="card-title">Identificação para manutenção</p>
        <MaintToggle />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <CoverageLevelCard
        accessToken={accessToken}
        snapshot={coverage}
        onSaved={async (next) => {
          setCoverageView(next);
          const fresh = await reloadCoverage();
          setCoverageView(fresh);
        }}
      />
      <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qintg1">
        <span className="maint-tag">qintg1</span>
        <p className="card-title">Integração SAMU</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          A referência fica no SAMU. Sem resposta, a integração permanece desligada. Sem dados pessoais.
        </p>
        <SamuIntegrationBadge />
      </div>
      <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qsms1">
        <span className="maint-tag">qsms1</span>
        <p className="card-title">Canal de SMS</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          O padrão é o celular com chip Algar Telecom. A Twilio fica como alternativa, só quando você marcar ou quando a URL do celular ainda estiver vazia e ela já estiver ligada no servidor.
        </p>
        {smsStatus && (
          <p className="muted small" style={{ marginTop: 0 }}>
            {smsStatus.deviceReady
              ? 'Chip pronto para envio.'
              : 'Chip ainda sem URL alcançável.'}{' '}
            {smsStatus.twilioReady ? 'Twilio disponível no servidor.' : 'Twilio desligada no servidor.'}{' '}
            {smsStatus.legacyTwilio ? 'Enquanto a URL estiver vazia, os SMS seguem pela Twilio.' : ''}
          </p>
        )}
        <div className="form">
          <label>
            Canal padrão
            <select
              value={settings.smsPrimaryChannel ?? 'device'}
              onChange={(e) => updateField('smsPrimaryChannel', e.target.value === 'twilio' ? 'twilio' : 'device')}
            >
              <option value="device">Chip Algar no celular</option>
              <option value="twilio">Twilio (alternativa)</option>
            </select>
          </label>
          <BoolCheck
            label="Enviar pelo celular com o chip Algar"
            hint="O aparelho precisa ficar ligado, com o aplicativo de SMS em modo servidor, na rede que o sistema alcança."
            checked={settings.smsDeviceEnabled !== false}
            onChange={(on) => updateField('smsDeviceEnabled', on)}
          />
          <label>
            URL do servidor no celular
            <input
              value={settings.smsDeviceBaseUrl ?? ''}
              placeholder="http://192.168.0.50:8080"
              onChange={(e) => updateField('smsDeviceBaseUrl', e.target.value)}
            />
          </label>
          <label>
            Usuário
            <input
              value={settings.smsDeviceUsername ?? ''}
              autoComplete="off"
              onChange={(e) => updateField('smsDeviceUsername', e.target.value)}
            />
          </label>
          <label>
            Senha
            <span className="row" style={{ alignItems: 'stretch' }}>
              <input
                type={showSmsPassword ? 'text' : 'password'}
                value={settings.smsDevicePassword ?? ''}
                autoComplete="off"
                spellCheck={false}
                style={{ flex: '1 1 auto', minWidth: 0 }}
                placeholder={settings.smsDevicePasswordSet ? 'Senha já gravada — preencha só para trocar' : 'Senha do servidor no celular'}
                onChange={(e) => updateField('smsDevicePassword', e.target.value)}
              />
              <button
                className="btn btn-sm btn-ghost"
                type="button"
                style={{ height: 40 }}
                aria-pressed={showSmsPassword}
                onClick={() => setShowSmsPassword((visible) => !visible)}
              >
                {showSmsPassword ? 'Ocultar senha' : 'Exibir senha'}
              </button>
            </span>
            <span className="muted small" style={{ fontWeight: 400 }}>
              {settings.smsDevicePasswordSet
                ? 'Há uma senha gravada no servidor. Depois de salvar, e no Ctrl+F5, o campo volta vazio. Exibir mostra só o que você está digitando agora.'
                : 'Nenhuma senha está gravada. Digite a do aplicativo, use Exibir senha para conferir os caracteres e salve.'}
            </span>
          </label>
          <label>
            Operadora do chip
            <input
              value={settings.smsDeviceCarrier ?? 'Algar Telecom'}
              onChange={(e) => updateField('smsDeviceCarrier', e.target.value)}
            />
          </label>
          <label>
            Número do chip
            <input
              value={settings.smsDeviceSenderPhone ?? ''}
              placeholder="16999999999"
              onChange={(e) => updateField('smsDeviceSenderPhone', e.target.value)}
            />
          </label>
          <label>
            Chip no aparelho
            <select
              value={String(settings.smsDeviceSimNumber ?? 1)}
              onChange={(e) => updateField('smsDeviceSimNumber', Number(e.target.value))}
            >
              <option value="1">SIM 1 (chip principal)</option>
              <option value="2">SIM 2</option>
            </select>
          </label>
          <BoolCheck
            label="Se o celular falhar, enviar pela Twilio"
            hint="Alternativa opcional. Só funciona com a Twilio ligada no servidor. Desmarcada, a falha do chip não troca de canal."
            checked={settings.smsTwilioFallbackEnabled === true}
            onChange={(on) => updateField('smsTwilioFallbackEnabled', on)}
          />
          {smsNotice && (
            <div
              className={smsProbeSteps.some((s) => s.status === 'fail') ? 'alert alert-error' : 'alert'}
              style={{ marginBottom: 12 }}
            >
              <p style={{ margin: 0 }}>{smsNotice}</p>
              {smsProbeSteps.length > 0 ? (
                <ul className="muted small" style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                  {smsProbeSteps.map((step, idx) => (
                    <li key={`${step.id ?? 'step'}-${idx}`} style={{ marginBottom: 4 }}>
                      <strong>{smsProbeStepLabel(step.status)}</strong>
                      {step.id ? ` (${step.id})` : ''}: {step.message || '—'}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
          <div className="row">
            <button className="btn btn-primary" onClick={save} disabled={saving} type="button">
              {saving ? 'Salvando...' : 'Salvar configurações'}
            </button>
            <button className="btn btn-sm btn-ghost" type="button" onClick={() => void probeSms()} disabled={probingSms}>
              {probingSms ? 'Diagnosticando...' : 'Testar conexão com o celular'}
            </button>
          </div>
          <label>
            Celular para o SMS de teste
            <input
              value={testTo}
              placeholder="16999999999"
              onChange={(e) => setTestTo(e.target.value)}
            />
          </label>
          <div>
            <button className="btn btn-sm btn-ghost" type="button" onClick={() => void sendTestSms()} disabled={testingSms || testTo.trim().length < 8}>
              {testingSms ? 'Enviando...' : 'Enviar SMS de teste'}
            </button>
            <p className="muted small">O teste de envio usa a configuração já gravada. Salve antes.</p>
          </div>
        </div>
      </div>
      <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qprio1">
        <span className="maint-tag">qprio1</span>
        <p className="card-title">Prioridade: Alarmes de Eventos ao Vivo</p>
        <div className="stack">
          <BoolCheck
            label="Alarme sonoro de novo evento de pânico ou saúde"
            hint="Preferência local do navegador do operador."
            checked={alarmSettings.soundEnabled}
            onChange={(on) => updateAlarmField('soundEnabled', on)}
          />
          <BoolCheck
            label="Alarme visual forte (faixa de urgência)"
            hint="Preferência local do navegador do operador."
            checked={alarmSettings.visualEnabled}
            onChange={(on) => updateAlarmField('visualEnabled', on)}
          />
          <div className="row">
            <button
              className="btn btn-sm btn-ghost"
              type="button"
              disabled={testingAlarm}
              onClick={async () => {
                setTestingAlarm(true);
                try {
                  await testEmergencyAlarm('PANIC');
                } finally {
                  setTestingAlarm(false);
                }
              }}
            >
              {testingAlarm ? 'Testando...' : 'Testar alarme sonoro'}
            </button>
            <button className="btn btn-sm btn-ghost" type="button" onClick={() => stopEmergencyAlarm()}>
              Parar teste
            </button>
          </div>
        </div>
      </div>

      <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qcada1">
        <span className="maint-tag">qcada1</span>
        <p className="card-title">Opções de Cadastro</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Define se o cadastro público de Usuário pânico ou de Contato entra direto e se os dados vêm do SIGS.
        </p>
        <div className="form">
          <BoolCheck
            label='Autorizar automaticamente cadastros solicitados com perfil = "Usuário pânico"'
            hint="Quando marcado, o cadastro público desse perfil fica ativo na hora. Saúde, pânico e saúde e cuidador continuam na fila de aprovação."
            checked={settings.autoApprovePanicSignup !== false}
            onChange={(on) => updateField('autoApprovePanicSignup', on)}
          />
          <BoolCheck
            label='Autorizar automaticamente cadastros solicitados com perfil = "Contato"'
            hint="Quando marcado, o cadastro público desse perfil fica ativo na hora. Saúde, pânico e saúde e cuidador continuam na fila de aprovação."
            checked={settings.autoApproveContactSignup === true}
            onChange={(on) => updateField('autoApproveContactSignup', on)}
          />
          <BoolCheck
            label="Importar dados cadastrais do sistema SIGS"
            hint="Se ativo, o cadastro e o primeiro acesso preenchem os campos ainda vazios do novo usuário com os dados do paciente SIGS localizado pelo CPF."
            checked={settings.importSigsCadastroEnabled === true}
            onChange={(on) => updateField('importSigsCadastroEnabled', on)}
          />
          <div>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar configurações'}
            </button>
          </div>
        </div>
      </div>

      <div className="card elemento" style={{ maxWidth: 640 }} data-maint-id="qoper1">
        <span className="maint-tag">qoper1</span>
        <p className="card-title">Parâmetros de Operação e Escalonamento</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Agrupa as variáveis técnicas que controlam expiração, senha e janelas de escalonamento dos alertas.
        </p>
        <div className="form">
          <label>
            Dias de expiração do token do dispositivo:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.deviceSigninTokenExpirationDays ?? ''}
              onChange={(e) => updateField('deviceSigninTokenExpirationDays', Number(e.target.value))}
            />
          </label>

          <label>
            Dias de expiração do token de renovação da sessão:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.refreshTokenExpirationDays ?? ''}
              onChange={(e) => updateField('refreshTokenExpirationDays', Number(e.target.value))}
            />
          </label>

          <label>
            Meses para expiração de senha:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.passwordExpirationMonths ?? ''}
              onChange={(e) => updateField('passwordExpirationMonths', Number(e.target.value))}
            />
          </label>

          <label>
            Intervalo mínimo entre titulares na escala do cuidador (minutos):
            <input
              type="number"
              className="input-numeric-5"
              min={0}
              max={180}
              value={settings.caregiverTransitGapMinutes ?? 10}
              onChange={(e) => updateField('caregiverTransitGapMinutes', Number(e.target.value))}
            />
          </label>

          <label>
            Encerramento pela central: minutos sem atividade no evento:
            <input
              type="number"
              className="input-numeric-5"
              min={30}
              max={1440}
              value={settings.operatorCloseInactivityMinutes ?? 120}
              onChange={(e) => updateField('operatorCloseInactivityMinutes', Number(e.target.value))}
            />
          </label>

          <label>
            Áudio do alerta de pânico (segundos):
            <input
              type="number"
              className="input-numeric-5"
              min={5}
              max={180}
              value={settings.panicAudioDurationS ?? 30}
              onChange={(e) => updateField('panicAudioDurationS', Number(e.target.value))}
            />
          </label>

          <label>
            Áudio do alerta de saúde (segundos):
            <input
              type="number"
              className="input-numeric-5"
              min={5}
              max={180}
              value={settings.healthAudioDurationS ?? 45}
              onChange={(e) => updateField('healthAudioDurationS', Number(e.target.value))}
            />
          </label>

          <label>
            Tamanho mínimo da senha:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.passwordMinLength ?? ''}
              onChange={(e) => updateField('passwordMinLength', Number(e.target.value))}
            />
          </label>

          <label>
            Prazo de escalonamento do evento de pânico (segundos):
            <input
              type="number"
              className="input-numeric-7"
              min={10}
              value={settings.panicEscalationSlaSeconds ?? ''}
              onChange={(e) => updateField('panicEscalationSlaSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            Prazo de escalonamento da emergência médica (segundos):
            <input
              type="number"
              className="input-numeric-7"
              min={10}
              value={settings.healthEscalationSlaSeconds ?? ''}
              onChange={(e) => updateField('healthEscalationSlaSeconds', Number(e.target.value))}
            />
          </label>

          <p className="card-title" style={{ marginTop: 16 }}>
            Reenvio de notificação ao contato
          </p>
          <p className="muted small" style={{ marginTop: -8, marginBottom: 8 }}>
            Reenvia a notificação enquanto o evento estiver aberto e o contato não reconhecer.
          </p>

          <BoolCheck
            label="Reenvio de notificação habilitado"
            checked={settings.panicPushReminderEnabled !== false}
            onChange={(on) => updateField('panicPushReminderEnabled', on)}
          />

          <label>
            Intervalo entre reenvios (segundos):
            <input
              type="number"
              className="input-numeric-5"
              min={10}
              value={settings.panicPushReminderIntervalSeconds ?? ''}
              onChange={(e) => updateField('panicPushReminderIntervalSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            Máximo de reenvios por contato:
            <input
              type="number"
              className="input-numeric-5"
              min={1}
              max={20}
              value={settings.panicPushReminderMaxCount ?? ''}
              onChange={(e) => updateField('panicPushReminderMaxCount', Number(e.target.value))}
            />
          </label>

          <div>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar configurações'}
            </button>
          </div>
        </div>
      </div>

      <div className="card elemento" style={{ maxWidth: 640, marginTop: 16 }} data-maint-id="qgps1">
        <span className="maint-tag">qgps1</span>
        <p className="card-title">Rastreio por GPS (estações móveis)</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Parâmetros do rastreador e da camada do mapa (divisão por intervalo e janela recente). O ajuste de rota usa o OSRM.
        </p>
        <div className="form">
          <BoolCheck
            label="Rastreio GPS habilitado"
            checked={settings.gpsTrackingEnabled !== false}
            onChange={(on) => updateField('gpsTrackingEnabled', on)}
          />

          <label>
            Intervalo de envio (segundos):
            <input
              type="number"
              className="input-numeric-5"
              min={10}
              max={300}
              value={settings.gpsSendIntervalSeconds ?? ''}
              onChange={(e) => updateField('gpsSendIntervalSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            Distância mínima entre pontos (metros):
            <input
              type="number"
              className="input-numeric-5"
              min={0}
              max={500}
              value={settings.gpsMinDistanceMeters ?? ''}
              onChange={(e) => updateField('gpsMinDistanceMeters', Number(e.target.value))}
            />
          </label>

          <label>
            Acurácia máxima aceita (metros):
            <input
              type="number"
              className="input-numeric-5"
              min={5}
              max={500}
              value={settings.gpsMaxAccuracyMeters ?? ''}
              onChange={(e) => updateField('gpsMaxAccuracyMeters', Number(e.target.value))}
            />
          </label>

          <label>
            Raio da área da garagem ou base (metros):
            <input
              type="number"
              className="input-numeric-5"
              min={20}
              max={1000}
              value={settings.gpsGeofenceRadiusMeters ?? ''}
              onChange={(e) => updateField('gpsGeofenceRadiusMeters', Number(e.target.value))}
            />
          </label>

          <label>
            Parada mínima para atendimento (segundos):
            <input
              type="number"
              className="input-numeric-5"
              min={30}
              max={3600}
              value={settings.gpsStopMinDurationSeconds ?? ''}
              onChange={(e) => updateField('gpsStopMinDurationSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            Velocidade máxima considerada parado (km/h):
            <input
              type="number"
              className="input-numeric-5"
              min={1}
              max={60}
              value={settings.gpsStopMaxSpeedKmh ?? ''}
              onChange={(e) => updateField('gpsStopMaxSpeedKmh', Number(e.target.value))}
            />
          </label>

          <label>
            Limite da fila sem conexão no aplicativo:
            <input
              type="number"
              className="input-numeric-5"
              min={10}
              max={1000}
              value={settings.gpsOfflineQueueMaxItems ?? ''}
              onChange={(e) => updateField('gpsOfflineQueueMaxItems', Number(e.target.value))}
            />
          </label>

          <BoolCheck
            label="Rastreio em segundo plano"
            checked={settings.gpsBackgroundTrackingEnabled !== false}
            onChange={(on) => updateField('gpsBackgroundTrackingEnabled', on)}
          />

          <BoolCheck
            label="Ajuste de rota do Google — legado"
            hint="Mantenha desmarcado. O ajuste operacional de rota usa o OSRM."
            checked={settings.gpsSnapToRoadsEnabled === true}
            onChange={(on) => updateField('gpsSnapToRoadsEnabled', on)}
          />

          <p className="card-title" style={{ marginTop: 16 }}>
            Camada do mapa (linha do percurso)
          </p>
          <p className="muted small" style={{ marginTop: -8, marginBottom: 8 }}>
            Controla trechos entre missões antigas: intervalo, quantidade de pontos e janela recente.
          </p>

          <label>
            Tempo de intervalo (minutos):
            <input
              type="number"
              className="input-numeric-5"
              min={1}
              max={1440}
              value={settings.mapsTrailGapMinutes ?? ''}
              onChange={(e) => updateField('mapsTrailGapMinutes', Number(e.target.value))}
            />
          </label>

          <label>
            Quantidade de pontos da linha:
            <input
              type="number"
              className="input-numeric-5"
              min={2}
              max={500}
              value={settings.mapsTrailMaxPoints ?? ''}
              onChange={(e) => updateField('mapsTrailMaxPoints', Number(e.target.value))}
            />
          </label>

          <BoolCheck
            label="Limitar a janela recente"
            hint="Quando marcado, só exibe posições dentro dos minutos abaixo."
            checked={settings.mapsTrailLimitRecentWindow !== false}
            onChange={(on) => updateField('mapsTrailLimitRecentWindow', on)}
          />

          {settings.mapsTrailLimitRecentWindow !== false && (
            <label>
              Janela recente (minutos):
              <input
                type="number"
                className="input-numeric-5"
                min={5}
                max={10080}
                value={settings.mapsTrailMaxMinutes ?? ''}
                onChange={(e) => updateField('mapsTrailMaxMinutes', Number(e.target.value))}
              />
            </label>
          )}

          <fieldset className="muted" style={{ border: '1px solid #ddd', padding: '0.75rem', marginTop: '0.5rem' }}>
            <legend>Pontos de interesse no mapa</legend>
            {(
              [
                ['mapsPoiBusiness', 'Comércio'],
                ['mapsPoiGovernment', 'Governo'],
                ['mapsPoiMedical', 'Saúde'],
                ['mapsPoiSchool', 'Escolas'],
                ['mapsPoiPark', 'Parques'],
                ['mapsPoiTransit', 'Trânsito'],
              ] as const
            ).map(([key, label]) => (
              <BoolCheck
                key={key}
                label={label}
                checked={settings[key] !== false}
                onChange={(on) => updateField(key, on)}
              />
            ))}
          </fieldset>

          <div>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar configurações'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
