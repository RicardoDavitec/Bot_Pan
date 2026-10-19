import React, { useEffect, useState, type ReactNode } from 'react';
import { stopEmergencyAlarm, testEmergencyAlarm } from './emergency-alarm';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from './local-settings';

type PanelPreference = { alarmSoundEnabled: boolean; alarmVisualEnabled: boolean };
import { SamuIntegrationBadge } from '../components/admin/samu-integration-badge';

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
};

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

  useEffect(() => {
    const headers: HeadersInit = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    fetch('/api/admin/config', { credentials: 'include', headers })
      .then((r) => r.json())
      .then(setSettings)
      .catch((e) => setError(String(e)));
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
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify(settings),
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const body = await res.json();
      setSettings(body);
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Configurações do Sistema</h2>
        <p>Alarme do seu usuário e parâmetros técnicos do sistema, gravados no banco (valem em qualquer navegador e sobrevivem a atualizações).</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card" style={{ maxWidth: 640, marginBottom: 16 }}>
        <p className="card-title">Integração SAMU</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          A referência fica no SAMU. Sem resposta, a integração permanece desligada. Sem dados pessoais.
        </p>
        <SamuIntegrationBadge />
      </div>
      <div className="card" style={{ maxWidth: 640, marginBottom: 16 }}>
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

      <div className="card" style={{ maxWidth: 640, marginBottom: 16 }}>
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

      <div className="card" style={{ maxWidth: 640 }}>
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

      <div className="card" style={{ maxWidth: 640, marginTop: 16 }}>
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
