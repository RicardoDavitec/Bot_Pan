import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { panicEvents } from '@/lib/api';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';

type Room = {
  id: string;
  status: string;
  eventType: string;
  createdAt: string;
  titularName: string;
  roomOpenedAt?: string | null;
};

function kindLabel(eventType: string) {
  return eventType === 'HEALTH' ? 'Saúde' : 'Pânico';
}

function stamp(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, '0');
  const year = String(date.getFullYear()).slice(2);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${year}, ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function CommunicationDesk() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);

  const load = useCallback(() => {
    panicEvents
      .rooms()
      .then((rows) => setRooms(rows.filter((room) => room.status === 'OPEN' || room.status === 'ACKNOWLEDGED')))
      .catch(() => setRooms([]));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function enter(room: Room) {
    if (!room.roomOpenedAt) {
      await panicEvents.openRoom(room.id).catch(() => undefined);
    }
    router.push({ pathname: '/evento-sala', params: { id: room.id } });
  }

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>CHAT — Portal do Pânico (VitaGuard)</Text>
        <Text style={styles.hint}>Salas com o Portal WEB do Pânico e contatos. Pedidos ainda abertos.</Text>
        {rooms.length === 0 ? <Text style={styles.muted}>Nenhuma sala aberta.</Text> : null}
        {rooms.map((room) => (
          <TouchableOpacity key={room.id} style={[styles.btn, styles.enter]} onPress={() => void enter(room)}>
            <Text style={styles.btnText}>
              {room.roomOpenedAt
                ? `Entrar no Chat: ${kindLabel(room.eventType)} ${stamp(room.createdAt)}`
                : 'Criar Sala de Chat interativa'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contatar Polícia (190)</Text>
        <Text style={styles.hint}>Polícia. O botão disca 190.</Text>
        <TouchableOpacity style={[styles.btn, styles.police]} onPress={() => void Linking.openURL('tel:190')}>
          <Ionicons name="shield" size={18} color="#fff" />
          <Text style={styles.btnText}>Ligar 190</Text>
        </TouchableOpacity>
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
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  police: { backgroundColor: '#1d4ed8' },
  enter: { backgroundColor: colors.primary },
  btnText: { color: '#fff', fontWeight: '700', textAlign: 'center' },
});
