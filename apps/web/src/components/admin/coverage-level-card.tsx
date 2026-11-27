import { useEffect, useState } from 'react';
import {
  COVERAGE_LEVEL_OPTIONS,
  COVERAGE_N1_CONFIRM_PROMPT,
  COVERAGE_N1_WARNING,
  type CoverageCapabilitiesResponse,
  type CoverageLevel,
} from '../../lib/coverage-capabilities';

type Props = {
  accessToken: string | null;
  snapshot: CoverageCapabilitiesResponse;
  onSaved: (next: CoverageCapabilitiesResponse) => void | Promise<void>;
};

export function CoverageLevelCard({ accessToken, snapshot, onSaved }: Props) {
  const [level, setLevel] = useState<CoverageLevel>(snapshot.level);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLevel(snapshot.level);
  }, [snapshot.level]);

  async function save() {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (level === 1) {
        const ok = window.confirm(`${COVERAGE_N1_WARNING}\n\n${COVERAGE_N1_CONFIRM_PROMPT}`);
        if (!ok) {
          setSaving(false);
          return;
        }
      }
      const res = await fetch('/api/coverage/level', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          level,
          acknowledgeN1Risk: level === 1 ? true : undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as CoverageCapabilitiesResponse & {
        message?: string | string[];
        code?: string;
        changed?: boolean;
      };
      if (!res.ok) {
        const msg = Array.isArray(body.message) ? body.message.join('; ') : body.message;
        throw new Error(msg || `Status ${res.status}`);
      }
      await onSaved(body);
      setLevel(body.level);
      setNotice(
        body.changed === false
          ? 'Nível já estava selecionado.'
          : `Nível atualizado para ${COVERAGE_LEVEL_OPTIONS.find((o) => o.level === body.level)?.label ?? body.level}.`,
      );
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card elemento" style={{ maxWidth: 640, marginBottom: 16 }} data-maint-id="qcobr1">
      <span className="maint-tag">qcobr1</span>
      <p className="card-title">Nível de abrangência</p>
      <p className="muted small" style={{ marginTop: -8, marginBottom: 12 }}>
        Define o teto da instalação (matriz de capabilities). Somente administrador master. Não exige
        republicar o APK.
      </p>
      {error ? <div className="alert alert-error">{error}</div> : null}
      {notice ? <div className="alert alert-success">{notice}</div> : null}
      {snapshot.warnings?.length ? (
        <div className="alert alert-warning" style={{ marginBottom: 12 }}>
          {snapshot.warnings.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
      ) : null}
      <div className="form">
        <label>
          Nível atual (gravado: N{snapshot.level})
          <select
            value={level}
            onChange={(e) => setLevel(Number(e.target.value) as CoverageLevel)}
          >
            {COVERAGE_LEVEL_OPTIONS.map((opt) => (
              <option key={opt.level} value={opt.level}>
                N{opt.level} — {opt.label}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small">
          {COVERAGE_LEVEL_OPTIONS.find((o) => o.level === level)?.summary}
        </p>
        <p className="muted small">
          Capabilities: chat {snapshot.capabilities.chat ? 'sim' : 'não'} · saúde{' '}
          {snapshot.capabilities.health ? 'sim' : 'não'} · SAMU{' '}
          {snapshot.capabilities.samu ? 'sim' : 'não'} · portal completo{' '}
          {snapshot.capabilities.portal.full ? 'sim' : 'não'}
        </p>
        <div className="row">
          <button type="button" className="btn btn-primary" disabled={saving} onClick={() => void save()}>
            {saving ? 'Salvando...' : 'Salvar configurações'}
          </button>
        </div>
      </div>
    </div>
  );
}
