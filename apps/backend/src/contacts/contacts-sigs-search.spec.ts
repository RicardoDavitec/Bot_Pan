import {
  ContactsSigsSearchService,
  maskCpf,
  SIGS_CONTACT_SEARCH_TIMEOUT_MS,
  SIGS_CONTAINS_MIN_BUDGET_MS,
} from './contacts-sigs-search.service';
import { ContactsService } from './contacts.service';

/** S0.P5 (SUG-036): flag persistida, timeout 2500 ms, circuit breaker, retorno minimizado, log SIGS. */

function setupSigs(results: { ok: boolean; status?: number; data?: unknown }[] = []) {
  const queue = [...results];
  const samuApi = {
    fetchJson: jest.fn().mockImplementation(() => Promise.resolve(queue.shift() ?? { ok: true, status: 200, data: { items: [] } })),
  };
  return { service: new ContactsSigsSearchService(samuApi as never), samuApi };
}

const sigsRow = (nome: string, cpf?: string) => ({ displayName: nome, cpf: cpf ?? null });

describe('ContactsSigsSearchService (S0.P5)', () => {
  it('maskCpf: só os dígitos verificadores; inválido/ausente = null', () => {
    expect(maskCpf('123.456.789-09')).toBe('***.***.***-09');
    expect(maskCpf('12345678909')).toBe('***.***.***-09');
    expect(maskCpf('123')).toBeNull();
    expect(maskCpf(null)).toBeNull();
    expect(maskCpf(undefined)).toBeNull();
  });

  it('busca por nome com timeout de 2500 ms e retorno minimizado (nome + CPF mascarado)', async () => {
    const { service, samuApi } = setupSigs([
      { ok: true, status: 200, data: { items: [sigsRow('JOSÉ DA SILVA', '12345678909'), sigsRow('MARIA SEM CPF')] } },
    ]);
    const out = await service.searchByName('jose silva');
    expect(samuApi.fetchJson).toHaveBeenCalledTimes(1);
    expect(samuApi.fetchJson).toHaveBeenCalledWith(
      expect.stringMatching(/type=nome.*op=starts/),
      undefined,
      SIGS_CONTACT_SEARCH_TIMEOUT_MS,
    );
    expect(SIGS_CONTACT_SEARCH_TIMEOUT_MS).toBe(2500);
    expect(out).toEqual([
      { source: 'SIGS', name: 'JOSÉ DA SILVA', cpfMasked: '***.***.***-09' },
      { source: 'SIGS', name: 'MARIA SEM CPF', cpfMasked: null },
    ]);
  });

  it('falha devolve null (vale a busca local) e 3 falhas seguidas abrem o circuito por 5 min', async () => {
    const { service, samuApi } = setupSigs([
      { ok: false, status: 500 },
      { ok: false, status: 408 },
      { ok: false, status: 503 },
    ]);
    expect(await service.searchByName('maria souza')).toBeNull();
    expect(await service.searchByName('maria souza')).toBeNull();
    expect(await service.searchByName('maria souza')).toBeNull();
    expect(service.breakerOpen()).toBe(true);
    // Circuito aberto: nem chama o SAMU
    expect(await service.searchByName('maria souza')).toBeNull();
    expect(samuApi.fetchJson).toHaveBeenCalledTimes(3);
  });

  it('sucesso zera as falhas (circuito fecha)', async () => {
    const { service } = setupSigs([
      { ok: false, status: 500 },
      { ok: true, status: 200, data: { items: [sigsRow('B')] } },
      { ok: false, status: 500 },
      { ok: false, status: 500 },
    ]);
    await service.searchByName('a');
    await service.searchByName('b'); // sucesso: zera
    await service.searchByName('c');
    await service.searchByName('d');
    expect(service.breakerOpen()).toBe(false);
  });

  it('starts vazio: tenta contains com o orçamento restante e usa o resultado', async () => {
    const { service, samuApi } = setupSigs([
      { ok: true, status: 200, data: { items: [sigsRow('ANA MARIA SOUZA', '12345678909')] } },
    ]);
    let now = 1_000;
    service.clock = () => now;
    samuApi.fetchJson.mockImplementationOnce(() => {
      now += 200; // starts levou 200 ms
      return Promise.resolve({ ok: true, status: 200, data: { items: [] } });
    });
    const out = await service.searchByName('maria souza');
    expect(samuApi.fetchJson).toHaveBeenCalledTimes(2);
    expect(samuApi.fetchJson).toHaveBeenLastCalledWith(
      expect.stringMatching(/op=contains/),
      undefined,
      SIGS_CONTACT_SEARCH_TIMEOUT_MS - 200,
    );
    expect(out).toEqual([{ source: 'SIGS', name: 'ANA MARIA SOUZA', cpfMasked: '***.***.***-09' }]);
  });

  it('timeout do contains não conta falha no breaker: devolve vazio, não null', async () => {
    const { service } = setupSigs([
      { ok: true, status: 200, data: { items: [] } },
      { ok: false, status: 408 },
      { ok: true, status: 200, data: { items: [] } },
      { ok: false, status: 408 },
      { ok: true, status: 200, data: { items: [] } },
      { ok: false, status: 408 },
    ]);
    expect(await service.searchByName('nome raro')).toEqual([]);
    expect(await service.searchByName('nome raro')).toEqual([]);
    expect(await service.searchByName('nome raro')).toEqual([]);
    expect(service.breakerOpen()).toBe(false);
  });

  it('sem orçamento para o contains (starts lento): só o starts e devolve vazio', async () => {
    const { service, samuApi } = setupSigs();
    let now = 0;
    service.clock = () => now;
    samuApi.fetchJson.mockImplementationOnce(() => {
      now += SIGS_CONTACT_SEARCH_TIMEOUT_MS - SIGS_CONTAINS_MIN_BUDGET_MS + 1;
      return Promise.resolve({ ok: true, status: 200, data: { items: [] } });
    });
    expect(await service.searchByName('maria souza')).toEqual([]);
    expect(samuApi.fetchJson).toHaveBeenCalledTimes(1);
  });
});

