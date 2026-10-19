import { readFileSync } from 'fs';
import { join } from 'path';
import { approvalTrail, initialAccountStatus } from './account-approval';

const operador = { role: 'OPERADOR', service: 'PANIC' };

describe('S3.P2 — conta nasce PENDING; ACTIVE so por staff (SUG-007)', () => {
  it('cadastro assistido por staff nasce ACTIVE', () => {
    expect(initialAccountStatus('ASSISTED_PANEL', operador)).toBe('ACTIVE');
  });

  it.each(['OPEN_APP', 'SELF_REGISTERED'] as const)('origem %s sem pedido explicito nasce PENDING', (source) => {
    expect(initialAccountStatus(source, operador)).toBe('PENDING');
  });

  it('sem ator staff nunca nasce ACTIVE, mesmo pedindo', () => {
    expect(initialAccountStatus('ASSISTED_PANEL', undefined, 'ACTIVE')).toBe('PENDING');
    expect(initialAccountStatus('ASSISTED_PANEL', { role: 'TITULAR' }, 'ACTIVE')).toBe('PENDING');
  });

  it('aprovacao grava quem e quando; recusa grava motivo', () => {
    const before = Date.now();
    const ok = approvalTrail('ACTIVE', 'PENDING', 'op1');
    expect(ok.approvedById).toBe('op1');
    expect(ok.approvedAt!.getTime()).toBeGreaterThanOrEqual(before);
    expect(approvalTrail('REJECTED', 'PENDING', 'op1', ' sem vinculo municipal ')).toEqual({
      rejectedReason: 'sem vinculo municipal',
    });
    expect(approvalTrail('ACTIVE', 'ACTIVE', 'op1')).toEqual({});
  });

  it('banco: default PENDING no schema', () => {
    const schema = readFileSync(join(__dirname, '..', '..', 'prisma', 'schema.prisma'), 'utf8');
    expect(schema).toMatch(/accountStatus\s+AccountStatus\s+@default\(PENDING\)/);
  });

  it('rota publica nao confia em registrationSource para ativar', () => {
    const source = readFileSync(join(__dirname, '..', 'auth', 'auth.service.ts'), 'utf8');
    expect(source).toContain('const startsActive = this.publicSignupStartsActive(role, service);');
    expect(source).toContain('autoApproveContactSignup');
  });
});
