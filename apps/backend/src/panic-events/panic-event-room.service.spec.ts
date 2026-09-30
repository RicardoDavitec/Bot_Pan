import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PanicEventRoomService } from './panic-event-room.service';
import { canWriteRoom, orderedPair } from './panic-event-room.rules';

describe('sala do evento', () => {
  it('ordena o par e recusa escrita encerrada', () => {
    expect(orderedPair('b', 'a')).toEqual(['a', 'b']);
    expect(canWriteRoom('OPEN')).toBe(true);
    expect(canWriteRoom('ACKNOWLEDGED')).toBe(true);
    expect(canWriteRoom('CLOSED')).toBe(false);
  });

  it('recusa estranho e escrita em evento encerrado; par nao chama o SAMU', async () => {
    const messages: Array<Record<string, unknown>> = [];
    const participants = [
      { panicEventId: 'ev', userId: 'titular', role: 'TITULAR', user: { id: 'titular', name: 'Titular' } },
      { panicEventId: 'ev', userId: 'contato', role: 'CONTACT', user: { id: 'contato', name: 'Contato' } },
    ];
    const prisma = {
      panicEventParticipant: {
        count: jest.fn().mockResolvedValue(2),
        findUnique: jest.fn(async ({ where }: { where: { panicEventId_userId: { userId: string } } }) => {
          return participants.find((row) => row.userId === where.panicEventId_userId.userId) ?? null;
        }),
        findMany: jest.fn().mockResolvedValue(participants),
        create: jest.fn(),
        createMany: jest.fn(),
      },
      panicEvent: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'ev',
          userId: 'titular',
          status: 'CLOSED',
          samuAttendanceId: 'att',
        }),
        findMany: jest.fn(),
      },
      user: {
        findUnique: jest.fn(async ({ where }: { where: { id: string } }) => {
          if (where.id === 'estranho') return { id: 'estranho', name: 'Estranho', role: 'TITULAR', accountStatus: 'ACTIVE' };
          if (where.id === 'titular') return { id: 'titular', name: 'Titular', role: 'TITULAR', accountStatus: 'ACTIVE' };
          return null;
        }),
      },
      panicEventRoomMessage: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          messages.push(data);
          return { id: 'm1', createdAt: new Date(), ...data };
        }),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
      },
      emergencyContact: { findMany: jest.fn().mockResolvedValue([]) },
      caregiverHealthUser: { findMany: jest.fn().mockResolvedValue([]) },
      caregiverProfile: { findUnique: jest.fn().mockResolvedValue(null) },
    };
    const samuChat = {
      post: jest.fn().mockResolvedValue({ id: 'samu-1', body: 'sala comum', createdAt: new Date().toISOString(), authorKind: 'USER', authorLabel: 'Titular' }),
      list: jest.fn().mockResolvedValue([]),
    };
    const capabilities = { getCapabilities: jest.fn().mockResolvedValue({ features: { chat: true } }) };
    const service = new PanicEventRoomService(prisma as never, capabilities as never, samuChat as never);

    await expect(service.postGroup('estranho', 'ev', 'oi')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.postGroup('titular', 'ev', 'oi')).rejects.toBeInstanceOf(BadRequestException);

    prisma.panicEvent.findUnique.mockResolvedValue({
      id: 'ev',
      userId: 'titular',
      status: 'OPEN',
      samuAttendanceId: 'att',
    });
    await service.postPair('titular', 'ev', 'contato', 'so nos dois');
    expect(samuChat.post).not.toHaveBeenCalled();
    expect(messages[0]).toMatchObject({ channel: 'PAIR', pairLowUserId: 'contato', pairHighUserId: 'titular' });

    await service.postGroup('titular', 'ev', 'sala comum');
    expect(samuChat.post).toHaveBeenCalledTimes(1);
  });
});
