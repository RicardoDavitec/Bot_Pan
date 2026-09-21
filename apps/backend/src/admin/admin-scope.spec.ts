import {
  canActorManageCaregivers,
  canActorManageTitular,
  getAdminBranch,
} from './admin-scope';

describe('admin-scope (CO1.P2)', () => {
  it('operador pânico edita só titular PANIC', () => {
    const actor = { role: 'ADMIN', service: 'PANIC', supportOnly: false };
    expect(getAdminBranch(actor)).toBe('PANIC');
    expect(canActorManageTitular(actor, { role: 'USER', service: 'PANIC' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'HEALTH' })).toBe(false);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'BOTH' })).toBe(false);
  });

  it('operador saúde edita HEALTH e não PANIC-only', () => {
    const actor = { role: 'ADMIN', service: 'HEALTH', supportOnly: false };
    expect(canActorManageTitular(actor, { role: 'USER', service: 'HEALTH' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'PANIC' })).toBe(false);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'BOTH' })).toBe(false);
  });

  it('operador both edita todos os titulares USER', () => {
    const actor = { role: 'ADMIN', service: 'BOTH', supportOnly: false };
    expect(canActorManageTitular(actor, { role: 'USER', service: 'PANIC' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'HEALTH' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'USER', service: 'BOTH' })).toBe(true);
  });

  it('cuidadores só operador saúde/both/master', () => {
    expect(canActorManageCaregivers({ role: 'ADMIN_MASTER' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'ADMIN', service: 'HEALTH' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'ADMIN', service: 'BOTH' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'ADMIN', service: 'PANIC' })).toBe(false);
  });
});
