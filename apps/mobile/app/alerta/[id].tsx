import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

/** Rota do App Link https://panico.franca.sp.gov.br/alerta/<id>. O modal abre no layout raiz. */
export default function AlertaLinkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const eventId = Array.isArray(id) ? id[0] : id;

  useEffect(() => {
    if (!eventId) return;
    router.replace(`/(tabs)/received/${eventId}`);
  }, [eventId, router]);

  return null;
}
