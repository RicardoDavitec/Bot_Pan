import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { useFocusEffect } from 'expo-router';
import { caregivers, type CaregiverHealthUser } from '@/lib/api';
import { colors, spacing, radius, typography, cardStyle, inputStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function CaregiverHealthUsersScreen() {
  const marca = useMarcaManutencao();
  const [users, setUsers] = useState<CaregiverHealthUser[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CaregiverHealthUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [linkingId, setLinkingId] = useState<string | null>(null);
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

  async function runSearch(query: string) {
    setSearchQuery(query);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await caregivers.searchHealthUsers(trimmed);
      setSearchResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na busca');
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  async function linkUser(healthUserId: string) {
    setLinkingId(healthUserId);
    setError('');
    try {
      const profile = await caregivers.linkHealthUser(healthUserId);
      setUsers(profile.healthUsers ?? []);
      setSearchResults((current) => current.filter((item) => item.id !== healthUserId));
      setSearchQuery('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao vincular titular');
    } finally {
      setLinkingId(null);
    }
  }

  function confirmUnlink(user: CaregiverHealthUser) {
    Alert.alert('Remover titular', `Desvincular ${user.name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => {
          setLinkingId(user.id);
          void caregivers
            .unlinkHealthUser(user.id)
            .then((profile) => {
              setUsers(profile.healthUsers ?? []);
            })
            .catch((err) => {
              setError(err instanceof Error ? err.message : 'Falha ao remover titular');
            })
            .finally(() => setLinkingId(null));
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>
        Busque e vincule titulares HEALTH que voce assiste. Tambem e possivel vincular pelo painel admin.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.searchBox}>
        <AppTextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, e-mail ou CPF..."
          placeholderTextColor={colors.gray}
          value={searchQuery}
          onChangeText={(value) => void runSearch(value)}
        />
        {searching ? <ActivityIndicator size="small" color={colors.primary} /> : null}
      </View>

      {searchResults.length > 0 && (
        <View style={styles.resultsBox}>
          {searchResults.map((item) => (
            <View key={item.id} style={styles.resultRow}>
              <View style={styles.resultText}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.email}</Text>
              </View>
              <TouchableOpacity
                style={styles.linkButton}
                disabled={linkingId === item.id}
                onPress={() => void linkUser(item.id)}
              >
                <Text style={styles.linkButtonText}>{linkingId === item.id ? '...' : 'Vincular'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        contentContainerStyle={users.length === 0 ? styles.emptyContainer : styles.listContent}
        ListHeaderComponent={
          <>
            <Elemento className="elemento elemento-painel" data-maint-id="pcusd1">
              <span className="maint-tag" style={marca.estilo}>pcusd1</span>
            </Elemento>
            <Text style={styles.listTitle}>Titulares vinculados</Text>
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum titular HEALTH vinculado no momento.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Elemento className="elemento" data-maint-id="qmsau1">
              <span className="maint-tag" style={marca.estilo}>qmsau1</span>
            </Elemento>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.email}</Text>
            {item.phone ? <Text style={styles.meta}>Tel: {item.phone}</Text> : null}
            <Text style={styles.meta}>CPF: {item.cpf}</Text>
            <View style={styles.cardFooter}>
              <Text style={[styles.badge, item.active ? styles.badgeActive : styles.badgeInactive]}>
                {item.active ? 'Ativo' : 'Inativo'}
              </Text>
              <TouchableOpacity
                style={styles.unlinkButton}
                disabled={linkingId === item.id}
                onPress={() => confirmUnlink(item)}
              >
                <Text style={styles.unlinkButtonText}>Remover</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  error: { ...typography.bodySmall, color: colors.error, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  searchInput: { ...inputStyle, flex: 1 },
  resultsBox: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    ...cardStyle,
    gap: spacing.sm,
  },
  resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  resultText: { flex: 1 },
  linkButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  linkButtonText: { ...typography.button, color: colors.onPrimary, fontSize: 13 },
  listTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  listContent: { padding: spacing.lg, gap: spacing.md },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  emptyText: { ...typography.body, color: colors.gray, textAlign: 'center' },
  card: { ...cardStyle, gap: spacing.xs },
  name: { ...typography.body, fontWeight: '700', color: colors.text },
  meta: { ...typography.bodySmall, color: colors.gray },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
  unlinkButton: {
    borderWidth: 1,
    borderColor: colors.error,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  unlinkButtonText: { ...typography.caption, color: colors.error, fontWeight: '700' },
  badge: {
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
