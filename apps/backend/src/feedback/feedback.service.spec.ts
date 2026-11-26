import { FeedbackService } from './feedback.service';

describe('FeedbackService (F1.S1.P14)', () => {
  it('grava a mensagem e omite contato vazio', async () => {
    const create = jest.fn(async () => ({ id: '1' }));
    const prisma = { manualFeedback: { create } };
    const service = new FeedbackService(prisma as never);
    await service.create({ kind: 'correcao', message: '  O botão está com o nome errado.  ', contact: '  ' });
    expect(create).toHaveBeenCalledWith({
      data: { kind: 'correcao', message: 'O botão está com o nome errado.', contact: null },
      select: { id: true },
    });
  });
});
