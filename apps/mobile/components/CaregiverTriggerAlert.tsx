import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { sendPanicEvent, type CaregiverHealthUser } from '@/lib/api';
import { requestLocationPermission } from '@/lib/permissions';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';

type Kind = 'HEALTH' | 'PANIC';

function allowedKinds(service: string | undefined): Kind[] {
  if (service === 'BOTH') return ['HEALTH', 'PANIC'];
  if (service === 'PANIC') return ['PANIC'];
  return ['HEALTH'];
}

/**
 * S4.P6 (SUG-018, decisao PO 15/10/2026): cuidador aciona SAUDE ou PANICO em nome do titular
 * vinculado. O alerta e do titular (contatos e central recebem como alerta dele).
 */
export function CaregiverTriggerAlert({ titular }: { titular: CaregiverHealthUser }) {
  const [sending, setSending] = useState<Kind | null>(null);
  const [result, setResult] = useState('');

  async function trigger(kind: Kind) {
    setSending(kind);
    setResult('');
    try {
      const granted = await requestLocationPermission();
      if (!granted) {
        setResult('Sem permissão de localização. Em emergência, ligue 192 (SAMU) ou 190 (Polícia).');
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const event = await sendPanicEvent({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracyM: location.coords.accuracy ?? 0,
        capturedAt: new Date().toISOString(),
        eventType: kind,
        onBehalfOfUserId: titular.id,
      });
      const code = (event as { publicCode?: string | null }).publicCode;
      setResult(`Alerta enviado em nome de ${titular.name}${code ? ` · código ${code}` : ''}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setResult(`${msg} Em emergência, ligue 192 (SAMU) ou 190 (Polícia).`);
    } finally {
      setSending(null);
    }
  }

  function confirm(kind: Kind) {
    const label = kind === 'HEALTH' ? 'socorro de saúde' : 'pânico';
    Alert.alert(
      'Acionar alerta',
      `Enviar alerta de ${label} em nome de ${titular.name}? Os contatos e a central serão avisados.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Enviar alerta', style: 'destructive', onPress: () => void trigger(kind) },
      ],
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Acionar alerta por {titular.name}</Text>
      <View style={styles.row}>
        {allowedKinds(titular.service).map((kind) => (
          <TouchableOpacity
            key={kind}
            style={[styles.button, kind === 'PANIC' ? styles.panic : styles.health]}
            onPress={() => confirm(kind)}
            disabled={sending !== null}
          >
            {sending === kind ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{kind === 'HEALTH' ? 'Socorro de saúde' : 'Pânico'}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
      {result ? <Text style={styles.result}>{result}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.sm },
  title: { ...typography.body, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', gap: spacing.sm },
  button: { flex: 1, paddingVertical: spacing.md, borderRadius: 10, alignItems: 'center' },
  health: { backgroundColor: colors.primary },
  panic: { backgroundColor: '#C62828' },
  buttonText: { ...typography.body, color: '#fff', fontWeight: '700' },
  result: { ...typography.bodySmall, color: colors.text },
});
