import { deriveContactDelivery, type DeliveryLog } from './notification-delivery.util';
import { PanicEventsService } from './panic-events.service';

const contact = { contactId: 'link1', contactUserId: 'irma' };
const log = (over: Partial<DeliveryLog>): DeliveryLog => ({
  targetUserId: 'irma',
  targetContactId: null,
  attemptType: 'EXPO_RESPONSE',
  success: true,
  error: null,
  ...over,
});

describe('S2.P2 — entrega derivada dos logs (SUG-026)', () => {
  it('contato sem telefone válido e sem push: FAILED com sms_no_valid_phone', () => {
    const r = deriveContactDelivery(
      [log({ targetContactId: 'link1', attemptType: 'SMS_IMMEDIATE', success: false, error: 'sms_no_valid_phone' })],
      contact,
      null,
    );
    expect(r).toEqual({ channels: { sms: false, push: false }, deliveryStatus: 'FAILED', failureReason: 'sms_no_valid_phone' });
  });

  it('sem DeviceToken mas SMS ok: DELIVERED via sms', () => {
    const r = deriveContactDelivery(
      [
        log({ targetContactId: 'link1', attemptType: 'TOKEN_LOOKUP', success: false, error: 'contact_user_without_device_token' }),
        log({ targetContactId: 'link1', attemptType: 'SMS_IMMEDIATE', success: true }),
      ],
      contact,
      null,
    );
    expect(r.deliveryStatus).toBe('DELIVERED');
    expect(r.channels).toEqual({ sms: true, push: false });
  });

  it('gateway SMS fora e sem token: FAILED', () => {
    const r = deriveContactDelivery(
      [
        log({ targetContactId: 'link1', attemptType: 'TOKEN_LOOKUP', success: false, error: 'contact_user_without_device_token' }),
        log({ targetContactId: 'link1', attemptType: 'SMS_IMMEDIATE', success: false, error: 'sms_send_failed' }),
      ],
      contact,
      null,
    );
    expect(r.deliveryStatus).toBe('FAILED');
  });

  it('push aceito (log por targetUserId): DELIVERED; recibo com erro não conta', () => {
    expect(deriveContactDelivery([log({})], contact, null).deliveryStatus).toBe('DELIVERED');
    expect(
      deriveContactDelivery([log({ success: false, error: 'DeviceNotRegistered' })], contact, null).deliveryStatus,
    ).toBe('FAILED');
  });

  it('sem nenhum log ainda: PENDING; leitura confirmada prova entrega', () => {
    expect(deriveContactDelivery([], contact, null).deliveryStatus).toBe('PENDING');
    expect(deriveContactDelivery([], contact, new Date()).deliveryStatus).toBe('DELIVERED');
  });

  it('logs de outro contato não contaminam', () => {
    const r = deriveContactDelivery([log({ targetUserId: 'primo' })], contact, null);
    expect(r.deliveryStatus).toBe('PENDING');
  });
});

describe('S2.P2 — getNotificationStatus sem literal received:true', () => {
  it('received reflete a entrega real e devolve a resposta do contato', async () => {
    const prisma = {
      panicEvent: { findFirst: jest.fn().mockResolvedValue({ id: 'ev1', userId: 'titular' }) },
      emergencyContact: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'link1', displayName: null, contactUserId: 'irma', contactUser: { name: 'Irma' } },
          { id: 'link2', displayName: 'Primo', contactUserId: 'primo', contactUser: { name: 'P' } },
        ]),
      },
      panicEventReadReceipt: { findMany: jest.fn().mockResolvedValue([]) },
      panicNotificationLog: {
        findMany: jest.fn().mockResolvedValue([
          log({}),
          log({ targetUserId: 'primo', targetContactId: 'link2', attemptType: 'SMS_IMMEDIATE', success: false, error: 'sms_send_failed' }),
        ]),
      },
      panicEventAcknowledge: { findMany: jest.fn().mockResolvedValue([{ contactUserId: 'irma', status: 'ACKNOWLEDGED' }]) },
    };
    const service = new PanicEventsService(prisma as never, {} as never, {} as never, {} as never, {} as never);
    const [irma, primo] = await service.getNotificationStatus('titular', 'ev1');
    expect(irma).toMatchObject({ received: true, deliveryStatus: 'DELIVERED', answer: 'ACKNOWLEDGED' });
    expect(primo).toMatchObject({ received: false, deliveryStatus: 'FAILED', failureReason: 'sms_send_failed', answer: null });
  });
});
