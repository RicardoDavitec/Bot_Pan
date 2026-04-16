jest.mock('bcrypt', () => ({
  hash: jest.fn(async (value: string) => `hash:${value}`),
  compare: jest.fn(async (value: string, hash: string) => hash === `hash:${value}`),
}));

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

type PrismaMock = {
  $queryRaw: jest.Mock;
  user: {
    findUnique: jest.Mock;
    create: jest.Mock;
  };
  refreshToken: {
    create: jest.Mock;
    findFirst: jest.Mock;
    deleteMany: jest.Mock;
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
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findFirst: jest.fn(),
      deleteMany: jest.fn(),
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
    await expect(response.json()).resolves.toEqual({
      ok: true,
      db: 'ok',
      service: 'bot-pan-backend',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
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

  it('POST /auth/register creates a user and returns tokens', async () => {
    prismaMock.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    prismaMock.user.create.mockResolvedValueOnce({
      id: 'user-1',
      name: 'Maria Souza',
      email: 'maria@example.com',
      cpf: '12345678901',
      passwordHash: 'hash:irrelevant',
      role: 'USER',
      active: true,
      supportOnly: false,
      registrationSource: 'SELF_REGISTERED',
      cep: null,
      street: null,
      number: null,
      complement: null,
      neighborhood: null,
      city: null,
      state: null,
      createdAt: new Date(),
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-1' });

    const payload = {
      email: 'maria@example.com',
      cpf: '12345678901',
      name: 'Maria Souza',
      password: 'senhaForte123',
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
      expires_in: 900,
      user: { id: 'user-1' },
    });
    expect(body.access_token).toEqual(expect.any(String));
    expect(body.refresh_token).toEqual(expect.any(String));

    expect(prismaMock.user.findUnique).toHaveBeenNthCalledWith(1, {
      where: { email: payload.email },
    });
    expect(prismaMock.user.findUnique).toHaveBeenNthCalledWith(2, {
      where: { cpf: payload.cpf },
    });
    expect(prismaMock.user.create).toHaveBeenCalledWith({
      data: {
        name: payload.name,
        email: payload.email,
        cpf: payload.cpf,
        passwordHash: expect.any(String),
        role: 'USER',
        active: true,
        supportOnly: false,
        registrationSource: payload.registrationSource,
      },
    });
    expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
  });

  it('POST /auth/login authenticates a user and returns tokens', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      name: 'Maria Souza',
      email: 'maria@example.com',
      cpf: '12345678901',
      passwordHash: 'hash:senhaSegura123',
      role: 'USER',
      active: true,
      supportOnly: false,
      registrationSource: 'SELF_REGISTERED',
      cep: null,
      street: null,
      number: null,
      complement: null,
      neighborhood: null,
      city: null,
      state: null,
      createdAt: new Date(),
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
      access_token: 'token-1',
      refresh_token: 'token-2',
      expires_in: 900,
      user: { id: 'user-1', email: 'maria@example.com' },
    });
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'maria@example.com' },
    });
    expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
  });

  it('POST /auth/refresh renews tokens', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      name: 'Maria Souza',
      email: 'maria@example.com',
      cpf: '12345678901',
      passwordHash: 'hash:senhaSegura123',
      role: 'USER',
      active: true,
      supportOnly: false,
      registrationSource: 'SELF_REGISTERED',
      cep: null,
      street: null,
      number: null,
      complement: null,
      neighborhood: null,
      city: null,
      state: null,
      createdAt: new Date(),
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
      tokenHash: `hash:${loginBody.refresh_token}`,
      expiresAt: new Date(Date.now() + 60_000),
    });
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      active: true,
    });
    prismaMock.refreshToken.create.mockResolvedValueOnce({ id: 'token-2' });

    const response = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: loginBody.refresh_token }),
    });

    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject({
      access_token: 'token-3',
      refresh_token: 'token-4',
      expires_in: 900,
    });
    expect(prismaMock.refreshToken.findFirst).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    });
    expect(prismaMock.user.findUnique).toHaveBeenLastCalledWith({
      where: { id: 'user-1' },
    });
  });
});
