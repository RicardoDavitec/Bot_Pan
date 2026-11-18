import { ForbiddenException } from '@nestjs/common';
import { SamuChatService } from './samu-chat.service';
import { FAIL_CLOSED_SAMU_CAPABILITIES } from './samu-capabilities.types';

describe('SamuChatService (I4.P2)', () => {
  it('403 se chat fail-closed', async () => {
    const svc = new SamuChatService(
      {} as never,
      {} as never,
      { getCapabilities: async () => FAIL_CLOSED_SAMU_CAPABILITIES } as never,
      { require: async () => undefined } as never,
    );
    await expect(svc.list('u1', 'att-1')).rejects.toBeInstanceOf(ForbiddenException);
  });
});
