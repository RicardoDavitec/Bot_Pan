import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { panicEvents } from '@/lib/api';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';

type Room = { id: string; status: string; eventType: string; createdAt: string; titularName: string };

export function CommunicationDesk() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);

  const load = useCallback(() => {
    panicEvents
      .rooms()
      .then((rows) => setRooms(rows))
      .catch(() => setRooms([]));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openRooms = rooms.filter((room) => room.status === 'OPEN' || room.status === 'ACKNOWLEDGED');
  const closedRooms = rooms.filter((room) => room.status !== 'OPEN' && room.status !== 'ACKNOWLEDGED');

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contatar Polícia (190)</Text>
        <Text style={styles.hint}>Polícia. O botão disca 190.</Text>
        <TouchableOpacity style={[styles.btn, styles.police]} onPress={() => void Linking.openURL('tel:190')}>
          <Ionicons name="shield" size={18} color="#fff" />
          <Text style={styles.btnText}>Ligar 190</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sala de Comunicação</Text>
        <Text style={styles.hint}>Pedidos de socorro ainda abertos.</Text>
        {openRooms.length === 0 ? <Text style={styles.muted}>Nenhuma sala aberta.</Text> : null}
        {openRooms.map((room) => (
          <TouchableOpacity
            key={room.id}
            style={styles.room}
            onPress={() => router.push({ pathname: '/evento-sala', params: { id: room.id } })}
          >
            <Text style={styles.roomTitle}>{room.titularName}</Text>
            <Text style={styles.muted}>
              {room.eventType} · {new Date(room.createdAt).toLocaleString('pt-BR')}
            </Text>
          </TouchableOpacity>
        ))}
        {closedRooms.map((room) => (
          <TouchableOpacity
            key={room.id}
            style={styles.room}
            onPress={() => router.push({ pathname: '/evento-sala', params: { id: room.id } })}
          >
            <Text style={styles.roomTitle}>{room.titularName}</Text>
            <Text style={styles.muted}>Encerrada · somente leitura</Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.sm, marginBottom: spacing.md },
  cardTitle: { ...typography.body, fontWeight: '700', color: colors.text },
  hint: { ...typography.bodySmall, color: colors.gray },
  muted: { ...typography.bodySmall, color: colors.gray },
  btn: {
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  police: { backgroundColor: '#1d4ed8' },
  btnText: { color: '#fff', fontWeight: '700' },
  room: { paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  roomTitle: { ...typography.body, color: colors.text, fontWeight: '600' },
});
