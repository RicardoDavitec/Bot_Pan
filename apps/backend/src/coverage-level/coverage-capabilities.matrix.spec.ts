import { resolveCapabilities, matrixForLevel } from './coverage-capabilities.matrix';

describe('coverage capabilities matrix (F2.S140.P1)', () => {
  it('N1: so panico+camuflagem+portal.minimal', () => {
    const caps = resolveCapabilities(1, true);
    expect(caps).toEqual({
      panic: true,
      camouflage: true,
      chat: false,
      health: false,
      portal: { minimal: true, activeManagement: false, full: false },
      samu: false,
    });
  });

  it('N2: +chat +portal.activeManagement; portal.full e health off', () => {
    const caps = resolveCapabilities(2, true);
    expect(caps.chat).toBe(true);
    expect(caps.health).toBe(false);
    expect(caps.portal.activeManagement).toBe(true);
    expect(caps.portal.full).toBe(false);
    expect(caps.samu).toBe(false);
  });

  it('N3: +health +portal.full; samu off mesmo com SAMU on', () => {
    const caps = resolveCapabilities(3, true);
    expect(caps.health).toBe(true);
    expect(caps.portal.full).toBe(true);
    expect(caps.samu).toBe(false);
  });

  it('N4: samu so com integrationEnabled', () => {
    expect(resolveCapabilities(4, true).samu).toBe(true);
    expect(resolveCapabilities(4, false).samu).toBe(false);
    expect(matrixForLevel(4).samuLocal).toBe(true);
  });
});
