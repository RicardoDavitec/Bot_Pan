import React, { useEffect, useState, type ReactNode } from 'react';
import { stopEmergencyAlarm, testEmergencyAlarm } from './emergency-alarm';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from './local-settings';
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
  }, [accessToken]);

  function updateField<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  function updateAlarmField<K extends keyof AlarmLocalSettings>(key: K, value: AlarmLocalSettings[K]) {
    setAlarmSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveAlarmLocalSettings(next);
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
        <p>Configurações locais prioritárias de alarme e parâmetros técnicos do sistema.</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card" style={{ maxWidth: 640, marginBottom: 16 }}>
        <p className="card-title">Integração SAMU</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Fonte da verdade no SAMU. Sem resposta = off (fail-closed). Sem PII.
        </p>
        <SamuIntegrationBadge />
      </div>
      <div className="card" style={{ maxWidth: 640, marginBottom: 16 }}>
        <p className="card-title">Prioridade: Alarmes de Eventos ao Vivo</p>
        <div className="stack">
          <BoolCheck
            label="Alarme sonoro de novo evento de panico/saude"
            hint="Preferencia local do navegador do operador."
            checked={alarmSettings.soundEnabled}
            onChange={(on) => updateAlarmField('soundEnabled', on)}
          />
          <BoolCheck
            label="Alarme visual forte (banner de urgencia)"
            hint="Preferencia local do navegador do operador."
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

      <div className="card" style={{ maxWidth: 640 }}>
        <p className="card-title">Parametros de Operacao e Escalonamento</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Agrupa as variaveis tecnicas que controlam expiracao, senha e janelas de escalonamento dos alertas.
        </p>
        <div className="form">
          <label>
            Dias de expiracao do token de dispositivo:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.deviceSigninTokenExpirationDays ?? ''}
              onChange={(e) => updateField('deviceSigninTokenExpirationDays', Number(e.target.value))}
            />
          </label>

          <label>
            Dias de expiracao do refresh token:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.refreshTokenExpirationDays ?? ''}
              onChange={(e) => updateField('refreshTokenExpirationDays', Number(e.target.value))}
            />
          </label>

          <label>
            Meses para expiracao de senha:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.passwordExpirationMonths ?? ''}
              onChange={(e) => updateField('passwordExpirationMonths', Number(e.target.value))}
            />
          </label>

          <label>
            Intervalo minimo entre titulares na escala do cuidador (minutos):
            <input
              type="number"
              className="input-numeric-5"
              min={0}
              max={180}
              value={settings.caregiverTransitGapMinutes ?? 10}
              onChange={(e) => updateField('caregiverTransitGapMinutes', Number(e.target.value))}
            />
          </label>

          <BoolCheck
            label="Importar dados cadastrais do sistema SIGS"
            hint="Se ativo, o SignUP e o primeiro SignIN preenchem o cadastro do novo usuário com os dados do paciente SIGS localizado pelo CPF."
            checked={settings.importSigsCadastroEnabled === true}
            onChange={(on) => updateField('importSigsCadastroEnabled', on)}
          />

          <label>
            Tamanho minimo da senha:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.passwordMinLength ?? ''}
              onChange={(e) => updateField('passwordMinLength', Number(e.target.value))}
            />
          </label>

          <label>
            SLA de escalonamento do evento de panico (segundos):
            <input
              type="number"
              className="input-numeric-7"
              min={10}
              value={settings.panicEscalationSlaSeconds ?? ''}
              onChange={(e) => updateField('panicEscalationSlaSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            SLA de escalonamento da emergencia medica (segundos):
            <input
              type="number"
              className="input-numeric-7"
              min={10}
              value={settings.healthEscalationSlaSeconds ?? ''}
              onChange={(e) => updateField('healthEscalationSlaSeconds', Number(e.target.value))}
            />
          </label>

          <p className="card-title" style={{ marginTop: 16 }}>
            Reenvio push ao contato (Plano H)
          </p>
          <p className="muted small" style={{ marginTop: -8, marginBottom: 8 }}>
            Reenvia push hibrido enquanto o evento estiver OPEN e o contato nao reconhecer.
          </p>

          <BoolCheck
            label="Reenvio push habilitado"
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
            Maximo de reenvios por contato:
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
              {saving ? 'Salvando...' : 'Salvar configuracoes'}
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640, marginTop: 16 }}>
        <p className="card-title">Rastreio por GPS (estacoes moveis)</p>
        <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
          Parametros do rastreador e overlay do mapa (split por gap / janela recente). Snap operacional = OSRM.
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
            Distancia minima entre pontos (metros):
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
            Acuracia maxima aceita (metros):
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
            Raio geocerca garagem/base (metros):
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
            Parada minima para atendimento (segundos):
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
            Velocidade maxima considerada parado (km/h):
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
            Limite fila offline no APK:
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
            label="Rastreio em segundo plano (FGS)"
            checked={settings.gpsBackgroundTrackingEnabled !== false}
            onChange={(on) => updateField('gpsBackgroundTrackingEnabled', on)}
          />

          <BoolCheck
            label="Snap to Roads (Google) — legado"
            hint="Mantenha desmarcado. Snap operacional = OSRM (SNAP_BACKEND)."
            checked={settings.gpsSnapToRoadsEnabled === true}
            onChange={(on) => updateField('gpsSnapToRoadsEnabled', on)}
          />

          <p className="card-title" style={{ marginTop: 16 }}>
            Overlay do mapa (polyline)
          </p>
          <p className="muted small" style={{ marginTop: -8, marginBottom: 8 }}>
            Controla cordas entre missoes antigas: gap, quantidade de pontos e janela recente.
          </p>

          <label>
            Tempo de gap (minutos):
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
            Quantidade de pontos do polyline:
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
            hint="Quando marcado, so exibe posicoes dentro dos minutos abaixo."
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
            <legend>POI no mapa (Maps JS — sem Places API)</legend>
            {(
              [
                ['mapsPoiBusiness', 'Comercio'],
                ['mapsPoiGovernment', 'Governo'],
                ['mapsPoiMedical', 'Saude'],
                ['mapsPoiSchool', 'Escolas'],
                ['mapsPoiPark', 'Parques'],
                ['mapsPoiTransit', 'Transito'],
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
              {saving ? 'Salvando...' : 'Salvar configuracoes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
