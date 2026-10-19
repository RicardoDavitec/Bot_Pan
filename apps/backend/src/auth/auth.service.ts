import { Injectable, UnauthorizedException, BadRequestException, ConflictException, HttpException, Logger, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ContactsService } from '../contacts/contacts.service';
import { isValidBrazilPhone, normalizePhoneDigits } from '../common/phone.util';
import {
  LoginDto,
  RegisterDto,
  RefreshDto,
  DeviceSigninDto,
  RegisterDeviceSigninTokenDto,
  ChangePasswordDto,
  ServiceTokenDto,
} from './dto';
import { normalizeEmail, isBcryptHash } from './auth-credentials.util';
import { assertMinimumIdentity, findUserByLoginIdentifier, optionalCpf, optionalEmail } from './identity';
import type { User } from '@prisma/client';
import type { RequestOrigin } from '../common/request-origin';
import { consentFields } from '../privacy/consent';
import { audioConsentFields } from '../privacy/audio-consent';
import { SigsCadastroImportService } from '../integrations/samu/sigs-cadastro-import.service';
import { ConfigAdminService } from '../admin/config.service';
import { contactForRole, serviceForRole } from './profile';
import { requiresPasswordChange } from './password-policy';
import { auditOrigin } from '../common/request-context';

/**
 * AuthService gerencia autenticação, JWT, refresh tokens e registros
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @Inject(forwardRef(() => ContactsService))
    private contactsService: ContactsService,
    private sigsCadastro: SigsCadastroImportService,
    private appSettings: ConfigAdminService,
  ) {}

  private signupRole(dto: RegisterDto): 'TITULAR' | 'CONTATO' | 'CUIDADOR' {
    if (dto.profileType === 'CUIDADOR') return 'CUIDADOR';
    if (dto.profileType === 'CONTATO') return 'CONTATO';
    return 'TITULAR';
  }

  /** Cadastro público ativo na hora, conforme Configurações (titular pânico e/ou contato). */
  private publicSignupStartsActive(role: string, service: string | null): boolean {
    const settings = this.appSettings.read();
    if (role === 'CONTATO') return settings.autoApproveContactSignup === true;
    if (role === 'TITULAR' && service === 'PANIC') return settings.autoApprovePanicSignup !== false;
    return false;
  }

  private autoApprovePolicy(role: string, service: string | null): string | null {
    if (role === 'CONTATO') return 'autoApproveContactSignup';
    if (role === 'TITULAR' && service === 'PANIC') return 'autoApprovePanicSignup';
    return null;
  }

  /** Auditoria de login nunca impede nem atrasa a resposta por falha propria. */
  private async auditLogin(userId: string, action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED', reason?: string) {
    try {
      await this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId,
          action,
          entityType: 'USER',
          entityId: userId,
          metadata: reason ? { reason } : undefined,
        },
      });
    } catch (err: unknown) {
      this.logger.warn(`${action}: ${String(err)}`);
    }
  }

  private signupPhone(dto: RegisterDto, role: string, isPublicSignup: boolean): string | undefined {
    const required = role === 'CUIDADOR' || role === 'CONTATO' || (isPublicSignup && role === 'TITULAR');
    if (!required) {
      return dto.phone ? normalizePhoneDigits(dto.phone) : undefined;
    }
    if (!dto.phone || !isValidBrazilPhone(dto.phone)) {
      throw new BadRequestException('Telefone celular é obrigatório no cadastro.');
    }
    return normalizePhoneDigits(dto.phone);
  }

  /**
   * Faz login com email e senha
   * Valida credenciais e retorna access token + refresh token
   */
  async login(dto: LoginDto, origin?: RequestOrigin) {
    const user = await findUserByLoginIdentifier<User>(this.prisma, dto.email);

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (!isBcryptHash(user.passwordHash)) {
      this.logger.warn(`Login bloqueado: hash de senha invalido para usuario ${user.id}`);
      await this.auditLogin(user.id, 'LOGIN_FAILED', 'hash_invalido');
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const isPasswordValid = await this.comparePasswordSafely(
      dto.password,
      user.passwordHash,
      'Email ou senha inválidos',
    );

    if (!isPasswordValid) {
      await this.auditLogin(user.id, 'LOGIN_FAILED', 'senha_incorreta');
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const blocked: Record<string, string> = {
      PENDING: 'Conta pendente de aprovação',
      REJECTED: 'Conta rejeitada',
      INACTIVE: 'Conta cancelada. Use «Esqueci minha senha» para reativar.',
    };
    if (blocked[user.accountStatus]) {
      await this.auditLogin(user.id, 'LOGIN_FAILED', `conta_${user.accountStatus.toLowerCase()}`);
      throw new UnauthorizedException(blocked[user.accountStatus]);
    }
    await this.auditLogin(user.id, 'LOGIN_SUCCESS');

    const consent = consentFields(dto.consentVersion, user, origin?.ip ?? null);
    if (consent) {
      await this.prisma.user.update({ where: { id: user.id }, data: consent });
    }

    await this.sigsCadastro.importIfEnabled(user.id);
    const tokens = await this.generateTokens(user.id);
    return {
      ...tokens,
      mustChangePassword: requiresPasswordChange(user),
    };
  }

  async setAudioConsent(userId: string, dto: { granted: boolean; version?: string }, origin?: RequestOrigin) {
    const data = audioConsentFields(dto.granted, dto.version, origin?.ip ?? null);
    await this.prisma.user.update({ where: { id: userId }, data });
    await this.prisma.auditLog.create({
      data: {
        ...auditOrigin(),
        userId,
        action: dto.granted ? 'AUDIO_CONSENT_GRANTED' : 'AUDIO_CONSENT_REVOKED',
        entityType: 'USER',
        entityId: userId,
        metadata: dto.granted ? { version: (data as { audioConsentVersion: string }).audioConsentVersion } : undefined,
      },
    });
  }

  lookupSigsCadastro(userId: string) {
    return this.sigsCadastro.lookupForUser(userId);
  }

  /**
   * Registra novo usuário (titular, contato ou cuidador). Nunca assume conta existente:
   * e-mail ou CPF já cadastrado → 409 orientando «Esqueci minha senha».
   */
  async register(dto: RegisterDto, origin?: RequestOrigin) {
    const email = optionalEmail(dto.email);
    const cpf = optionalCpf(dto.cpf);
    const role = this.signupRole(dto);
    const service = serviceForRole(role, dto.service);
    // S3.P2 (SUG-007): rota publica nunca nasce ACTIVE pela origem declarada; so pelas politicas
    // autoApprovePanicSignup / autoApproveContactSignup (auditadas como account_auto_approved).
    const startsActive = this.publicSignupStartsActive(role, service);
    const autoPolicy = this.autoApprovePolicy(role, service);
    const phone = this.signupPhone(dto, role, true);
    assertMinimumIdentity({ role, email, cpf, phone });

    const existingEmail = email ? await this.findUserByEmail(email) : null;
    const existingCpf = cpf ? await this.prisma.user.findUnique({ where: { cpf } }) : null;
    if (existingEmail || existingCpf) {
      throw new ConflictException(
        `${existingEmail ? 'E-mail' : 'CPF'} já cadastrado. Use «Esqueci minha senha» para recuperar ou reativar a conta.`,
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const data = {
      name: dto.name,
      email,
      cpf,
      passwordHash,
      passwordChangedAt: new Date(),
      role,
      service,
      contact: contactForRole(role),
      accountStatus: startsActive ? ('ACTIVE' as const) : ('PENDING' as const),
      approvedAt: startsActive ? new Date() : null,
      registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
      mustChangePassword: false,
      signupJustification: dto.signupJustification?.trim() || null,
      ...(consentFields(dto.consentVersion, null, origin?.ip ?? null) ?? {}),
      cep: dto.cep,
      street: dto.street,
      number: dto.number,
      complement: dto.complement,
      neighborhood: dto.neighborhood,
      city: dto.city,
      state: dto.state,
      phone,
    };

    let userId: string;
    try {
      userId = (await this.prisma.user.create({ data })).id;
      if (role === 'CUIDADOR') {
        await this.prisma.caregiverProfile.upsert({
          where: { userId },
          create: { userId },
          update: {},
        });
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error('Falha ao registrar usuario', error instanceof Error ? error.stack : String(error));
      throw new BadRequestException('Erro ao registrar usuário');
    }

    if (startsActive) {
      await this.prisma.auditLog
        .create({
          data: {
            ...auditOrigin(),
            userId,
            action: 'account_auto_approved',
            entityType: 'USER',
            entityId: userId,
            metadata: { policy: autoPolicy, role, service },
          },
        })
        .catch((err: unknown) => this.logger.warn(`account_auto_approved: ${String(err)}`));
    }
    await this.sigsCadastro.importIfEnabled(userId);
    if (dto.inviteCode?.trim()) {
      await this.contactsService.consumeInviteCode(dto.inviteCode, userId);
    }
    await this.contactsService.consumeInvitesFor(userId, phone, cpf);
    if (!startsActive) {
      return {
        message: 'Cadastro recebido. Conta pendente de aprovação.',
        accountStatus: 'PENDING',
      };
    }

    return this.generateTokens(userId);
  }

  /**
   * Emite access token M2M (client_credentials) para integrações servidor-a-servidor.
   */
  async issueServiceToken(dto: ServiceTokenDto) {
    if (dto.grant_type !== 'client_credentials') {
      throw new BadRequestException('grant_type deve ser client_credentials');
    }

    const client = await this.prisma.serviceClient.findUnique({
      where: { clientId: dto.client_id.trim() },
    });

    if (!client?.active) {
      throw new UnauthorizedException('Credenciais de cliente inválidas');
    }

    const secretValid = await bcrypt.compare(dto.client_secret, client.secretHash);
    if (!secretValid) {
      throw new UnauthorizedException('Credenciais de cliente inválidas');
    }

    const expiresIn = Number(this.configService.get('SERVICE_TOKEN_EXPIRES_IN') ?? 3600);
    const accessToken = this.jwtService.sign(
      {
        sub: client.clientId,
        typ: 'service',
        scopes: client.scopes,
      },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn,
      },
    );

    return {
      accessToken,
      expiresIn,
      tokenType: 'Bearer' as const,
    };
  }

  /**
   * Faz refresh do access token usando refresh token
   */
  async refresh(dto: RefreshDto) {
    let payload;
    try {
      payload = this.jwtService.verify(dto.refreshToken, {
        secret: this.configService.get('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const storedToken = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub },
      orderBy: { createdAt: 'desc' },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token não encontrado ou expirado');
    }

    // Verifica se o token matches com o hash armazenado
    const isTokenValid = await bcrypt.compare(dto.refreshToken, storedToken.tokenHash);
    if (!isTokenValid) {
      throw new UnauthorizedException('Refresh token não encontrado ou expirado');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: storedToken.userId },
    });

    if (!user || user.accountStatus === 'INACTIVE') {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    if (user.accountStatus === 'PENDING') {
      throw new UnauthorizedException('Conta pendente de aprovação');
    }

    if (user.accountStatus === 'REJECTED') {
      throw new UnauthorizedException('Conta rejeitada');
    }

    return this.generateTokens(user.id);
  }

  /**
   * Faz logout invalidando refresh token
   */
  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
    return { message: 'Logout realizado com sucesso' };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.accountStatus === 'INACTIVE') {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    if (user.accountStatus === 'PENDING') {
      throw new UnauthorizedException('Conta pendente de aprovação');
    }

    if (user.accountStatus === 'REJECTED') {
      throw new UnauthorizedException('Conta rejeitada');
    }

    const isPasswordValid = await this.comparePasswordSafely(
      dto.currentPassword,
      user.passwordHash,
      'Senha atual inválida',
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Senha atual inválida');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        mustChangePassword: false,
      },
    });

    return { message: 'Senha alterada com sucesso' };
  }

  async deactivateAccount(userId: string, reason?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.accountStatus === 'INACTIVE') {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { accountStatus: 'INACTIVE' },
      }),
      this.prisma.refreshToken.deleteMany({ where: { userId } }),
      this.prisma.device.updateMany({
        where: { userId },
        data: {
          active: false,
          signinTokenHash: null,
          signinTokenExpiresAt: null,
        },
      }),
      this.prisma.deviceToken.deleteMany({ where: { userId } }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId,
          action: 'DEACTIVATE_ACCOUNT',
          entityType: 'USER',
          entityId: userId,
          metadata: reason ? { reason } : undefined,
        },
      }),
    ]);

    return { message: 'Conta inativada com sucesso' };
  }

  /**
   * Gera access token + refresh token para um usuário
   */
  private async generateTokens(userId: string) {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '2h',
      },
    );

    const refreshToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '7d',
      },
    );

    // Hash do refresh token para armazenar de forma segura no banco
    const tokenHash = await bcrypt.hash(refreshToken, 10);

    // Salva refresh token com hash no banco
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 7200, // 2 horas em segundos
    };
  }

  /**
   * Valida JWT e retorna payload (usado por JwtStrategy)
   */
  async validateJwt(payload: { sub: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.accountStatus === 'INACTIVE') {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    if (user.accountStatus === 'PENDING') {
      throw new UnauthorizedException('Conta pendente de aprovação');
    }

    if (user.accountStatus === 'REJECTED') {
      throw new UnauthorizedException('Conta rejeitada');
    }

    return user;
  }

  private async findUserByEmail(rawEmail: string) {
    const normalized = normalizeEmail(rawEmail);

    const exact = await this.prisma.user.findUnique({
      where: { email: normalized },
    });
    if (exact) {
      return exact;
    }

    // Compatibilidade com registros antigos (casing diferente no banco).
    return this.prisma.user.findFirst({
      where: { email: { equals: normalized, mode: 'insensitive' } },
    });
  }

  private async comparePasswordSafely(
    plainText: string,
    hash: string,
    invalidMessage: string,
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(plainText, hash);
    } catch {
      // Hash inválido/corrompido no banco deve ser tratado como credencial inválida.
      throw new UnauthorizedException(invalidMessage);
    }
  }

  /**
   * Registra (ou rotaciona) o token de auto-login para um dispositivo específico.
   * Requer usuário autenticado via JWT.
   * O token bruto é devolvido uma única vez — o app deve armazená-lo no SecureStore.
   * No banco é armazenado apenas o bcrypt hash.
   */
  async registerDeviceSigninToken(userId: string, dto: RegisterDeviceSigninTokenDto) {
    // Gera token criptograficamente seguro de 48 bytes (96 hex chars)
    const rawToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = await bcrypt.hash(rawToken, 10);

    const expiresAt = new Date();
    // válido por N dias, configurável via env: DEVICE_SIGNIN_TOKEN_EXPIRATION_DAYS
    const deviceSigninDays = Number(this.configService.get('DEVICE_SIGNIN_TOKEN_EXPIRATION_DAYS') ?? 270);
    expiresAt.setDate(expiresAt.getDate() + deviceSigninDays);

    // Upsert do Device: cria ou atualiza, vincula o novo signin token
    await this.prisma.device.upsert({
      where: {
        userId_deviceIdentifier: {
          userId,
          deviceIdentifier: dto.deviceIdentifier,
        },
      },
      create: {
        userId,
        deviceIdentifier: dto.deviceIdentifier,
        platform: dto.platform,
        appVersion: dto.appVersion,
        deviceName: dto.deviceName,
        lastSeenAt: new Date(),
        signinTokenHash: tokenHash,
        signinTokenExpiresAt: expiresAt,
      },
      update: {
        platform: dto.platform,
        appVersion: dto.appVersion ?? undefined,
        deviceName: dto.deviceName ?? undefined,
        lastSeenAt: new Date(),
        signinTokenHash: tokenHash,
        signinTokenExpiresAt: expiresAt,
      },
    });

    return {
      signinToken: rawToken,
      expiresAt,
      message: 'Token registrado. Armazene em SecureStore — não será exibido novamente.',
    };
  }

  /**
   * Auto-login por token de dispositivo (sem senha).
   * O app envia o token bruto do SecureStore.
   * Backend localiza o Device pelo hash, valida validade e estado, devolve JWT.
   */
  async deviceSignin(dto: DeviceSigninDto) {
    // Localizar o device pelo hash do token (busca por todos os devices com signinTokenHash não nulo)
    // Para evitar full-table scan, usamos findFirst com filtro de expiração
    const now = new Date();

    // bcrypt não permite busca direta; precisamos localizar candidates por expiresAt
    // e depois verificar o hash. Para escala, o ideal seria um índice determinístico,
    // mas para o volume deste sistema, findMany com expiresAt é seguro e suficiente.
    const candidates = await this.prisma.device.findMany({
      where: {
        active: true,
        signinTokenHash: { not: null },
        signinTokenExpiresAt: { gt: now },
      },
      include: {
        user: {
          select: { id: true, accountStatus: true },
        },
      },
    });

    let matchedDevice: typeof candidates[0] | null = null;
    for (const device of candidates) {
      if (!device.signinTokenHash) continue;
      const isMatch = await bcrypt.compare(dto.signinToken, device.signinTokenHash);
      if (isMatch) {
        matchedDevice = device;
        break;
      }
    }

    if (!matchedDevice) {
      throw new UnauthorizedException('Token de dispositivo inválido ou expirado');
    }

    if (matchedDevice.user.accountStatus !== 'ACTIVE') {
      throw new UnauthorizedException('Conta cancelada. Use «Esqueci minha senha» para reativar.');
    }

    // Atualiza lastSeenAt sem rotacionar o token (rotação explícita via /device-signin-token)
    await this.prisma.device.update({
      where: { id: matchedDevice.id },
      data: { lastSeenAt: now },
    });

    await this.sigsCadastro.importIfEnabled(matchedDevice.user.id);
    return this.generateTokens(matchedDevice.user.id);
  }
}
