import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Linking, TouchableOpacity, Alert, Image, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { authenticatedAudioSource, panicEvents, type CoContact, type PanicEventReceived } from '@/lib/api';
import {
  formatReceivedEventStatus,
  formatCamouflageBadge,
  formatReceivedAlertTitle,
  formatReceivedEventType,
  receivedStatusColor,
} from '@/lib/received-alert';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function ReceivedDetailScreen() {
  const marca = useMarcaManutencao();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const normalizedId = Array.isArray(id) ? id[0] : id;
  const [event, setEvent] = useState<PanicEventReceived | null>(null);
  const [coContacts, setCoContacts] = useState<CoContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [readError, setReadError] = useState('');
  const [answering, setAnswering] = useState(false);
  const [myAnswer, setMyAnswer] = useState<'ACKNOWLEDGED' | 'REJECTED' | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  async function loadReceivedEvent(eventId: string) {
    try {
      return await panicEvents.getReceived(eventId);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const missingRoute = /Cannot\s+GET\s+\/panic-events\/received\//i.test(message);
      if (!missingRoute) {
        throw err;
      }
      // Compatibilidade com backend antigo: sem rota /received/:id.
      const received = await panicEvents.received();
      const found = received.find((item) => item.id === eventId);
      if (!found) {
        throw err;
      }
      return found;
    }
  }

  // S2.P1 (SUG-025): abrir a tela so registra a visualizacao; reconhecer e uma declaracao explicita.
  async function answerAlert(eventId: string, answer: 'ACKNOWLEDGED' | 'REJECTED') {
    setAnswering(true);
    try {
      await panicEvents.acknowledgeAlert(eventId, answer);
      setReadError('');
      setMyAnswer(answer);
      const refreshed = await loadReceivedEvent(eventId).catch(() => null);
      if (refreshed) setEvent(refreshed);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setReadError(message || 'Falha ao enviar sua resposta.');
    } finally {
      setAnswering(false);
    }
  }

  useEffect(() => {
    if (!normalizedId) {
      setLoading(false);
      setError('ID do evento não informado.');
      return;
    }
    Promise.all([
      loadReceivedEvent(normalizedId),
      panicEvents.getReceivedCoContacts(normalizedId).catch(() => [] as CoContact[]),
    ])
      .then(([loadedEvent, peers]) => {
        setEvent(loadedEvent);
        setCoContacts(peers);
        void panicEvents.markRead(normalizedId).catch(() => undefined);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [normalizedId]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, []);

  async function handleToggleAudio() {
    if (!event?.audioUrl) return;
    try {
      if (isPlaying && soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
        setIsPlaying(false);
        return;
      }
      setAudioLoading(true);
      if (soundRef.current) {
        await soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
      const { sound } = await Audio.Sound.createAsync(await authenticatedAudioSource(event.audioUrl));
      soundRef.current = sound;
      setIsPlaying(true);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setIsPlaying(false);
          sound.unloadAsync().catch(() => {});
          soundRef.current = null;
        }
      });
      await sound.playAsync();
    } catch (e) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Não foi possível reproduzir o áudio.');
      setIsPlaying(false);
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
        {typeof normalizedId === 'string' && (
          <TouchableOpacity
            style={{ marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: colors.primary, borderRadius: radius.md }}
            onPress={() => {
              setError('');
              setReadError('');
              setLoading(true);
              loadReceivedEvent(normalizedId)
                .then((loadedEvent) => {
                  setEvent(loadedEvent);
                })
                .catch((e) => setError(e.message))
                .finally(() => setLoading(false));
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Tentar novamente</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const lat = Number(event.latitude);
  const lng = Number(event.longitude);
  const hasValidCoords = isFinite(lat) && isFinite(lng) && (lat !== 0 || lng !== 0);
  const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  // Imagem estática OpenStreetMap — sem necessidade de API key
  const mapThumbUrl = hasValidCoords
    ? `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=16&size=600x300&markers=${lat},${lng},red-pushpin`
    : null;

  const eventTypeInfo = formatReceivedEventType(event.eventType);
  const status = formatReceivedEventStatus(event.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Elemento className="elemento elemento-painel" data-maint-id="precd1">
        <span className="maint-tag" style={marca.estilo}>precd1</span>
      </Elemento>
      {mapThumbUrl ? (
        <TouchableOpacity onPress={() => Linking.openURL(mapUrl)} activeOpacity={0.85} style={styles.mapWrap}>
          <Image source={{ uri: mapThumbUrl }} style={styles.mapImage} resizeMode="cover" />
          <View style={styles.mapOverlay}>
            <Ionicons name="map-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.mapOverlayText}>Toque para abrir no Google Maps</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <View style={[styles.mapWrap, styles.mapPlaceholder]}>
          <Ionicons name="location-outline" size={40} color={colors.gray} />
          <Text style={styles.mapPlaceholderText}>Localização indisponível</Text>
        </View>
      )}

      <View style={styles.info}>
        <TouchableOpacity
          style={styles.backToAlertsButton}
          onPress={() => router.push({ pathname: '/evento-sala', params: { id: event.id } })}
        >
          <Ionicons name="chatbubbles-outline" size={16} color={colors.link} style={{ marginRight: 6 }} />
          <Text style={styles.backToAlertsText}>Sala do socorro</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backToAlertsButton} onPress={() => router.replace('/(tabs)/received')}>
          <Ionicons name="arrow-back" size={16} color={colors.link} style={{ marginRight: 6 }} />
          <Text style={styles.backToAlertsText}>Voltar para Alertas</Text>
        </TouchableOpacity>
        <View style={[styles.typeHeader, { backgroundColor: `${eventTypeInfo.color}14` }]}>
          <Ionicons name={eventTypeInfo.icon} size={28} color={eventTypeInfo.color} />
          <View style={styles.typeHeaderText}>
            <Text style={[styles.typeLabel, { color: eventTypeInfo.color }]}>{eventTypeInfo.label}</Text>
            <Text style={styles.title}>{formatReceivedAlertTitle(event)}</Text>
          </View>
        </View>
        {formatCamouflageBadge(event.triggerMode) ? (
          <Text style={styles.camouflageNote}>
            {formatCamouflageBadge(event.triggerMode)}. O pedido de socorro é real; a tela do titular
            está disfarçada.
          </Text>
        ) : null}
        <Text style={styles.detail}>{new Date(event.capturedAt).toLocaleString('pt-BR')}</Text>
        {(event.addressStreet || event.addressNeighborhood || event.addressCity) ? (
          <Text style={styles.address}>
            📍 {[event.addressStreet, event.addressNeighborhood, event.addressCity, event.addressState].filter(Boolean).join(', ')}
          </Text>
        ) : null}
        {(() => {
          return (
            <View style={[styles.badgeWrap, { backgroundColor: `${receivedStatusColor(status.tone)}1F` }]}>
              <Text style={[styles.badgeText, { color: receivedStatusColor(status.tone) }]}>
                {status.label}
              </Text>
            </View>
          );
        })()}
        {readError ? <Text style={styles.readError}>Falha ao enviar resposta: {readError}</Text> : null}
        {myAnswer === 'ACKNOWLEDGED' ? (
          <Text style={styles.answerNote}>Voce avisou que esta indo ajudar.</Text>
        ) : myAnswer === 'REJECTED' ? (
          <Text style={styles.answerNote}>Voce avisou que nao pode atender. A central foi acionada.</Text>
        ) : event.status === 'OPEN' || event.status === 'ACKNOWLEDGED' ? (
          <>
            <TouchableOpacity
              style={[styles.readButton, answering && { opacity: 0.6 }]}
              disabled={answering}
              onPress={() => answerAlert(normalizedId!, 'ACKNOWLEDGED')}
            >
              <Text style={styles.readButtonText}>Estou indo ajudar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.rejectButton, answering && { opacity: 0.6 }]}
              disabled={answering}
              onPress={() => answerAlert(normalizedId!, 'REJECTED')}
            >
              <Text style={styles.rejectButtonText}>Nao posso atender agora</Text>
            </TouchableOpacity>
          </>
        ) : null}
        {hasValidCoords && (
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => Linking.openURL(mapUrl)}
          >
            <Ionicons name="navigate-outline" size={16} color={colors.link} style={{ marginRight: 4 }} />
            <Text style={styles.linkText}>Abrir no Google Maps</Text>
          </TouchableOpacity>
        )}
        {event.audioUrl ? (
          <TouchableOpacity
            style={styles.audioButton}
            onPress={handleToggleAudio}
            disabled={audioLoading}
          >
            <Text style={styles.audioButtonText}>
              {audioLoading
                ? 'Carregando áudio...'
                : isPlaying
                ? 'Parar áudio'
                : 'Ouvir áudio do evento'}
            </Text>
          </TouchableOpacity>
        ) : null}
        {coContacts.length > 0 ? (
          <View style={styles.coContactsSection}>
            <Elemento className="elemento" data-maint-id="qmout1">
              <span className="maint-tag" style={marca.estilo}>qmout1</span>
            </Elemento>
            <Text style={styles.coContactsTitle}>Outros contatos de emergencia</Text>
            <Text style={styles.coContactsHint}>
              Outras pessoas que tambem sao contato de {event.user?.name ?? 'esta pessoa'}.
            </Text>
            {coContacts.map((peer) => (
              <View key={peer.id} style={styles.coContactCard}>
                <Text style={styles.coContactName}>{peer.name}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  mapWrap: { width: '100%', height: 220, position: 'relative' },
  mapImage: { width: '100%', height: 220 },
  mapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  mapOverlayText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  mapPlaceholder: { justifyContent: 'center', alignItems: 'center', gap: 8, backgroundColor: '#f0f0f0' },
  mapPlaceholderText: { ...typography.bodySmall, color: colors.gray },
  info: {
    ...cardStyle,
    margin: spacing.lg,
    marginTop: 0,
    padding: spacing.lg,
  },
  backToAlertsButton: {
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  backToAlertsText: { ...typography.bodySmall, color: colors.link, fontWeight: '600' },
  typeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
  },
  typeHeaderText: { flex: 1 },
  typeLabel: { ...typography.caption, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
  title: { ...typography.section, color: colors.text },
  detail: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.xs },
  address: { ...typography.bodySmall, color: colors.text, marginTop: spacing.xs, marginBottom: spacing.sm },
  badgeWrap: { marginTop: spacing.sm, marginBottom: spacing.sm },
  badgeText: { ...typography.caption, fontWeight: '600' },
  linkButton: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center' },
  linkText: { ...typography.body, color: colors.link, fontWeight: '600' },
  audioButton: {
    marginTop: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  audioButtonText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  error: { ...typography.body, color: colors.error, textAlign: 'center' },
  readError: { ...typography.bodySmall, color: colors.error, marginTop: spacing.sm },
  answerNote: { ...typography.bodySmall, color: colors.text, fontWeight: '600', marginTop: spacing.md },
  camouflageNote: {
    ...typography.bodySmall,
    color: '#0d9488',
    fontWeight: '700',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  rejectButton: {
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  rejectButtonText: { ...typography.body, color: colors.error, fontWeight: '700' },
  readButton: {
    marginTop: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  readButtonText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  coContactsSection: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  coContactsTitle: { ...typography.section, color: colors.text, marginBottom: spacing.xs },
  coContactsHint: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.sm },
  coContactCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  coContactName: { ...typography.body, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  coContactAction: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  coContactActionText: { ...typography.bodySmall, color: colors.link },
});
