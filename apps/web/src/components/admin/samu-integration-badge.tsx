import { useEffect, useState } from 'react';

type HealthPayload = {
  samuIntegration?: 'on' | 'off';
};

const POLL_MS = 60_000;

/** I2.P1 — badge SAMU: off|on sem PII. Poll ≤ 60 s (mesmo teto do cache servidor). */
export function SamuIntegrationBadge() {
  const [status, setStatus] = useState<'on' | 'off'>('off');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch('/api/health', { credentials: 'include' });
        if (!res.ok) {
          if (!cancelled) setStatus('off');
          return;
        }
        const body = (await res.json()) as HealthPayload;
        if (!cancelled) setStatus(body.samuIntegration === 'on' ? 'on' : 'off');
      } catch {
        if (!cancelled) setStatus('off');
      }
    };

    void load();
    const id = window.setInterval(() => void load(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <span
      className={`badge elemento ${status === 'on' ? 'badge-active' : 'badge-pending'}`}
      data-maint-id="cemba1"
      title="Integração Botão do Pânico – SAMU (fail-closed)"
    >
      <span className="maint-tag">cemba1</span>
      SAMU: {status}
    </span>
  );
}
