import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { authenticatedAudioSource, panicEvents, type PanicEventReceived, type NotificationStatusItem } from '@/lib/api';
import { deliveryLine } from '@/lib/delivery-status';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function HistoryDetailScreen() {
  const marca = useMarcaManutencao();
  const params = useLocalSearchParams();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const router = useRouter();
  const [event, setEvent] = useState<PanicEventReceived | null>(null);
  const [statusList, setStatusList] = useState<NotificationStatusItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    if (!id) {
      setError('ID do evento não informado.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    Promise.all([panicEvents.get(id), panicEvents.getNotificationStatus(id)])
      .then(([ev, status]) => {
        setEvent(ev);
        setStatusList(status);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Erro ao carregar detalhes.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync().catch(() => {});
      }
    };
  }, [sound]);

  async function handleToggleAudio() {
    if (!event?.audioUrl) return;
    try {
      if (isPlaying && sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
        return;
      }

      setAudioLoading(true);
      if (sound) {
        await sound.unloadAsync().catch(() => {});
      }
      const { sound: createdSound } = await Audio.Sound.createAsync(await authenticatedAudioSource(event.audioUrl));
      setSound(createdSound);
      setIsPlaying(true);
      createdSound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setIsPlaying(false);
          createdSound.unloadAsync().catch(() => {});
          setSound(null);
        }
      });
      await createdSound.playAsync();
    } catch (e) {
      setIsPlaying(false);
      Alert.alert('Erro', e instanceof Error ? e.message : 'Nao foi possivel reproduzir o audio.');
    } finally {
      setAudioLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error || 'Evento não encontrado.'}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const address =
    event.addressStreet || event.addressNeighborhood || event.addressCity
      ? [event.addressStreet, event.addressNeighborhood, event.addressCity].filter(Boolean).join(', ')
      : `${event.latitude.toFixed(5)}, ${event.longitude.toFixed(5)}`;

  const date = new Date(event.capturedAt).toLocaleString('pt-BR');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <Elemento className="elemento elemento-painel" data-maint-id="phisd1">
        <span className="maint-tag" style={marca.estilo}>phisd1</span>
      </Elemento>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmhdc1">
          <span className="maint-tag" style={marca.estilo}>qmhdc1</span>
        </Elemento>
        <Text style={styles.title}>Detalhes do chamado</Text>
        <TouchableOpacity
          style={styles.audioButton}
          onPress={() => router.push({ pathname: '/evento-sala', params: { id: event.id } })}
        >
          <Text style={styles.audioButtonText}>Sala do socorro</Text>
        </TouchableOpacity>
        <Text style={styles.meta}>{date}</Text>
        <Text style={styles.meta}>📍 {address}</Text>
        {event.audioUrl ? (
          <TouchableOpacity
            style={styles.audioButton}
            onPress={handleToggleAudio}
            disabled={audioLoading}
          >
            <Ionicons name="volume-high-outline" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
            <Text style={styles.audioButtonText}>
              {audioLoading ? 'Carregando audio...' : isPlaying ? 'Parar audio' : 'Ouvir gravacao'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmhnt1">
          <span className="maint-tag" style={marca.estilo}>qmhnt1</span>
        </Elemento>
        <Text style={styles.sectionTitle}>Notificações para contatos</Text>
        {statusList.length === 0 ? (
          <Text style={styles.meta}>Nenhum contato cadastrado para este chamado.</Text>
        ) : (
          statusList.map((s) => {
            const read = !!s.readAt;
            return (
              <View key={s.contactId} style={styles.statusCard}>
                <Text style={styles.statusName}>{s.contactName}</Text>
                <Text style={styles.statusLine}>
                  {deliveryLine(s, s.contactName)}
                </Text>
                <Text style={styles.statusLine}>
                  {read
                    ? `Leu o alerta às ${new Date(s.readAt!).toLocaleTimeString('pt-BR')}`
                    : 'Aguardando leitura'}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, padding: spacing.lg },
  error: { ...typography.bodySmall, color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: { ...typography.body, color: colors.link, fontWeight: '600' },
  card: { ...cardStyle, padding: spacing.lg, marginBottom: spacing.lg },
  title: { ...typography.titleSmall, color: colors.text, marginBottom: spacing.xs },
  sectionTitle: { ...typography.section, color: colors.text, marginBottom: spacing.sm },
  meta: { ...typography.bodySmall, color: colors.gray, marginTop: 2 },
  audioButton: {
    marginTop: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioButtonText: { ...typography.button, color: colors.onPrimary },
  statusCard: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusName: { ...typography.body, color: colors.text, marginBottom: 2 },
  statusLine: { ...typography.bodySmall, color: colors.gray },
});

