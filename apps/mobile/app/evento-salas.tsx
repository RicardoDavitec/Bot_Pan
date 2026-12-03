import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { panicEvents } from '@/lib/api';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type Room = { id: string; status: string; eventType: string; createdAt: string; titularName: string; role: string };

export default function EventRoomsScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    panicEvents
      .rooms()
      .then(setRooms)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Falha ao listar salas'))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.flex}
      contentContainerStyle={styles.content}
      data={rooms}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
      ListHeaderComponent={(<Elemento className="elemento elemento-painel" data-maint-id="psals1">
          <span className="maint-tag" style={marca.estilo}>psals1</span>
        </Elemento>)}
      ListEmptyComponent={<Text style={styles.muted}>{error || 'Nenhuma sala de socorro aberta.'}</Text>}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push({ pathname: '/evento-sala', params: { id: item.id } })}
        >
          <Elemento className="elemento" data-maint-id="qmsal1">
            <span className="maint-tag" style={marca.estilo}>qmsal1</span>
          </Elemento>
          <Text style={styles.title}>{item.titularName}</Text>
          <Text style={styles.muted}>
            {item.eventType} · {item.status} · {new Date(item.createdAt).toLocaleString('pt-BR')}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { ...cardStyle },
  title: { ...typography.body, fontWeight: '700', color: colors.text },
  muted: { ...typography.bodySmall, color: colors.gray },
});
