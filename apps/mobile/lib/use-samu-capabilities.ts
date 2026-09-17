import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  FAIL_CLOSED_SAMU_CAPABILITIES,
  SAMU_CAPABILITIES_POLL_MS,
  parseSamuCapabilities,
  type SamuCapabilities,
} from '@/lib/samu-capabilities';

/** Poll ≤ 60 s. Sem AsyncStorage sticky. Rede/erro = off. */
export function useSamuCapabilities(): SamuCapabilities {
  const [caps, setCaps] = useState<SamuCapabilities>(FAIL_CLOSED_SAMU_CAPABILITIES);

  const load = useCallback(async () => {
    try {
      const data = await api<unknown>('/integrations/samu/capabilities');
      setCaps(parseSamuCapabilities(data));
    } catch {
      setCaps(FAIL_CLOSED_SAMU_CAPABILITIES);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), SAMU_CAPABILITIES_POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  return caps;
}
