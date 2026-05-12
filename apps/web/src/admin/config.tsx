import React, { useEffect, useState } from 'react';

type AppSettings = {
  deviceSigninTokenExpirationDays?: number;
  refreshTokenExpirationDays?: number;
  passwordExpirationMonths?: number;
  passwordMinLength?: number;
};

export default function AdminConfig({ accessToken }: { accessToken: string | null }) {
  const [settings, setSettings] = useState<AppSettings>({});
  const [saving, setSaving] = useState(false);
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

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/admin/config', {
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
    <div style={{ padding: 16, fontFamily: 'sans-serif' }}>
      <h2>Configurações do Sistema (Admin)</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
        <label>
          Dias de expiração do token de dispositivo:
          <input
            type="number"
            value={settings.deviceSigninTokenExpirationDays ?? ''}
            onChange={(e) => updateField('deviceSigninTokenExpirationDays', Number(e.target.value))}
          />
        </label>

        <label>
          Dias de expiração do refresh token:
          <input
            type="number"
            value={settings.refreshTokenExpirationDays ?? ''}
            onChange={(e) => updateField('refreshTokenExpirationDays', Number(e.target.value))}
          />
        </label>

        <label>
          Meses para expiração de senha:
          <input
            type="number"
            value={settings.passwordExpirationMonths ?? ''}
            onChange={(e) => updateField('passwordExpirationMonths', Number(e.target.value))}
          />
        </label>

        <label>
          Tamanho mínimo da senha:
          <input
            type="number"
            value={settings.passwordMinLength ?? ''}
            onChange={(e) => updateField('passwordMinLength', Number(e.target.value))}
          />
        </label>

        <div>
          <button onClick={save} disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
