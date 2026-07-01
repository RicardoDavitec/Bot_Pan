/** Textos do simulacro de app de calorias (modo discreto / camuflagem). */
export const CAMOUFLAGE_APP_NAME = 'Calorias Facil';

export const camouflageCopy = {
  screenTitle: 'Registro alimentar',
  screenSubtitle:
    'Consulte calorias de alimentos comuns. Se precisar cancelar, voce tera 3 segundos apos confirmar.',
  cardTitle: CAMOUFLAGE_APP_NAME,
  cardHint: 'Selecione um alimento e registre a porcao.',
  foods: ['🍎 Maca — 52 kcal', '🍌 Banana — 89 kcal', '🍚 Arroz — 130 kcal'],
  actionIdle: 'Registrar refeicao',
  actionActive: 'Encerrar registro',
  actionIdleA11y: 'Registrar refeicao (acionar panico)',
  actionActiveA11y: 'Encerrar registro (encerrar alerta)',
  confirmTitle: 'Cancelar registro?',
  confirmButton: 'CANCELAR REGISTRO',
  recordingTitle: 'Calculando nutrientes...',
  recordingCountdown: (seconds: number) => `Aguardando: ${seconds}s`,
  sendingTitle: 'Salvando registro...',
  statusTitle: 'Historico do dia',
  statusSubtitle: 'Acompanhe suas refeicoes registradas',
  eventClosed: 'Registro concluido',
  statusEmpty: 'Aguardando registros...',
  statusItem: (index: number) => `Refeicao ${index + 1}`,
  statusReceived: '✓ Registrado',
  statusPending: 'Pendente',
  statusRefresh: 'Atualizar registros',
  statusDone: 'Fechar',
  tabLabel: 'Calorias',
  tabTitle: 'Calorias',
  addressLine: '📍 Porcao confirmada',
  autoRefresh: 'Atualizacao automatica a cada 5 segundos',
} as const;
