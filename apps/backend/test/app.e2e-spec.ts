/** Hash falso com formato bcrypt (isBcryptHash exige `$2b$NN$` + 53 caracteres). */
function mockFakeHash(value: string): string {
  return `$2b$10$${value.padEnd(53, '.').slice(0, 53)}`;
}
const fakeHash = mockFakeHash;

jest.mock('bcrypt', () => ({
  hash: jest.fn(async (value: string) => mockFakeHash(value)),
  compare: jest.fn(async (value: string, hash: string) => hash === mockFakeHash(value)),
}));

import { INestApplication } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';

type PrismaMock = {
  $queryRaw: jest.Mock;
  user: {
    findUnique: jest.Mock;
    findFirst: jest.Mock;
    create: jest.Mock;
  };
  refreshToken: {
    create: jest.Mock;
    findFirst: jest.Mock;
    deleteMany: jest.Mock;
  };
  contactSearchLog: {
    count: jest.Mock;
    create: jest.Mock;
  };
  contactInvite: {
    findMany: jest.Mock;
  };
  auditLog: {
    create: jest.Mock;
  };
};

describe('Backend e2e', () => {
  let app: INestApplication;
  let baseUrl: string;
  let tokenSeq = 1;

  const prismaMock: PrismaMock = {
    $queryRaw: jest.fn(),
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findFirst: jest.fn(),
      deleteMany: jest.fn(),
    },
    contactSearchLog: {
      count: jest.fn(),
      create: jest.fn(),
    },
    contactInvite: {
      findMany: jest.fn().mockResolvedValue([]),
    },
    auditLog: {
      create: jest.fn().mockResolvedValue({}),
    },
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.NODE_ENV = 'test';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(JwtService)
      .useValue({
        sign: jest.fn(() => `token-${tokenSeq++}`),
        verify: jest.fn(() => ({ sub: 'user-1' })),
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.use(requestIdMiddleware);
    await app.listen(0);

    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') {
      throw new Error('Não foi possível obter a porta do servidor de teste');
    }

    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  beforeEach(() => {
    jest.clearAllMocks();
    tokenSeq = 1;
    prismaMock.$queryRaw.mockResolvedValue([{ 1: 1 }]);
  });

  it('GET /health returns db status', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([{ 1: 1 }]);

    const response = await fetch(`${baseUrl}/health`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      db: 'ok',
      service: 'bot-pan-backend',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('GET /contacts/search returns only id, name and city', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({ id: 'user-1', accountStatus: 'ACTIVE' });
    prismaMock.user.findUnique.mockResolvedValueOnce({ role: 'TITULAR' });
    prismaMock.contactSearchLog.count.mockResolvedValueOnce(0);
    prismaMock.$queryRaw.mockResolvedValueOnce([
      { id: 'user-2', name: 'João Silva', city: 'Franca', cpf: '12345678901', phone: '16999999999', email: 'joao@example.com' },
    ]);
    prismaMock.contactSearchLog.create.mockResolvedValueOnce({});

    const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET || 'test-secret');
    const response = await fetch(`${baseUrl}/contacts/search?name=${encodeURIComponent('João Silva')}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual([{ id: 'user-2', name: 'João Silva', city: 'Franca' }]);
  });

  it('POST /auth/register validates payload', async () => {
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'invalid-email',
        cpf: '123',
        name: '',
        password: '123',
      }),
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.statusCode).toBe(400);
    expect(body.message).toEqual(expect.any(String));
  });

  it('POST /auth/register creates a user with pending account when self registered', async () => {
    prismaMock.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    prismaMock.user.create.mockResolvedValueOnce({ id: 'user-1' });
    const payload = {
      email: 'maria@example.com',
      cpf: '12345678901',
      name: 'Maria Souza',
      password: 'senhaForte123',
      phone: '16991234567',
      service: 'HEALTH',
      registrationSource: 'SELF_REGISTERED',
    };

    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject({
      accountStatus: 'PENDING',
      message: 'Cadastro recebido. Conta pendente de aprovação.',
    });
    expect(body.accessToken).toBeUndefined();
    expect(body.refreshToken).toBeUndefined();

    expect(prismaMock.user.findUnique).toHaveBeenNthCalledWith(1, {
      where: { email: payload.email },
    });
    expect(prismaMock.user.findUnique).toHaveBeenNthCalledWith(2, {
      where: { cpf: payload.cpf },
    });
    expect(prismaMock.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: payload.name,
        email: payload.email,
        cpf: payload.cpf,
        passwordHash: expect.any(String),
        role: 'TITULAR',
        service: 'HEALTH',
        contact: false,
        registrationSource: payload.registrationSource,
        accountStatus: 'PENDING',
        mustChangePassword: false,
      }),
    });
    expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
  });

  it('POST /auth/login authenticates an approved user and returns tokens', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      passwordHash: fakeHash('senhaSegura123'),
      accountStatus: 'ACTIVE',
      registrationSource: 'SELF_REGISTERED',
      mustChangePassword: false,
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-1' });

    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'maria@example.com',
        password: 'senhaSegura123',
      }),
    });

    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject({
      accessToken: 'token-1',
      refreshToken: 'token-2',
      expiresIn: 7200,
    });
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'maria@example.com' },
    });
    expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: 'user-1', action: 'LOGIN_SUCCESS' }),
    });
  });

  it('POST /auth/login blocks pending users after approval flow password check', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      passwordHash: fakeHash('senhaSegura123'),
      accountStatus: 'PENDING',
      registrationSource: 'SELF_REGISTERED',
      mustChangePassword: false,
    });

    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'maria@example.com',
        password: 'senhaSegura123',
      }),
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      message: 'Conta pendente de aprovação',
    });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'user-1',
        action: 'LOGIN_FAILED',
        metadata: { reason: 'conta_pending' },
        requestId: expect.any(String),
      }),
    });
  });

  it('POST /auth/login resolves email case-insensitively for legacy records', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    prismaMock.user.findFirst.mockResolvedValueOnce({
      id: 'user-legacy',
      passwordHash: fakeHash('senhaSegura123'),
      accountStatus: 'ACTIVE',
      registrationSource: 'SELF_REGISTERED',
      mustChangePassword: false,
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-1' });

    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'Maria@Example.com',
        password: 'senhaSegura123',
      }),
    });

    expect(response.status).toBe(201);
    expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
      where: { email: { equals: 'maria@example.com', mode: 'insensitive' } },
    });
  });

  it('POST /auth/refresh renews tokens', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      passwordHash: fakeHash('senhaSegura123'),
      accountStatus: 'ACTIVE',
      registrationSource: 'SELF_REGISTERED',
      mustChangePassword: false,
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-1' });

    const loginResponse = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'maria@example.com',
        password: 'senhaSegura123',
      }),
    });
    const loginBody = await loginResponse.json();

    prismaMock.refreshToken.findFirst.mockResolvedValueOnce({
      userId: 'user-1',
      tokenHash: fakeHash(loginBody.refreshToken),
      expiresAt: new Date(Date.now() + 60_000),
    });
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      accountStatus: 'ACTIVE',
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-2' });

    const response = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: loginBody.refreshToken }),
    });

    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject({
      accessToken: 'token-3',
      refreshToken: 'token-4',
      expiresIn: 7200,
    });
    expect(prismaMock.refreshToken.findFirst).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { createdAt: 'desc' },
    });
    expect(prismaMock.user.findUnique).toHaveBeenLastCalledWith({
      where: { id: 'user-1' },
    });
  });
});
