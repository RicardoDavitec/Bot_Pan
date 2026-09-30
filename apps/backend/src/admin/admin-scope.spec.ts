import {
  canActorManageCaregivers,
  canActorManageTitular,
  getAdminBranch,
} from './admin-scope';

describe('admin-scope (CO1.P2)', () => {
  it('operador pânico edita só titular PANIC', () => {
    const actor = { role: 'OPERADOR', service: 'PANIC' };
    expect(getAdminBranch(actor)).toBe('PANIC');
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'PANIC' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'HEALTH' })).toBe(false);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'BOTH' })).toBe(false);
  });

  it('operador saúde edita HEALTH e não PANIC-only', () => {
    const actor = { role: 'OPERADOR', service: 'HEALTH' };
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'HEALTH' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'PANIC' })).toBe(false);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'BOTH' })).toBe(false);
  });

  it('operador both edita todos os titulares', () => {
    const actor = { role: 'OPERADOR', service: 'BOTH' };
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'PANIC' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'HEALTH' })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'TITULAR', service: 'BOTH' })).toBe(true);
  });

  it('contato/cuidador sem service: qualquer operador; staff só master', () => {
    const actor = { role: 'OPERADOR', service: 'PANIC' };
    expect(canActorManageTitular(actor, { role: 'CONTATO', service: null })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'CUIDADOR', service: null })).toBe(true);
    expect(canActorManageTitular(actor, { role: 'OPERADOR', service: 'PANIC' })).toBe(false);
  });

  it('cuidadores só operador saúde/both/master', () => {
    expect(canActorManageCaregivers({ role: 'ADMIN_MASTER' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'OPERADOR', service: 'HEALTH' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'OPERADOR', service: 'BOTH' })).toBe(true);
    expect(canActorManageCaregivers({ role: 'OPERADOR', service: 'PANIC' })).toBe(false);
  });
});
