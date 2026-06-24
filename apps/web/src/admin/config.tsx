import React, { useEffect, useState } from 'react';
import { stopEmergencyAlarm, testEmergencyAlarm } from './emergency-alarm';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from './local-settings';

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
};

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
        <p className="card-title">Prioridade: Alarmes de Eventos ao Vivo</p>
        <div className="stack">
          <label>
            <span>Alarme sonoro de novo evento de pânico/saúde</span>
            <div className="row">
              <button
                className={`btn btn-sm ${alarmSettings.soundEnabled ? 'btn-primary' : 'btn-ghost'}`}
                type="button"
                onClick={() => updateAlarmField('soundEnabled', !alarmSettings.soundEnabled)}
              >
                {alarmSettings.soundEnabled ? '🔊 Ligado' : '🔇 Desligado'}
              </button>
            </div>
          </label>

          <label>
            <span>Alarme visual forte (banner de urgência)</span>
            <div className="row">
              <button
                className={`btn btn-sm ${alarmSettings.visualEnabled ? 'btn-danger' : 'btn-ghost'}`}
                type="button"
                onClick={() => updateAlarmField('visualEnabled', !alarmSettings.visualEnabled)}
              >
                {alarmSettings.visualEnabled ? '🚨 Ligado' : '🚫 Desligado'}
              </button>
            </div>
          </label>
          <p className="muted small">
            Essas preferências são locais do navegador do operador e têm prioridade no painel de Eventos ao Vivo.
          </p>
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
            <button
              className="btn btn-sm btn-ghost"
              type="button"
              onClick={() => stopEmergencyAlarm()}
            >
              Parar teste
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
            Dias de expiração do token de dispositivo:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.deviceSigninTokenExpirationDays ?? ''}
              onChange={(e) => updateField('deviceSigninTokenExpirationDays', Number(e.target.value))}
            />
          </label>

          <label>
            Dias de expiração do refresh token:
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
            Tamanho mínimo da senha:
            <input
              type="number"
              className="input-numeric-7"
              value={settings.passwordMinLength ?? ''}
              onChange={(e) => updateField('passwordMinLength', Number(e.target.value))}
            />
          </label>

          <label>
            SLA de escalonamento do evento de pânico (segundos):
            <input
              type="number"
              className="input-numeric-7"
              min={10}
              value={settings.panicEscalationSlaSeconds ?? ''}
              onChange={(e) => updateField('panicEscalationSlaSeconds', Number(e.target.value))}
            />
          </label>

          <label>
            SLA de escalonamento da emergência médica (segundos):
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
            Reenvia push hibrido enquanto o evento estiver OPEN e o contato nao reconhecer. Valores aplicam no proximo ciclo do worker (segundos), sem restart.
          </p>

          <label>
            Reenvio push habilitado:
            <div className="row">
              <button
                className={`btn btn-sm ${settings.panicPushReminderEnabled !== false ? 'btn-primary' : 'btn-ghost'}`}
                type="button"
                onClick={() => updateField('panicPushReminderEnabled', true)}
              >
                Ligado
              </button>
              <button
                className={`btn btn-sm ${settings.panicPushReminderEnabled === false ? 'btn-danger' : 'btn-ghost'}`}
                type="button"
                onClick={() => updateField('panicPushReminderEnabled', false)}
              >
                Desligado
              </button>
            </div>
          </label>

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
              {saving ? 'Salvando...' : '💾 Salvar configurações'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
