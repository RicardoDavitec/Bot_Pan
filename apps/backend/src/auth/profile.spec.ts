import {
  canBeContact,
  canTriggerOwnAlert,
  contactForRole,
  hasHealth,
  hasPanic,
  isStaff,
  serviceForRole,
  type ProfileUser,
} from './profile';

type Row = {
  label: string;
  user: ProfileUser;
  panic: boolean;
  health: boolean;
  ownAlert: boolean;
  contact: boolean;
  staff: boolean;
};

/** Matriz «Perfis alvo» do plano PF (anexo PF0 § Módulo de perfil). */
const MATRIX: Row[] = [
  { label: 'titular pânico', user: { role: 'TITULAR', service: 'PANIC', contact: false, accountStatus: 'ACTIVE' }, panic: true, health: false, ownAlert: true, contact: false, staff: false },
  { label: 'titular saúde', user: { role: 'TITULAR', service: 'HEALTH', contact: false, accountStatus: 'ACTIVE' }, panic: false, health: true, ownAlert: true, contact: false, staff: false },
  { label: 'titular ambos + contato', user: { role: 'TITULAR', service: 'BOTH', contact: true, accountStatus: 'ACTIVE' }, panic: true, health: true, ownAlert: true, contact: true, staff: false },
  { label: 'titular pendente (S1.P6)', user: { role: 'TITULAR', service: 'PANIC', contact: false, accountStatus: 'PENDING' }, panic: true, health: false, ownAlert: false, contact: false, staff: false },
  { label: 'titular inativo (S1.P6)', user: { role: 'TITULAR', service: 'PANIC', contact: false, accountStatus: 'INACTIVE' }, panic: true, health: false, ownAlert: false, contact: false, staff: false },
  { label: 'titular sem status selecionado (S1.P6)', user: { role: 'TITULAR', service: 'PANIC', contact: false }, panic: true, health: false, ownAlert: false, contact: false, staff: false },
  { label: 'contato', user: { role: 'CONTATO', service: null, contact: true }, panic: false, health: false, ownAlert: false, contact: true, staff: false },
  { label: 'contato sem flag (legado)', user: { role: 'CONTATO', service: null, contact: false }, panic: false, health: false, ownAlert: false, contact: true, staff: false },
  { label: 'cuidador + contato', user: { role: 'CUIDADOR', service: null, contact: true }, panic: false, health: false, ownAlert: false, contact: true, staff: false },
  { label: 'operador pânico', user: { role: 'OPERADOR', service: 'PANIC', contact: false }, panic: true, health: false, ownAlert: false, contact: false, staff: true },
  { label: 'operador saúde', user: { role: 'OPERADOR', service: 'HEALTH', contact: false }, panic: false, health: true, ownAlert: false, contact: false, staff: true },
  { label: 'master', user: { role: 'ADMIN_MASTER', service: null, contact: false }, panic: false, health: false, ownAlert: false, contact: false, staff: true },
  { label: 'cuidador com service indevido', user: { role: 'CUIDADOR', service: 'HEALTH', contact: false }, panic: false, health: false, ownAlert: false, contact: false, staff: false },
];

describe('profile (matriz de perfis)', () => {
  it.each(MATRIX)('$label', (row) => {
    expect(hasPanic(row.user)).toBe(row.panic);
    expect(hasHealth(row.user)).toBe(row.health);
    expect(canTriggerOwnAlert(row.user)).toBe(row.ownAlert);
    expect(canBeContact(row.user)).toBe(row.contact);
    expect(isStaff(row.user)).toBe(row.staff);
  });

  it('serviceForRole respeita o CHECK role/service', () => {
    expect(serviceForRole('TITULAR', undefined)).toBe('PANIC');
    expect(serviceForRole('OPERADOR', 'BOTH')).toBe('BOTH');
    expect(serviceForRole('CONTATO', 'HEALTH')).toBeNull();
    expect(serviceForRole('CUIDADOR', 'PANIC')).toBeNull();
    expect(serviceForRole('ADMIN_MASTER', 'PANIC')).toBeNull();
  });

  it('contactForRole: CONTATO sempre true; demais seguem o valor', () => {
    expect(contactForRole('CONTATO', false)).toBe(true);
    expect(contactForRole('TITULAR', undefined)).toBe(false);
    expect(contactForRole('CUIDADOR', true)).toBe(true);
  });
});
