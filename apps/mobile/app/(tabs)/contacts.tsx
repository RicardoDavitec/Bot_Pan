import { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  auth,
  caregivers,
  contacts as contactsApi,
  panicEvents,
  type ContactPeerGroup,
  type ContactSearchResult,
  type MyContact,
  type NotificationStatusItem,
} from '@/lib/api';
import { canBeContact, hasHealth, isContatoOnly, isTitular } from '@/lib/user-profile';
import { CaregiverAssignments } from '@/components/CaregiverAssignments';
import { CollapsibleListSection } from '@/components/CollapsibleListSection';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { SupportPanel } from '@/components/SupportPanel';
import { fetchCoverageCapabilities } from '@/lib/coverage-capabilities';
import { colors, spacing, radius, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';
import { AjudaIcone } from '@/components/AjudaIcone';
import { deliveryLine } from '@/lib/delivery-status';

function stripDigits(s: string) {
  return s.replace(/\D/g, '');
}

type Contact = MyContact;

const MAX_SEARCHES = 2;

function statusLabel(c: Contact): string {
  if (c.kind === 'INVITE') return 'Convite enviado (sem cadastro ainda)';
  if (c.status === 'PENDENTE') return 'Aguardando aceite';
  return 'Ativo';
}

export default function ContactsScreen() {
  const params = useLocalSearchParams<{ aba?: string }>();
  const [contatoOnly, setContatoOnly] = useState<boolean | null>(null);
  const [managesCaregivers, setManagesCaregivers] = useState(false);
  const [apoioVisivel, setApoioVisivel] = useState(false);
  const [saudeLigada, setSaudeLigada] = useState(true);
  const [recarga, setRecarga] = useState(0);
  const marca = useMarcaManutencao();
  const [list, setList] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [step, setStep] = useState<'search' | 'form'>('search');
  const [searchName, setSearchName] = useState('');
  const [searchResults, setSearchResults] = useState<ContactSearchResult[] | null>(null);
  const [searchesUsed, setSearchesUsed] = useState(0);
  const [searching, setSearching] = useState(false);
  const [sigsSearch, setSigsSearch] = useState(false);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [inviteCpf, setInviteCpf] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [editName, setEditName] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const hasLoadedOnce = useRef(false);
  const [statusByContact, setStatusByContact] = useState<Record<string, NotificationStatusItem | undefined>>({});
  const [hasStatus, setHasStatus] = useState(false);
  const [peerGroups, setPeerGroups] = useState<ContactPeerGroup[]>([]);

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    auth.me()
      .then(async (user) => {
        setSigsSearch(Boolean(user.sigsSearchEnabled));
        const onlyContato = isContatoOnly(user);
        setContatoOnly(onlyContato);
        const healthSelf = isTitular(user) && hasHealth(user);
        if (healthSelf) {
          setManagesCaregivers(true);
        } else if (canBeContact(user)) {
          const context = await caregivers.searchContext().catch(() => ({ titulars: [] }));
          setManagesCaregivers(context.titulars.length > 0);
        } else {
          setManagesCaregivers(false);
        }
        if (onlyContato) {
          setApoioVisivel(true);
          return contactsApi.listPeers().then((groups) => {
            setPeerGroups(groups);
            setList([]);
          });
        }
        setApoioVisivel(canBeContact(user));
        void contactsApi.listMyInvites().then((invites) => {
          setApoioVisivel(canBeContact(user) || invites.length > 0);
        }).catch(() => {});
        void fetchCoverageCapabilities().then((cobertura) => {
          setSaudeLigada(cobertura.capabilities.health !== false);
        }).catch(() => {});
        return contactsApi.list().then((contacts) => {
          setList(contacts);
          setPeerGroups([]);
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => { setLoading(false); setRefreshing(false); });
  }

  async function loadNotificationStatus() {
    try {
      const lastId = await AsyncStorage.getItem('@panico_last_event_id');
      if (!lastId) {
        setStatusByContact({});
        setHasStatus(false);
        return;
      }
      const items = await panicEvents.getNotificationStatus(lastId);
      const map: Record<string, NotificationStatusItem> = {};
      for (const s of items) {
        map[s.contactId] = s;
      }
      setStatusByContact(map);
      setHasStatus(true);
    } catch {
      setHasStatus(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (!hasLoadedOnce.current) {
        hasLoadedOnce.current = true;
        load(false);
      } else {
        load(true);
      }
      loadNotificationStatus();
    }, []),
  );

  function openAdd() {
    setStep('search');
    setSearchName('');
    setSearchResults(null);
    setChosenId(null);
    setInviteName('');
    setInviteEmail('');
    setInvitePhone('');
    setInviteCpf('');
    setError('');
    setModalVisible(true);
  }

  function formatPhoneDisplay(digits: string) {
    const d = stripDigits(digits).slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
  }

  function isValidPhone(value: string) {
    const digits = stripDigits(value);
    return digits.length === 10 || digits.length === 11;
  }

  function openManual() {
    setChosenId(null);
    if (!inviteName && searchName.trim()) setInviteName(searchName.trim());
    setError('');
    setStep('form');
  }

  async function handleSearch() {
    setSearching(true);
    setError('');
    try {
      const results = await contactsApi.search(searchName.trim());
      setSearchResults(results);
      setSearchesUsed((n) => n + 1);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Erro na busca';
      // S0.P4: chavear pelo código do backend; texto da mensagem só como fallback.
      const code = (e as { code?: string } | null)?.code;
      if (code === 'SEARCH_QUOTA_EXCEEDED' || /limite/i.test(message)) {
        setSearchesUsed(MAX_SEARCHES);
        openManual();
      }
      setError(message);
    } finally {
      setSearching(false);
    }
  }

  /** S0.P5: checkbox persistido no backend (User.sigsSearchEnabled). */
  async function toggleSigsSearch() {
    const next = !sigsSearch;
    setSigsSearch(next);
    try {
      await auth.updateMe({ sigsSearchEnabled: next });
    } catch {
      setSigsSearch(!next);
      setError('Não foi possível salvar a opção de busca no SIGS.');
    }
  }

  async function handleChoose(person: ContactSearchResult) {
    // S0.P5: candidato do cadastro da saúde não tem conta no app — segue pela entrada manual
    // com o nome preenchido (CPF vem mascarado e não é aproveitável).
    if (person.source === 'SIGS' || !person.id) {
      setChosenId(null);
      setInviteName(person.name);
      setError('');
      setStep('form');
      return;
    }
    setSearching(true);
    setError('');
    try {
      const data = await contactsApi.preview(person.id);
      setChosenId(data.id);
      setInviteName(data.name);
      setInviteEmail(data.email ?? '');
      setInvitePhone(formatPhoneDisplay(data.phone));
      setStep('form');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar dados');
    } finally {
      setSearching(false);
    }
  }

  function canSubmitContact() {
    if (chosenId) return inviteName.trim().length > 0;
    const cpf = stripDigits(inviteCpf);
    return inviteName.trim().length > 0 && isValidPhone(invitePhone) && (cpf.length === 0 || cpf.length === 11);
  }

  async function handleSubmitContact() {
    setSaving(true);
    setError('');
    try {
      if (chosenId) {
        await contactsApi.create({ contactUserId: chosenId, displayName: inviteName.trim() });
        Alert.alert('Convite enviado', 'A pessoa recebe o aviso e responde pelo app.');
      } else {
        const cpf = stripDigits(inviteCpf);
        const res = await contactsApi.invite({
          name: inviteName.trim(),
          phone: stripDigits(invitePhone),
          email: inviteEmail.trim() || undefined,
          cpf: cpf.length === 11 ? cpf : undefined,
        });
        Alert.alert('Convite', res.message);
      }
      setModalVisible(false);
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao adicionar contato');
    } finally {
      setSaving(false);
    }
  }

  function handlePhoneChange(text: string) {
    setInvitePhone(formatPhoneDisplay(text));
  }

  function handleCpfChange(text: string) {
    const d = stripDigits(text).slice(0, 11);
    if (d.length <= 3) setInviteCpf(d);
    else if (d.length <= 6) setInviteCpf(`${d.slice(0, 3)}.${d.slice(3)}`);
    else if (d.length <= 9) setInviteCpf(`${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`);
    else setInviteCpf(`${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`);
  }

  async function handleResend(c: Contact) {
    try {
      const res = await contactsApi.resend(c.id);
      Alert.alert('Aviso reenviado', res.message);
    } catch (e: unknown) {
      Alert.alert('Reenviar', e instanceof Error ? e.message : 'Erro ao reenviar');
    }
  }

  function openEdit(c: Contact) {
    setEditContact(c);
    setEditName(c.displayName ?? c.name);
    setError('');
    setEditModalVisible(true);
  }

  async function handleEditSave() {
    if (!editContact) return;
    setEditSaving(true);
    setError('');
    try {
      await contactsApi.update(editContact.id, { displayName: editName.trim() });
      setEditModalVisible(false);
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    } finally {
      setEditSaving(false);
    }
  }

  function handleDelete(c: Contact) {
    const isInvite = c.kind === 'INVITE';
    Alert.alert(isInvite ? 'Cancelar convite' : 'Remover contato', `${isInvite ? 'Cancelar convite de' : 'Remover'} ${c.name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await contactsApi.delete(c.id);
            load();
          } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Erro');
          }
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

  if (error && list.length === 0 && contatoOnly !== true) {
    return (
      <View style={[styles.centered, { padding: 24 }]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => { setError(''); load(); }}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const maxContacts = 3;
  const totalContacts = list.length;
  const remainingContacts = Math.max(0, maxContacts - totalContacts);
  const cuidadoresAbertos = params.aba === 'cuidadores';

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 96 }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRecarga((n) => n + 1);
              load(true);
            }}
            colors={[colors.primary]}
          />
        }
      >
        <Elemento className="elemento elemento-painel" data-maint-id="pmobc1">
          <span className="maint-tag" style={marca.estilo}>pmobc1</span>
        </Elemento>
        <AjudaIcone id="titular-o-que-faz" />
        <Elemento className="elemento" data-maint-id="qgua1">
          <span className="maint-tag" style={marca.estilo}>qgua1</span>
          <CollapsibleListSection
            title="Contatos de Emergência (Guardiães)"
            subtitle={
              contatoOnly
                ? 'Pessoas que também são contato de quem te cadastrou.'
                : 'Convide até três pessoas para seu apoio.'
            }
            defaultOpen={!cuidadoresAbertos}
          >
            {contatoOnly === true ? (
              peerGroups.length === 0 ? (
                <View style={styles.contatoOnlyCard}>
                  <Ionicons name="people-outline" size={56} color={colors.primary} style={{ marginBottom: spacing.md, opacity: 0.9 }} />
                  <Text style={styles.contatoOnlyTitle}>Nenhum co-contato disponível</Text>
                  <Text style={styles.contatoOnlyText}>
                    Você ainda não tem outros contatos de emergência visíveis para as pessoas que te cadastraram.
                  </Text>
                </View>
              ) : (
                peerGroups.map((group) => (
                  <View key={group.owner.id} style={styles.peerGroupCard}>
                    <Text style={styles.peerGroupTitle}>Contatos de {group.owner.name}</Text>
                    {group.peers.map((peer) => (
                      <View key={peer.id} style={styles.peerCard}>
                        <Text style={styles.peerName}>{peer.name}</Text>
                      </View>
                    ))}
                  </View>
                ))
              )
            ) : (
              <>
                <View style={styles.headerBox}>
                  <Text style={styles.counterText}>
                    {totalContacts} de {maxContacts} contatos de emergência cadastrados
                  </Text>
                  <View style={styles.progressRow}>
                    {Array.from({ length: maxContacts }).map((_, idx) => {
                      const filled = idx < totalContacts;
                      return (
                        <View
                          key={idx}
                          style={[
                            styles.progressStep,
                            filled ? styles.progressStepFilled : styles.progressStepEmpty,
                          ]}
                        />
                      );
                    })}
                  </View>
                  {remainingContacts > 0 ? (
                    <Text style={styles.subtitle}>
                      Cadastre mais {remainingContacts} contato{remainingContacts > 1 ? 's' : ''} de confiança. Eles
                      receberão alerta imediato quando você acionar uma emergência.
                    </Text>
                  ) : (
                    <Text style={styles.subtitle}>
                      Você já cadastrou os 3 contatos. Eles serão avisados sempre que você acionar uma emergência.
                    </Text>
                  )}
                </View>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                {list.map((item) => (
                  <View key={item.id} style={styles.card}>
                    <Elemento className="elemento" data-maint-id="qmctt1">
                      <span className="maint-tag" style={marca.estilo}>qmctt1</span>
                    </Elemento>
                    <Text style={styles.cardName}>{item.name}</Text>
                    <Text style={[styles.cardDetail, item.status === 'ATIVO' ? styles.statusActive : styles.statusPending]}>
                      {statusLabel(item)}
                    </Text>
                    {item.phone ? <Text style={styles.cardDetail}>{formatPhoneDisplay(item.phone)}</Text> : null}
                    {item.email ? <Text style={styles.cardDetail}>{item.email}</Text> : null}
                    {hasStatus && statusByContact[item.id] && (
                      <>
                        <Text style={styles.cardDetail}>
                          Último chamado:{' '}
                          {deliveryLine(statusByContact[item.id]!, item.name)}
                        </Text>
                        <Text style={styles.cardDetail}>
                          {statusByContact[item.id]?.readAt
                            ? `Leitura confirmada às ${new Date(
                                statusByContact[item.id]!.readAt!,
                              ).toLocaleTimeString('pt-BR')}`
                            : 'Aguardando leitura'}
                        </Text>
                      </>
                    )}
                    <View style={styles.cardActions}>
                      {item.kind === 'LINK' ? (
                        <TouchableOpacity onPress={() => openEdit(item)} style={styles.editButton}>
                          <Ionicons name="pencil-outline" size={18} color={colors.primary} style={{ marginRight: 4 }} />
                          <Text style={styles.linkEdit}>Apelido</Text>
                        </TouchableOpacity>
                      ) : null}
                      {item.status !== 'ATIVO' ? (
                        <TouchableOpacity onPress={() => handleResend(item)} style={styles.editButton}>
                          <Ionicons name="refresh-outline" size={18} color={colors.primary} style={{ marginRight: 4 }} />
                          <Text style={styles.linkEdit}>Reenviar</Text>
                        </TouchableOpacity>
                      ) : null}
                      <TouchableOpacity onPress={() => handleDelete(item)} style={styles.removeButton}>
                        <Ionicons name="trash-outline" size={18} color={colors.error} style={{ marginRight: 4 }} />
                        <Text style={styles.linkDanger}>{item.kind === 'INVITE' ? 'Cancelar' : 'Remover'}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}
          </CollapsibleListSection>
        </Elemento>

        {apoioVisivel ? (
          <Elemento className="elemento" data-maint-id="qtut1">
            <span className="maint-tag" style={marca.estilo}>qtut1</span>
            <CollapsibleListSection title="Seus Tutelados" subtitle="Pessoas que você apoia" defaultOpen={false}>
              <SupportPanel embutido recarga={recarga} />
            </CollapsibleListSection>
          </Elemento>
        ) : null}

        {managesCaregivers && saudeLigada ? (
          <Elemento className="elemento" data-maint-id="qcuap1">
            <span className="maint-tag" style={marca.estilo}>qcuap1</span>
            <CollapsibleListSection
              title="Seus cuidadores"
              subtitle="Contrate cuidadores pessoais"
              defaultOpen={cuidadoresAbertos}
            >
              <CaregiverAssignments embutido recarga={recarga} />
            </CollapsibleListSection>
          </Elemento>
        ) : null}
      </ScrollView>
      {contatoOnly === true ? null : (
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (list.length >= 3) {
            Alert.alert('Limite atingido', 'Você já cadastrou 3 contatos de emergência. Remova um para adicionar outro, ou solicite liberação ao administrador.');
          } else {
            openAdd();
          }
        }}
        activeOpacity={0.85}
      >
        <Ionicons name="person-add" size={26} color={colors.onPrimary} />
      </TouchableOpacity>
      )}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <Elemento className="elemento" data-maint-id="jconv1">
            <span className="maint-tag" style={marca.estilo}>jconv1</span>
          </Elemento>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Adicionar contato de emergência</Text>
              {step === 'search' ? (
                <>
                  <Text style={styles.modalHint}>
                    Busque pelo nome de quem já usa o app ({Math.max(0, MAX_SEARCHES - searchesUsed)} busca
                    {MAX_SEARCHES - searchesUsed === 1 ? '' : 's'} restante{MAX_SEARCHES - searchesUsed === 1 ? '' : 's'}). Se não
                    encontrar, use a entrada manual e enviamos um convite.
                  </Text>
                  <Text style={styles.fieldLabel}>Nome da pessoa</Text>
                  <AppTextInput
                    style={styles.input}
                    placeholder="Nome e sobrenome"
                    placeholderTextColor={colors.gray}
                    value={searchName}
                    onChangeText={setSearchName}
                    maxLength={120}
                  />
                  <TouchableOpacity
                    style={[styles.buttonSecondary, styles.buttonWithIcon, { marginBottom: spacing.md }]}
                    onPress={handleSearch}
                    disabled={searching || searchesUsed >= MAX_SEARCHES || searchName.trim().length < 5}
                  >
                    <Ionicons name="search" size={20} color={colors.link} style={{ marginRight: 8 }} />
                    <Text style={styles.buttonSecondaryText}>{searching ? 'Buscando...' : 'Buscar'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}
                    onPress={() => void toggleSigsSearch()}
                  >
                    <Ionicons
                      name={sigsSearch ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={colors.link}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.modalHint}>Buscar também no cadastro da saúde (SIGS)</Text>
                  </TouchableOpacity>
                  {searchResults?.length === 0 ? (
                    <View style={styles.notFoundBox}>
                      <Ionicons name="information-circle-outline" size={20} color={colors.gray} style={{ marginRight: 6 }} />
                      <Text style={styles.notFoundText}>Ninguém encontrado com esse nome.</Text>
                    </View>
                  ) : null}
                  {searchResults?.map((person) => (
                    <TouchableOpacity
                      key={person.id ?? `sigs-${person.name}`}
                      style={styles.foundBox}
                      onPress={() => handleChoose(person)}
                    >
                      <Text style={styles.foundName}>{person.name}</Text>
                      {person.source === 'SIGS' ? (
                        <Text style={styles.foundEmail}>
                          Cadastro da saúde (SIGS){person.cpfMasked ? ` · CPF ${person.cpfMasked}` : ''} — toque para convidar
                        </Text>
                      ) : person.city ? (
                        <Text style={styles.foundEmail}>{person.city}</Text>
                      ) : null}
                    </TouchableOpacity>
                  ))}
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <TouchableOpacity
                    style={[styles.button, styles.buttonPrimary, styles.buttonWithIcon]}
                    onPress={openManual}
                  >
                    <Ionicons name="create-outline" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
                    <Text style={styles.buttonText}>Entrada manual</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.modalHint}>
                    {chosenId
                      ? 'Confira os dados. A pessoa recebe um aviso e precisa aceitar pelo app.'
                      : 'Informe nome e celular. Se a pessoa já tiver conta, ela recebe o aviso no app; senão, um convite por SMS e e-mail.'}
                  </Text>
                  <Text style={styles.fieldLabel}>{chosenId ? 'Como você chama esta pessoa' : 'Nome *'}</Text>
                  <AppTextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    placeholderTextColor={colors.gray}
                    value={inviteName}
                    onChangeText={setInviteName}
                    maxLength={80}
                  />
                  <Text style={styles.fieldLabel}>Celular {chosenId ? '' : '*'}</Text>
                  <AppTextInput
                    style={styles.input}
                    placeholder="(00) 00000-0000"
                    placeholderTextColor={colors.gray}
                    value={invitePhone}
                    onChangeText={handlePhoneChange}
                    keyboardType="phone-pad"
                    maxLength={16}
                    editable={!chosenId}
                  />
                  <Text style={styles.fieldLabel}>E-mail (opcional)</Text>
                  <AppTextInput
                    style={styles.input}
                    placeholder="email@exemplo.com"
                    placeholderTextColor={colors.gray}
                    value={inviteEmail}
                    onChangeText={setInviteEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    maxLength={120}
                    editable={!chosenId}
                  />
                  {chosenId ? null : (
                    <>
                      <Text style={styles.fieldLabel}>CPF (opcional)</Text>
                      <AppTextInput
                        style={styles.input}
                        placeholder="000.000.000-00"
                        placeholderTextColor={colors.gray}
                        value={inviteCpf}
                        onChangeText={handleCpfChange}
                        keyboardType="number-pad"
                        maxLength={14}
                      />
                    </>
                  )}
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <TouchableOpacity
                    style={[styles.button, styles.buttonPrimary, styles.buttonWithIcon]}
                    onPress={handleSubmitContact}
                    disabled={saving || !canSubmitContact()}
                  >
                    <Ionicons name="person-add" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
                    <Text style={styles.buttonText}>{saving ? 'Enviando...' : 'Enviar convite'}</Text>
                  </TouchableOpacity>
                  {searchesUsed < MAX_SEARCHES ? (
                    <TouchableOpacity
                      style={[styles.buttonSecondary, styles.buttonWithIcon, { marginBottom: spacing.sm }]}
                      onPress={() => { setChosenId(null); setError(''); setStep('search'); }}
                    >
                      <Ionicons name="arrow-back" size={20} color={colors.link} style={{ marginRight: 8 }} />
                      <Text style={styles.buttonSecondaryText}>Voltar à busca</Text>
                    </TouchableOpacity>
                  ) : null}
                </>
              )}
              <TouchableOpacity
                style={[styles.buttonSecondary, styles.buttonWithIcon]}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={colors.link} style={{ marginRight: 8 }} />
                <Text style={styles.buttonSecondaryText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Elemento className="elemento" data-maint-id="jedit1">
              <span className="maint-tag" style={marca.estilo}>jedit1</span>
            </Elemento>
            <Text style={styles.modalTitle}>Apelido do contato</Text>
            <Text style={styles.modalHint}>Como este contato aparece para você. Os dados cadastrais são da própria pessoa.</Text>
            <AppTextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor={colors.gray}
              value={editName}
              onChangeText={setEditName}
              maxLength={80}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary, styles.buttonWithIcon]}
              onPress={handleEditSave}
              disabled={editSaving || editName.trim().length === 0}
            >
              <Ionicons name="checkmark" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>{editSaving ? 'Salvando...' : 'Salvar'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.buttonSecondary, styles.buttonWithIcon]}
              onPress={() => setEditModalVisible(false)}
            >
              <Ionicons name="close" size={20} color={colors.link} style={{ marginRight: 8 }} />
              <Text style={styles.buttonSecondaryText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  switchRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  switchButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  switchButtonOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  switchText: { ...typography.bodySmall, color: colors.text, fontWeight: '700' },
  switchTextOn: { color: colors.onPrimary },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  headerBox: {
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  counterText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  progressStep: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressStepFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  progressStepEmpty: {
    backgroundColor: 'rgba(0,91,187,0.12)',
  },
  subtitle: { ...typography.bodySmall, color: colors.gray },
  error: { ...typography.bodySmall, color: colors.error, marginBottom: spacing.md },
  contatoOnlyHeader: { ...typography.section, color: colors.text, marginBottom: spacing.xs },
  contatoOnlyIntro: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.lg, lineHeight: 22 },
  contatoOnlyCard: {
    ...cardStyle,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.cardBg,
  },
  contatoOnlyTitle: { ...typography.section, color: colors.text, marginBottom: spacing.sm, textAlign: 'center' },
  contatoOnlyText: { ...typography.bodySmall, color: colors.gray, textAlign: 'center', lineHeight: 22 },
  peerGroupCard: { ...cardStyle, padding: spacing.lg, marginBottom: spacing.md },
  peerGroupTitle: { ...typography.section, color: colors.text, marginBottom: spacing.sm },
  peerCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  peerName: { ...typography.body, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  peerAction: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  peerActionText: { ...typography.bodySmall, color: colors.link },
  addButton: {
    flexDirection: 'row',
    ...primaryButtonStyle,
    padding: 14,
    marginBottom: spacing.lg,
  },
  addButtonText: { ...typography.button, color: colors.onPrimary },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  buttonWithIcon: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  removeButton: { flexDirection: 'row', alignItems: 'center' },
  card: { ...cardStyle, padding: spacing.md, marginBottom: spacing.md },
  cardName: { ...typography.section, color: colors.text, marginBottom: spacing.xs },
  cardDetail: { ...typography.bodySmall, color: colors.gray, marginBottom: 2 },
  cardActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  editButton: { flexDirection: 'row', alignItems: 'center' },
  linkEdit: { color: colors.primary },
  linkDanger: { color: colors.error },
  statusActive: { color: colors.success, fontWeight: '600' },
  statusPending: { color: colors.gray, fontWeight: '600' },
  retryButton: { ...primaryButtonStyle, marginTop: spacing.md, paddingVertical: 12, paddingHorizontal: 24 },
  retryButtonText: { ...typography.button, color: colors.onPrimary },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: spacing.lg,
  },
  modalScroll: { flexGrow: 1, justifyContent: 'center' },
  modalContent: { ...cardStyle, padding: spacing.lg },
  fieldLabel: { ...typography.caption, color: colors.text, marginBottom: spacing.xs, fontWeight: '600' },
  modalTitle: { ...typography.titleSmall, color: colors.text, marginBottom: spacing.xs },
  modalHint: { ...typography.caption, color: colors.gray, marginBottom: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 14,
    color: colors.text,
    marginBottom: spacing.md,
    fontSize: 16,
    backgroundColor: colors.background,
  },
  button: {
    padding: 14,
    borderRadius: radius.sm,
    alignItems: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonPrimary: { backgroundColor: colors.primary, borderWidth: 0 },
  buttonText: { ...typography.button, color: colors.onPrimary },
  buttonSecondary: {
    padding: 14,
    borderRadius: radius.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonSecondaryText: { ...typography.body, color: colors.link, fontWeight: '600' },
  foundBox: {
    backgroundColor: colors.cardBg,
    padding: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  foundName: { ...typography.body, fontWeight: '600', color: colors.text },
  foundEmail: { ...typography.bodySmall, color: colors.gray },
  notFoundBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.04)',
    padding: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  notFoundText: { ...typography.bodySmall, color: colors.gray, flex: 1 },
});
