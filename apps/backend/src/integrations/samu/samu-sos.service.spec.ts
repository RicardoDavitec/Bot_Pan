import { ForbiddenException } from '@nestjs/common';
import { SamuSosService } from './samu-sos.service';
import { FAIL_CLOSED_SAMU_CAPABILITIES } from './samu-capabilities.types';

describe('SamuSosService (I4.P1)', () => {
  it('403 se capabilities fail-closed', async () => {
    const svc = new SamuSosService(
      {} as never,
      {} as never,
      { getCapabilities: async () => FAIL_CLOSED_SAMU_CAPABILITIES } as never,
      { require: async () => undefined } as never,
    );
    await expect(svc.requestSos('u1', {})).rejects.toBeInstanceOf(ForbiddenException);
  });
});
