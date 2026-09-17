import { useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context';
import {
  FAIL_CLOSED_SAMU_CAPABILITIES,
  SAMU_CAPABILITIES_POLL_MS,
  parseSamuCapabilities,
  type SamuCapabilities,
} from '../lib/samu-capabilities';

/** Poll ≤ 60 s. Erro/timeout = off. Sem cache sticky. */
export function useSamuCapabilities(): SamuCapabilities {
  const { apiClient, accessToken } = useAuth();
  const [caps, setCaps] = useState<SamuCapabilities>(FAIL_CLOSED_SAMU_CAPABILITIES);

  useEffect(() => {
    if (!accessToken) {
      setCaps(FAIL_CLOSED_SAMU_CAPABILITIES);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const data = await apiClient.request<unknown>('/integrations/samu/capabilities');
        if (!cancelled) setCaps(parseSamuCapabilities(data));
      } catch {
        if (!cancelled) setCaps(FAIL_CLOSED_SAMU_CAPABILITIES);
      }
    };

    void load();
    const id = window.setInterval(() => void load(), SAMU_CAPABILITIES_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [accessToken, apiClient]);

  return caps;
}