describe('ContactsService.search com fallback SIGS (S0.P5)', () => {
  function setupContacts(opts: { sigsSearchEnabled: boolean; sigsResults?: unknown }) {
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ name: 'Titular', role: 'TITULAR', sigsSearchEnabled: opts.sigsSearchEnabled }),
        findFirst: jest.fn(),
      },
      contactSearchLog: { count: jest.fn().mockResolvedValue(0), create: jest.fn().mockResolvedValue({}) },
      auditLog: { create: jest.fn().mockResolvedValue({}) },
      $queryRaw: jest.fn().mockResolvedValue([]), // base local não acha nada
    };
    const sigsSearch = { searchByName: jest.fn().mockResolvedValue(opts.sigsResults ?? []) };
    return {
      service: new ContactsService(prisma as never, {} as never, sigsSearch as never),
      prisma,
      sigsSearch,
    };
  }

  it('checkbox desligado: não chama o SIGS e log sai LOCAL', async () => {
    const { service, prisma, sigsSearch } = setupContacts({ sigsSearchEnabled: false });
    await service.search('t1', 'maria souza');
    expect(sigsSearch.searchByName).not.toHaveBeenCalled();
    expect(prisma.contactSearchLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ source: 'LOCAL' }),
    });
  });

  it('checkbox ligado e base vazia: chama o SIGS, devolve candidatos e log sai SIGS', async () => {
    const sigsResults = [{ source: 'SIGS', name: 'MARIA SOUZA', cpfMasked: '***.***.***-09' }];
    const { service, prisma, sigsSearch } = setupContacts({ sigsSearchEnabled: true, sigsResults });
    const out = await service.search('t1', 'maria souza');
    expect(sigsSearch.searchByName).toHaveBeenCalledWith('maria souza');
    expect(out).toEqual(sigsResults);
    expect(prisma.contactSearchLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ source: 'SIGS', resultCount: 1 }),
    });
  });

  it('SIGS indisponível (null): resposta vazia e log SIGS com 0 (audita a indisponibilidade)', async () => {
    const { service, prisma } = setupContacts({ sigsSearchEnabled: true, sigsResults: null });
    await expect(service.search('t1', 'maria souza')).resolves.toEqual([]);
    expect(prisma.contactSearchLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ source: 'SIGS', resultCount: 0 }),
    });
  });

  it('base local com resultado não cai no SIGS mesmo com checkbox ligado', async () => {
    const { service, prisma, sigsSearch } = setupContacts({ sigsSearchEnabled: true });
    prisma.$queryRaw.mockResolvedValueOnce([{ id: 'u-9', name: 'Maria Souza', city: 'Franca' }]);
    const out = await service.search('t1', 'maria souza');
    expect(sigsSearch.searchByName).not.toHaveBeenCalled();
    expect(out).toEqual([{ id: 'u-9', name: 'Maria Souza', city: 'Franca' }]);
  });
});
