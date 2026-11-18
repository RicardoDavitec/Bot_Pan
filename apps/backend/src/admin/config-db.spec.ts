import { ConfigAdminService, changedSettings } from './config.service';
import { DEFAULT_APP_SETTINGS } from './app-settings.types';

type Row = { key: string; value: unknown };

function prismaWith(rows: Row[]) {
  const store = new Map(rows.map((r) => [r.key, r.value]));
  const prisma = {
    appSetting: {
      findMany: jest.fn(async () => [...store.entries()].map(([key, value]) => ({ key, value }))),
      createMany: jest.fn(async ({ data }: { data: Row[] }) => {
        data.forEach((r) => store.has(r.key) || store.set(r.key, r.value));
        return { count: data.length };
      }),
      upsert: jest.fn(async ({ where, update }: { where: { key: string }; update: { value: unknown } }) => {
        store.set(where.key, update.value);
        return {};
      }),
    },
    auditLog: { create: jest.fn(async () => ({})) },
    userPanelPreference: {
      findUnique: jest.fn(async () => null),
      upsert: jest.fn(async ({ create }: { create: Record<string, unknown> }) => create),
    },
    $transaction: jest.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
  };
  return { prisma, store };
}

describe('S4.P10 — configuracoes do painel no banco', () => {
  it('banco vazio: semeia todas as chaves e passa a ler do banco', async () => {
    const { prisma, store } = prismaWith([]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    expect(store.size).toBe(Object.keys(DEFAULT_APP_SETTINGS).length);
    expect(service.read().operatorCloseInactivityMinutes).toBe(120);
  });

  it('valor gravado no banco prevalece sobre o padrao (sobrevive a rebuild) e chave nova e completada', async () => {
    const { prisma, store } = prismaWith([{ key: 'panicEscalationSlaSeconds', value: 45 }]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    expect(service.read().panicEscalationSlaSeconds).toBe(45);
    expect(store.get('panicEscalationSlaSeconds')).toBe(45);
    expect(store.get('operatorCloseInactivityMinutes')).toBe(120);
    expect(store.size).toBe(Object.keys(DEFAULT_APP_SETTINGS).length);
  });

  it('gravar so altera as chaves mudadas, registra autor e audita de/para', async () => {
    const { prisma, store } = prismaWith([]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    await service.write({ panicEscalationSlaSeconds: 60, passwordMinLength: 8 }, 'op-1');
    expect(prisma.appSetting.upsert).toHaveBeenCalledTimes(1);
    expect(prisma.appSetting.upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { key: 'panicEscalationSlaSeconds' } }));
    expect(store.get('panicEscalationSlaSeconds')).toBe(60);
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'op-1',
        action: 'app_settings_updated',
        metadata: { panicEscalationSlaSeconds: { from: 90, to: 60 } },
      }),
    });
  });

  it('senha do chip em branco nao apaga a anterior e a auditoria nao grava o segredo', async () => {
    const { prisma } = prismaWith([]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    await service.write({ smsDevicePassword: 'segredo-do-chip' }, 'op-1');
    expect(service.read().smsDevicePassword).toBe('segredo-do-chip');
    expect(service.readForPanel().smsDevicePassword).toBe('');
    expect(service.readForPanel().smsDevicePasswordSet).toBe(true);
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        metadata: { smsDevicePassword: { from: null, to: '[definida]' } },
      }),
    });
    prisma.auditLog.create.mockClear();
    await service.write({ smsDevicePassword: '   ' }, 'op-1');
    expect(service.read().smsDevicePassword).toBe('segredo-do-chip');
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('snap pago fica desligado sem GOOGLE_ROADS_API_ENABLED, mesmo salvo ligado', async () => {
    delete process.env.GOOGLE_ROADS_API_ENABLED;
    const { prisma } = prismaWith([{ key: 'gpsSnapToRoadsEnabled', value: true }]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    expect(service.read().gpsSnapToRoadsEnabled).toBe(false);
  });

  it('falha do banco mantem a ultima configuracao carregada', async () => {
    const { prisma } = prismaWith([{ key: 'panicEscalationSlaSeconds', value: 45 }]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    prisma.appSetting.findMany.mockRejectedValueOnce(new Error('db down'));
    await service.reload(false);
    expect(service.read().panicEscalationSlaSeconds).toBe(45);
  });

  it('writeCoverageLevel upserta a chave e sobrevive a reload', async () => {
    const { prisma, store } = prismaWith([]);
    const service = new ConfigAdminService(prisma as never);
    await service.reload(true);
    expect(service.read().coverageLevel).toBe(4);
    await service.writeCoverageLevel(2, 'admin-1');
    expect(prisma.appSetting.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { key: 'coverageLevel' },
        create: expect.objectContaining({ key: 'coverageLevel', value: 2 }),
        update: expect.objectContaining({ value: 2 }),
      }),
    );
    expect(store.get('coverageLevel')).toBe(2);
    expect(service.read().coverageLevel).toBe(2);
    await service.reload(false);
    expect(service.read().coverageLevel).toBe(2);
  });

  it('preferencia de alarme do operador vem do banco com padrao ligado', async () => {
    const { prisma } = prismaWith([]);
    const service = new ConfigAdminService(prisma as never);
    await expect(service.panelPreference('op-1')).resolves.toEqual({ alarmSoundEnabled: true, alarmVisualEnabled: true });
    await expect(service.savePanelPreference('op-1', { alarmSoundEnabled: false })).resolves.toEqual({
      alarmSoundEnabled: false,
      alarmVisualEnabled: true,
    });
  });

  it('changedSettings lista so o que mudou', () => {
    expect(changedSettings({ a: 1, b: 2 } as never, { a: 1, b: 3 } as never)).toEqual({ b: { from: 2, to: 3 } });
  });
});
