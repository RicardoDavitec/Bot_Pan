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
  ForgotPasswordDto,
  ServiceTokenDto,
} from './dto';
import { normalizeCpf, normalizeEmail, isBcryptHash } from './auth-credentials.util';
import { SigsCadastroImportService } from '../integrations/samu/sigs-cadastro-import.service';
import { ConfigAdminService } from '../admin/config.service';
import { contactForRole, serviceForRole } from './profile';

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

  /** Perfil pedido no cadastro; `supportOnly`/`USER` são legado do APK anterior ao PF2. */
  private signupRole(dto: RegisterDto): 'TITULAR' | 'CONTATO' | 'CUIDADOR' {
    if (dto.profileType === 'CUIDADOR') return 'CUIDADOR';
    if (dto.profileType === 'CONTATO' || dto.supportOnly) return 'CONTATO';
    return 'TITULAR';
  }

  /** Cadastro público de titular pânico pode entrar ativo, conforme Configurações. */
  private publicSignupStartsActive(role: string, service: string | null): boolean {
    if (role !== 'TITULAR' || service !== 'PANIC') return false;
    return this.appSettings.read().autoApprovePanicSignup !== false;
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
  async login(dto: LoginDto) {
    const user = await this.findUserByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (!isBcryptHash(user.passwordHash)) {
      this.logger.warn(`Login bloqueado: hash de senha invalido para usuario ${user.id}`);
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const isPasswordValid = await this.comparePasswordSafely(
      dto.password,
      user.passwordHash,
      'Email ou senha inválidos',
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (user.accountStatus === 'PENDING') {
      throw new UnauthorizedException('Conta pendente de aprovação');
    }

    if (user.accountStatus === 'REJECTED') {
      throw new UnauthorizedException('Conta rejeitada');
    }

    if (user.accountStatus === 'INACTIVE') {
      throw new UnauthorizedException('Usuário inativo');
    }

    await this.sigsCadastro.importIfEnabled(user.id);
    const tokens = await this.generateTokens(user.id);
    return {
      ...tokens,
      mustChangePassword: user.mustChangePassword,
    };
  }

  lookupSigsCadastro(userId: string) {
    return this.sigsCadastro.lookupForUser(userId);
  }

  /**
   * Registra novo usuário (titular, contato ou cuidador). Conta INACTIVE com o mesmo
   * e-mail/CPF é reativada por novo cadastro.
   */
  async register(dto: RegisterDto) {
    const email = normalizeEmail(dto.email);
    const cpf = normalizeCpf(dto.cpf);
    const role = this.signupRole(dto);
    const service = serviceForRole(role, dto.service);
    const isPublicSignup = (dto.registrationSource ?? 'SELF_REGISTERED') === 'SELF_REGISTERED';
    const startsActive = !isPublicSignup || this.publicSignupStartsActive(role, service);
    const phone = this.signupPhone(dto, role, isPublicSignup);

    const existingEmail = await this.findUserByEmail(email);
    const existingCpf = await this.prisma.user.findUnique({ where: { cpf } });
    const existing = existingEmail ?? existingCpf;
    if (existing) {
      if (existingEmail && existingCpf && existingEmail.id !== existingCpf.id) {
        throw new ConflictException('CPF e email pertencem a usuários diferentes');
      }
      if (existing.accountStatus !== 'INACTIVE') {
        throw new ConflictException(existingEmail ? 'Email já registrado' : 'CPF já registrado');
      }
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
      registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
      mustChangePassword: false,
      signupJustification: dto.signupJustification?.trim() || null,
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
      if (existing) {
        await this.prisma.emergencyContact.updateMany({
          where: { userId: existing.id, status: { in: ['PENDENTE', 'ATIVO'] } },
          data: { status: 'ENCERRADO', endedAt: new Date(), endedBy: 'SISTEMA', endReason: 'Recadastro' },
        });
        userId = (await this.prisma.user.update({ where: { id: existing.id }, data })).id;
      } else {
        userId = (await this.prisma.user.create({ data })).id;
      }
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

    await this.sigsCadastro.importIfEnabled(userId);
    const notFoundCpfs =
      role === 'TITULAR'
        ? await this.contactsService.createPendingLinksByCpf(
            userId,
            this.normalizeContactCpfs(dto.contactCpfs, cpf),
          )
        : [];
    if (dto.inviteCode?.trim()) {
      await this.contactsService.consumeInviteCode(dto.inviteCode, userId);
    }

    if (!startsActive) {
      return {
        message: 'Cadastro recebido. Conta pendente de aprovação.',
        accountStatus: 'PENDING',
        notFoundCpfs,
      };
    }

    return {
      ...(await this.generateTokens(userId)),
      notFoundCpfs,
    };
  }

  private normalizeContactCpfs(contactCpfs: string[] | undefined, selfCpf: string): string[] {
    if (!contactCpfs || contactCpfs.length === 0) {
      return [];
    }

    const selfDigits = selfCpf.replace(/\D/g, '');
    const unique = new Set<string>();

    for (const cpf of contactCpfs) {
      const digits = cpf.replace(/\D/g, '');
      if (digits.length !== 11) continue;
      if (digits === selfDigits) continue;
      unique.add(digits);
    }

    return Array.from(unique).slice(0, 3);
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

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = normalizeEmail(dto.email);
    const cpf = normalizeCpf(dto.cpf);
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    const cpfOk = user ? normalizeCpf(user.cpf) === cpf : false;
    if (!user || user.accountStatus === 'INACTIVE' || !cpfOk) {
      throw new BadRequestException('Não foi possível redefinir. Confira e-mail e CPF.');
    }
    if (user.accountStatus === 'REJECTED') {
      throw new BadRequestException('Conta rejeitada');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, passwordChangedAt: new Date(), mustChangePassword: false },
      }),
      this.prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
    ]);
    return { message: 'Senha redefinida. Entre com a nova senha.' };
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
      throw new UnauthorizedException('Usuário inativo');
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
