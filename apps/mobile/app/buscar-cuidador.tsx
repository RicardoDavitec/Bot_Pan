import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppTextInput } from '@/components/AppTextInput';
import { caregivers } from '@/lib/api';
import { CAREGIVER_WEEK_DAYS } from '@/lib/caregiver-schedule-display';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type WindowDraft = { key: string; dayOfWeek: number; start: string; end: string };
type Match = {
  caregiverUserId: string;
  caregiverName: string;
  phone: string | null;
  startMinutes: number;
  endMinutes: number;
};

function formatMinutes(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function parseOptionalTime(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
}

export default function BuscarCuidadorScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [titulars, setTitulars] = useState<{ id: string; name: string }[]>([]);
  const [titularId, setTitularId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [windows, setWindows] = useState<WindowDraft[]>([
    { key: '1', dayOfWeek: 1, start: '', end: '' },
  ]);
  const [days, setDays] = useState<{ dayOfWeek: number; matches: Match[] }[]>([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useFocusEffect(
    useCallback(() => {
      caregivers
        .searchContext()
        .then((context) => {
          setTitulars(context.titulars);
          setTitularId(context.titulars[0]?.id);
          setReady(true);
        })
        .catch((err) => {
          Alert.alert('Busca indisponível', err instanceof Error ? err.message : 'Falha ao preparar a busca');
          setReady(true);
        });
    }, []),
  );

  async function search() {
    const parsed = windows.map((window) => {
      const startMinutes = parseOptionalTime(window.start);
      const endMinutes = parseOptionalTime(window.end);
      return { dayOfWeek: window.dayOfWeek, startMinutes, endMinutes, start: window.start, end: window.end };
    });
    if (parsed.some((window) => (window.start.trim() === '') !== (window.end.trim() === ''))) {
      Alert.alert('Horário', 'Preencha início e fim, ou deixe os dois em branco para qualquer horário do dia.');
      return;
    }
    if (parsed.some((window) => window.start.trim() && (window.startMinutes == null || window.endMinutes == null))) {
      Alert.alert('Horário', 'Use o formato HH:MM.');
      return;
    }
    setLoading(true);
    try {
      const result = await caregivers.searchAvailable({
        name: name.trim() || undefined,
        titularUserId: titularId,
        windows: parsed.map((window) => ({
          dayOfWeek: window.dayOfWeek,
          startMinutes: window.startMinutes,
          endMinutes: window.endMinutes,
        })),
      });
      setTitularId(result.titular.id);
      setDays(result.days);
    } catch (err) {
      Alert.alert('Busca', err instanceof Error ? err.message : 'Falha na busca');
    } finally {
      setLoading(false);
    }
  }

  async function insert(match: Match, dayOfWeek: number) {
    try {
      await caregivers.createHire({
        caregiverUserId: match.caregiverUserId,
        titularUserId: titularId,
        dayOfWeek,
        startMinutes: match.startMinutes,
        endMinutes: match.endMinutes,
      });
      Alert.alert(
        'Pedido enviado',
        'O horário só passa a valer depois do aceite digital do cuidador. O contrato presencial fica fora do aplicativo.',
      );
    } catch (err) {
      Alert.alert('Inserir', err instanceof Error ? err.message : 'Falha ao pedir o horário');
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pbusm1">
        <span className="maint-tag" style={marca.estilo}>pbusm1</span>
      </Elemento>
      {!ready ? <ActivityIndicator color={colors.primary} /> : null}
      {titulars.length > 1 ? (
        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmbu1">
            <span className="maint-tag" style={marca.estilo}>qmbu1</span>
          </Elemento>
          <Text style={styles.label}>Titular</Text>
          <View style={styles.chipRow}>
            {titulars.map((titular) => (
              <TouchableOpacity
                key={titular.id}
                style={[styles.chip, titularId === titular.id && styles.chipOn]}
                onPress={() => setTitularId(titular.id)}
              >
                <Text style={[styles.chipText, titularId === titular.id && styles.chipTextOn]}>{titular.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      <Text style={styles.label}>Nome do cuidador (opcional)</Text>
      <AppTextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nome" />

      {windows.map((window, index) => (
        <View key={window.key} style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmbu2">
            <span className="maint-tag" style={marca.estilo}>qmbu2</span>
          </Elemento>
          <Text style={styles.label}>Dia {index + 1}</Text>
          <View style={styles.chipRow}>
            {CAREGIVER_WEEK_DAYS.map((day) => (
              <TouchableOpacity
                key={day.value}
                style={[styles.chip, window.dayOfWeek === day.value && styles.chipOn]}
                onPress={() =>
                  setWindows((current) =>
                    current.map((item) => (item.key === window.key ? { ...item, dayOfWeek: day.value } : item)),
                  )
                }
              >
                <Text style={[styles.chipText, window.dayOfWeek === day.value && styles.chipTextOn]}>
                  {day.label.slice(0, 3)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.timeRow}>
            <AppTextInput
              style={styles.input}
              value={window.start}
              onChangeText={(start) =>
                setWindows((current) => current.map((item) => (item.key === window.key ? { ...item, start } : item)))
              }
              placeholder="Início (opcional)"
            />
            <AppTextInput
              style={styles.input}
              value={window.end}
              onChangeText={(end) =>
                setWindows((current) => current.map((item) => (item.key === window.key ? { ...item, end } : item)))
              }
              placeholder="Fim (opcional)"
            />
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={styles.secondary}
        onPress={() =>
          setWindows((current) => [...current, { key: `${Date.now()}`, dayOfWeek: 1, start: '', end: '' }])
        }
      >
        <Text style={styles.secondaryText}>Adicionar dia</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.primary} onPress={() => void search()} disabled={loading}>
        <Text style={styles.primaryText}>{loading ? 'Procurando...' : 'Procurar'}</Text>
      </TouchableOpacity>

      {days.map((day) => {
        const label = CAREGIVER_WEEK_DAYS.find((item) => item.value === day.dayOfWeek)?.label ?? `Dia ${day.dayOfWeek}`;
        return (
          <View key={`${day.dayOfWeek}-${label}`} style={styles.card}>
            <Text style={styles.dayTitle}>{label}</Text>
            {day.matches.length === 0 ? (
              <Text style={styles.muted}>Nenhum cuidador livre neste dia.</Text>
            ) : (
              day.matches.map((match) => (
                <View key={`${match.slotId}-${match.startMinutes}`} style={styles.match}>
                  <Text style={styles.matchName}>{match.caregiverName}</Text>
                  <Text style={styles.muted}>
                    {formatMinutes(match.startMinutes)} – {formatMinutes(match.endMinutes)}
                  </Text>
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.action}
                      onPress={() =>
                        router.push({
                          pathname: '/cuidador-chat',
                          params: {
                            caregiverUserId: match.caregiverUserId,
                            titularUserId: titularId ?? '',
                            name: match.caregiverName,
                          },
                        })
                      }
                    >
                      <Text style={styles.actionText}>CHAT</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.action}
                      onPress={() => {
                        if (!match.phone) {
                          Alert.alert('Telefone', 'Este cuidador não tem telefone cadastrado.');
                          return;
                        }
                        void Linking.openURL(`tel:${match.phone.replace(/\D/g, '')}`);
                      }}
                    >
                      <Text style={styles.actionText}>Ligar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.action} onPress={() => void insert(match, day.dayOfWeek)}>
                      <Text style={styles.actionText}>Inserir</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  card: { ...cardStyle, gap: spacing.sm },
  label: { ...typography.bodySmall, color: colors.text, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.text,
    flex: 1,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.text },
  chipTextOn: { color: colors.onPrimary },
  timeRow: { flexDirection: 'row', gap: spacing.sm },
  primary: { backgroundColor: colors.primary, borderRadius: radius.sm, padding: spacing.sm, alignItems: 'center' },
  primaryText: { ...typography.button, color: colors.onPrimary },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: radius.sm, padding: spacing.sm, alignItems: 'center' },
  secondaryText: { ...typography.bodySmall, color: colors.primary, fontWeight: '700' },
  dayTitle: { ...typography.body, fontWeight: '700', color: colors.primary },
  muted: { ...typography.bodySmall, color: colors.gray },
  match: { gap: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  matchName: { ...typography.body, fontWeight: '700', color: colors.text },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { borderWidth: 1, borderColor: colors.primary, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  actionText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
});
