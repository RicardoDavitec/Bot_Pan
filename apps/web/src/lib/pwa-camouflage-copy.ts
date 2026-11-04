/** Textos do simulacro de app de calorias (modo discreto / camuflagem) — paridade APK. */
export const PWA_CAMOUFLAGE_APP_NAME = 'Calorias Fácil';

export const pwaCamouflageCopy = {
  screenTitle: 'Registro alimentar',
  screenSubtitle:
    'Consulte calorias de alimentos comuns. Se precisar cancelar, você terá 3 segundos após confirmar.',
  cardTitle: PWA_CAMOUFLAGE_APP_NAME,
  cardHint: 'Selecione um alimento e registre a porção.',
  foods: ['🍎 Maçã — 52 kcal', '🍌 Banana — 89 kcal', '🍚 Arroz — 130 kcal'],
  actionIdle: 'Registrar refeição',
  actionActive: 'Encerrar registro',
  confirmTitle: 'Cancelar registro?',
  confirmButton: 'CANCELAR REGISTRO',
  recordingTitle: 'Calculando nutrientes…',
  sendingTitle: 'Salvando registro…',
  statusTitle: 'Histórico do dia',
  statusSubtitle: 'Acompanhe suas refeições registradas',
  eventClosed: 'Registro concluído',
  statusEmpty: 'Aguardando registros…',
  statusItem: (index: number) => `Refeição ${index + 1}`,
  statusReceived: '✓ Registrado',
  statusPending: 'Pendente',
  statusRefresh: 'Atualizar registros',
  statusDone: 'Fechar',
  tabLabel: 'Calorias',
  cancelled: 'Registro cancelado. Nada foi salvo.',
  closed: 'Registro encerrado.',
  sent: 'Registro salvo.',
} as const;
