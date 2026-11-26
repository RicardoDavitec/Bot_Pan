import { useCallback, useEffect, useState } from 'react';
import type { CoverageCapabilitiesResponse } from '../lib/coverage-capabilities';

const FAIL_CLOSED: CoverageCapabilitiesResponse = {
  version: 1,
  level: 4,
  capabilities: {
    panic: true,
    camouflage: true,
    chat: true,
    health: true,
    portal: { minimal: true, activeManagement: true, full: true },
    samu: false,
  },
  warnings: [],
  audio: { panicS: 30, healthS: 45 },
};

export function useCoverageCapabilities(accessToken: string | null | undefined) {
  const [data, setData] = useState<CoverageCapabilitiesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers: HeadersInit = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      const res = await fetch('/api/coverage/capabilities', { credentials: 'include', headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as CoverageCapabilitiesResponse;
      setData(body);
      return body;
    } catch (e) {
      setError(String(e));
      setData(FAIL_CLOSED);
      return FAIL_CLOSED;
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data: data ?? FAIL_CLOSED, loading, error, reload };
}
