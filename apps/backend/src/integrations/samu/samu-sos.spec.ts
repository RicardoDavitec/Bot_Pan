import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { SamuSosService } from './samu-sos.service';
import { resolveBotPanSosAuthorKind, resolveSosEventType, parseSamuSosResponse, clampEventTypeToService } from './samu-sos';

describe('samu-sos (I4.P1)', () => {
  it('mapeia papel Bot_Pan para autor do SOS', () => {
    expect(resolveBotPanSosAuthorKind({ role: 'TITULAR' })).toBe('USER');
    expect(resolveBotPanSosAuthorKind({ role: 'CUIDADOR' })).toBe('CONTACT');
    expect(resolveBotPanSosAuthorKind({ role: 'CONTATO' })).toBe('CONTACT');
    expect(resolveBotPanSosAuthorKind({ role: 'OPERADOR' })).toBe('OPERATOR');
    expect(resolveBotPanSosAuthorKind({ role: 'ADMIN_MASTER' })).toBe('OPERATOR');
    expect(resolveBotPanSosAuthorKind({ role: 'TITULAR', onBehalfOfOther: true })).toBe('CONTACT');
  });

  it('normaliza tipo e payload SAMU', () => {
    expect(resolveSosEventType('saude')).toBe('HEALTH');
    expect(resolveSosEventType(undefined)).toBe('PANIC');
    expect(parseSamuSosResponse({ attendanceId: 'a1', protocolCode: '26091700011' })).toEqual({
      attendanceId: 'a1',
      protocolCode: '26091700011',
      reusedEventId: null,
    });
    expect(parseSamuSosResponse({})).toBeNull();
  });

  it('RF3/RF5: cadastro manda no eventType', () => {
    expect(clampEventTypeToService('PANIC', 'HEALTH')).toBe('PANIC');
    expect(clampEventTypeToService('HEALTH', 'PANIC')).toBe('HEALTH');
    expect(clampEventTypeToService('BOTH', 'HEALTH')).toBe('HEALTH');
    expect(clampEventTypeToService('BOTH', 'PANIC')).toBe('PANIC');
  });
});


type U = { id: string; name: string; role: string; accountStatus: string; service: string | null; cpf: string; phone: null };
const u = (id: string, role: string, service: string | null): U => ({ id, name: id, role, accountStatus: 'ACTIVE', service, cpf: id, phone: null });

function sosFixture(
  users: U[],
  contactLinks: Array<{ userId: string; contactUserId: string; status: string }>,
  caregiverLinks: Array<{ caregiverUserId: string; healthUserId: string }> = [],
) {
  const byId = new Map(users.map((x) => [x.id, x]));
  const sent: Array<Record<string, unknown>> = [];
  const prisma = {
    user: { findUnique: jest.fn(async ({ where }: { where: { id: string } }) => byId.get(where.id) ?? null) },
    emergencyContact: {
      findMany: jest.fn(async ({ where }: { where: { contactUserId: string; status: string; userId?: string } }) =>
        contactLinks
          .filter((l) => l.contactUserId === where.contactUserId && l.status === where.status)
          .filter((l) => !where.userId || l.userId === where.userId)
          .map((l) => ({ user: byId.get(l.userId) })),
      ),
    },
    caregiverHealthUser: {
      findMany: jest.fn(async ({ where }: { where: { caregiverProfile: { userId: string }; healthUserId?: string } }) =>
        caregiverLinks
          .filter((l) => l.caregiverUserId === where.caregiverProfile.userId)
          .filter((l) => !where.healthUserId || l.healthUserId === where.healthUserId)
          .map((l) => ({ healthUser: byId.get(l.healthUserId) })),
      ),
    },
  };
  const samuApi = {
    fetchJson: jest.fn(async (_path: string, init: { body: string }) => {
      sent.push(JSON.parse(init.body));
      return { ok: true, status: 200, data: { attendanceId: 'att', protocolCode: 'P1' } };
    }),
  };
  const caps = {
    getCapabilities: jest.fn().mockResolvedValue({
      features: { sos: true },
      panic: { enabled: true },
      health: { enabled: true },
    }),
  };
  const service = new SamuSosService(prisma as never, samuApi as never, caps as never);
  return { service, sent };
}

describe('PF1.P5 — SOS com paciente explícito e authorKind', () => {
  const ta = u('ta', 'TITULAR', 'PANIC');
  const tb = u('tb', 'TITULAR', 'HEALTH');
  const tc = u('tc', 'TITULAR', 'BOTH');
  const contato = u('contato', 'CONTATO', null);
  const cuidador = u('cuidador', 'CUIDADOR', null);

  it('titular puro: paciente = ele mesmo, USER', async () => {
    const { service, sent } = sosFixture([ta], []);
    await service.requestSos('ta', {});
    expect(sent[0]).toMatchObject({ botPanUserId: 'ta', authorKind: 'USER', patientName: 'ta' });
    await expect(service.listPatientOptions('ta')).resolves.toEqual([{ id: 'ta', name: 'ta', service: 'PANIC', self: true }]);
  });

  it('titular-contato: «para mim» = USER; «para titular» = CONTACT', async () => {
    const { service, sent } = sosFixture([ta, tb], [{ userId: 'tb', contactUserId: 'ta', status: 'ATIVO' }]);
    await service.requestSos('ta', {});
    await service.requestSos('ta', { patientBotPanUserId: 'tb' });
    expect(sent[0]).toMatchObject({ authorKind: 'USER', patientName: 'ta' });
    expect(sent[1]).toMatchObject({ authorKind: 'CONTACT', patientName: 'tb', patientService: 'HEALTH', eventType: 'HEALTH' });
    const options = await service.listPatientOptions('ta');
    expect(options.map((o) => [o.id, o.self])).toEqual([['ta', true], ['tb', false]]);
  });

  it('contato de dois titulares: exige escolha; com escolha = CONTACT', async () => {
    const { service, sent } = sosFixture([contato, ta, tb], [
      { userId: 'ta', contactUserId: 'contato', status: 'ATIVO' },
      { userId: 'tb', contactUserId: 'contato', status: 'ATIVO' },
    ]);
    await expect(service.requestSos('contato', {})).rejects.toBeInstanceOf(BadRequestException);
    await service.requestSos('contato', { patientBotPanUserId: 'tb' });
    expect(sent[0]).toMatchObject({ botPanUserId: 'contato', authorKind: 'CONTACT', patientName: 'tb' });
    const options = await service.listPatientOptions('contato');
    expect(options.map((o) => o.id)).toEqual(['ta', 'tb']);
  });

  it('vínculo pendente ou encerrado não autoriza SOS em nome do titular', async () => {
    const { service } = sosFixture([contato, ta], [{ userId: 'ta', contactUserId: 'contato', status: 'PENDENTE' }]);
    await expect(service.requestSos('contato', { patientBotPanUserId: 'ta' })).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.listPatientOptions('contato')).resolves.toEqual([]);
  });

  it('cuidador: titular saúde vinculado, CONTACT e HEALTH', async () => {
    const { service, sent } = sosFixture([cuidador, tc], [], [{ caregiverUserId: 'cuidador', healthUserId: 'tc' }]);
    await service.requestSos('cuidador', {});
    expect(sent[0]).toMatchObject({ authorKind: 'CONTACT', eventType: 'HEALTH', patientName: 'tc' });
  });
});
