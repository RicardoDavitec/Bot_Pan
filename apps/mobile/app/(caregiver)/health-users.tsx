import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { caregivers, type CaregiverHealthUser } from '@/lib/api';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';

export default function CaregiverHealthUsersScreen() {
  const [users, setUsers] = useState<CaregiverHealthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');

    caregivers
      .me()
      .then((profile) => setUsers(profile.healthUsers ?? []))
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Falha ao carregar titulares');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && users.length === 0) {
    return (
      <View style={[styles.centered, styles.errorBox]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => load(false)}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>
        Titulares do serviço Saúde (HEALTH) associados a você pela administração.
      </Text>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        contentContainerStyle={users.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum titular HEALTH vinculado no momento.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.email}</Text>
            {item.phone ? <Text style={styles.meta}>Tel: {item.phone}</Text> : null}
            <Text style={styles.meta}>CPF: {item.cpf}</Text>
            <Text style={[styles.badge, item.active ? styles.badgeActive : styles.badgeInactive]}>
              {item.active ? 'Ativo' : 'Inativo'}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  errorBox: { padding: spacing.lg },
  error: { ...typography.body, color: colors.error, textAlign: 'center', marginBottom: spacing.md },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  retryButtonText: { ...typography.button, color: colors.onPrimary },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  listContent: { padding: spacing.lg, gap: spacing.md },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  emptyText: { ...typography.body, color: colors.gray, textAlign: 'center' },
  card: { ...cardStyle, gap: spacing.xs },
  name: { ...typography.body, fontWeight: '700', color: colors.text },
  meta: { ...typography.bodySmall, color: colors.gray },
  badge: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
    ...typography.caption,
    fontWeight: '700',
  },
  badgeActive: { backgroundColor: 'rgba(46, 125, 50, 0.12)', color: colors.success },
  badgeInactive: { backgroundColor: 'rgba(102, 102, 102, 0.12)', color: colors.gray },
});
