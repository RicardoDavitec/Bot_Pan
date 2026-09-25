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

const INVITED_INITIAL_PASSWORD = 'Trocar123!';
const INVITED_LEGACY_PASSWORDS = ['trocar1'];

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

  /** Cadastro público de titular Usuário pânico pode entrar ativo, conforme Configurações. */
  private panicSignupStartsActive(dto: {
    profileType?: string;
    supportOnly?: boolean;
    service?: string;
  }): boolean {
    if (dto.profileType === 'CUIDADOR' || dto.supportOnly) return false;
    if ((dto.service ?? 'PANIC') !== 'PANIC') return false;
    return this.appSettings.read().autoApprovePanicSignup !== false;
  }

  private publicPhone(dto: RegisterDto, isPublicSignup: boolean): string | undefined {
    if (!isPublicSignup || dto.profileType === 'CUIDADOR' || dto.supportOnly) {
      return dto.phone ? normalizePhoneDigits(dto.phone) : undefined;
    }
    if (!dto.phone || !isValidBrazilPhone(dto.phone)) {
      throw new BadRequestException('Telefone celular é obrigatório no cadastro público.');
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

    let isPasswordValid = await this.comparePasswordSafely(
      dto.password,
      user.passwordHash,
      'Email ou senha inválidos',
    );

    // Compatibilidade: contas INVITED legadas podem ter hash da senha antiga.
    // Se o contato tentar com a senha atual padrão, migramos o hash automaticamente.
    if (!isPasswordValid) {
      isPasswordValid = await this.tryMigrateLegacyInvitedPassword(user, dto.password);
    }

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (user.accountStatus === 'PENDING') {
      throw new UnauthorizedException('Conta pendente de aprovação');
    }

    if (user.accountStatus === 'REJECTED') {
      throw new UnauthorizedException('Conta rejeitada');
    }

    if (!user.active) {
      throw new UnauthorizedException('Usuário inativo');
    }

    if (user.role === 'CUIDADOR') {
      const caregiverProfile = await this.prisma.caregiverProfile.findUnique({
        where: { userId: user.id },
        select: { active: true },
      });

      if (!caregiverProfile?.active) {
        throw new UnauthorizedException('Perfil de cuidador inativo');
      }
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
   * Registra novo usuário com email, CPF, nome e senha
   */
  async register(dto: RegisterDto) {
    const email = normalizeEmail(dto.email);
    const cpf = normalizeCpf(dto.cpf);

    const existingEmail = await this.findUserByEmail(email);
    const existingCpf = await this.prisma.user.findUnique({ where: { cpf } });

    // Permite resgate de conta convidada (INVITED) no cadastro inicial.
    const existing = existingEmail ?? existingCpf;
    if (existing) {
      if (existingEmail && existingCpf && existingEmail.id !== existingCpf.id) {
        throw new ConflictException('CPF e email pertencem a usuários diferentes');
      }

      // Reativação de conta previamente inativada: exige novo signUp.
      if (!existing.active) {
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const isPublicSignup = (dto.registrationSource ?? 'SELF_REGISTERED') === 'SELF_REGISTERED';
        const startsActive = !isPublicSignup || this.panicSignupStartsActive(dto);
        const phone = this.publicPhone(dto, isPublicSignup);

        const reactivated = await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            name: dto.name,
            email,
            cpf,
            passwordHash,
            active: true,
            supportOnly: dto.supportOnly ?? false,
            service: dto.service ?? 'PANIC',
            registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
            accountStatus: startsActive ? 'ACTIVE' : 'PENDING',
            mustChangePassword: false,
            cep: dto.cep,
            street: dto.street,
            number: dto.number,
            complement: dto.complement,
            neighborhood: dto.neighborhood,
            city: dto.city,
            state: dto.state,
            phone,
          },
        });

        // Novo cadastro substitui vínculos antigos de contatos para evitar dados obsoletos.
        await this.sigsCadastro.importIfEnabled(reactivated.id);
        await this.prisma.emergencyContact.deleteMany({ where: { userId: reactivated.id } });

        const notFoundCpfs = await this.linkEmergencyContactsFromCpfs(
          reactivated.id,
          this.normalizeContactCpfs(dto.contactCpfs, reactivated.cpf, dto.supportOnly ?? false),
        );

        if (!startsActive) {
          return {
            message: 'Cadastro recebido. Conta pendente de aprovação.',
            accountStatus: 'PENDING',
            notFoundCpfs,
          };
        }

        return {
          ...(await this.generateTokens(reactivated.id)),
          notFoundCpfs,
        };
      }

      if (existing.registrationSource === 'INVITED') {
        if (!dto.phone || !isValidBrazilPhone(dto.phone)) {
          throw new BadRequestException(
            'Telefone é obrigatório para concluir o cadastro de contato convidado',
          );
        }
        const phone = normalizePhoneDigits(dto.phone);
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const updated = await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            name: dto.name,
            email,
            cpf,
            passwordHash,
            active: true,
            // Contato convidado permanece perfil de apoio.
            supportOnly: true,
            service: dto.service ?? 'PANIC',
            registrationSource: 'SELF_REGISTERED',
            accountStatus: 'ACTIVE',
            mustChangePassword: false,
            phone,
            cep: dto.cep,
            street: dto.street,
            number: dto.number,
            complement: dto.complement,
            neighborhood: dto.neighborhood,
            city: dto.city,
            state: dto.state,
          },
        });

        await this.sigsCadastro.importIfEnabled(updated.id);
        await this.contactsService.replicateUserToEmergencyContacts(updated.id);

        const notFoundCpfs = await this.linkEmergencyContactsFromCpfs(
          updated.id,
          this.normalizeContactCpfs(dto.contactCpfs, updated.cpf, dto.supportOnly ?? false),
        );

        return {
          ...(await this.generateTokens(updated.id)),
          notFoundCpfs,
        };
      }

      if (existingEmail) {
        throw new ConflictException('Email já registrado');
      }
      throw new ConflictException('CPF já registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const isPublicSignup = (dto.registrationSource ?? 'SELF_REGISTERED') === 'SELF_REGISTERED';
    const startsActive = !isPublicSignup || this.panicSignupStartsActive(dto);

    if (dto.profileType === 'CUIDADOR') {
      if (!dto.phone || !isValidBrazilPhone(dto.phone)) {
        throw new BadRequestException('Telefone e obrigatorio para cadastro de cuidador');
      }

      const phone = normalizePhoneDigits(dto.phone);

      try {
        const user = await this.prisma.user.create({
          data: {
            name: dto.name,
            email,
            cpf,
            passwordHash,
            role: 'CUIDADOR',
            phone,
            accountStatus: isPublicSignup ? 'PENDING' : 'ACTIVE',
            active: true,
            supportOnly: false,
            service: 'HEALTH',
            registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
            mustChangePassword: false,
          },
        });

        await this.prisma.caregiverProfile.create({
          data: { userId: user.id, active: true },
        });
        await this.sigsCadastro.importIfEnabled(user.id);

        if (isPublicSignup) {
          return {
            message: 'Cadastro de cuidador recebido. Conta pendente de aprovacao.',
            accountStatus: 'PENDING',
          };
        }

        return await this.generateTokens(user.id);
      } catch (error) {
        if (error instanceof HttpException) throw error;
        this.logger.error('Falha ao registrar cuidador', error instanceof Error ? error.stack : String(error));
        throw new BadRequestException('Erro ao registrar cuidador');
      }
    }

    try {
      const user = await this.prisma.user.create({
        data: {
          name: dto.name,
          email,
          cpf,
          passwordHash,
          role: 'USER',
          accountStatus: startsActive ? 'ACTIVE' : 'PENDING',
          active: true,
          supportOnly: dto.supportOnly ?? false,
          service: dto.service ?? 'PANIC',
          registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
          mustChangePassword: false,
          cep: dto.cep,
          street: dto.street,
          number: dto.number,
          complement: dto.complement,
          neighborhood: dto.neighborhood,
          city: dto.city,
          state: dto.state,
          phone: this.publicPhone(dto, isPublicSignup) ?? (dto.phone ? normalizePhoneDigits(dto.phone) : undefined),
        },
      });

      await this.sigsCadastro.importIfEnabled(user.id);
      const notFoundCpfs = await this.linkEmergencyContactsFromCpfs(
        user.id,
        this.normalizeContactCpfs(dto.contactCpfs, user.cpf, dto.supportOnly ?? false),
      );

      if (!startsActive) {
        return {
          message: 'Cadastro recebido. Conta pendente de aprovação.',
          accountStatus: 'PENDING',
          notFoundCpfs,
        };
      }

      return {
        ...(await this.generateTokens(user.id)),
        notFoundCpfs,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error('Falha ao registrar usuario', error instanceof Error ? error.stack : String(error));
      throw new BadRequestException('Erro ao registrar usuário');
    }
  }

  private normalizeContactCpfs(
    contactCpfs: string[] | undefined,
    selfCpf: string,
    supportOnly: boolean,
  ): string[] {
    if (supportOnly || !contactCpfs || contactCpfs.length === 0) {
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

  private async linkEmergencyContactsFromCpfs(
    ownerUserId: string,
    contactCpfs: string[],
  ): Promise<string[]> {
    if (contactCpfs.length === 0) {
      return [];
    }

    const users = await this.prisma.user.findMany({
      where: {
        cpf: { in: contactCpfs },
        active: true,
      },
      select: {
        id: true,
        cpf: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    const usersByCpf = new Map(users.map((u) => [u.cpf, u]));
    const notFoundCpfs = contactCpfs.filter((cpf) => !usersByCpf.has(cpf));

    const candidates = users.filter((u) => u.id !== ownerUserId);
    if (candidates.length === 0) {
      return notFoundCpfs;
    }

    const existingContacts = await this.prisma.emergencyContact.findMany({
      where: {
        userId: ownerUserId,
        leftAt: null,
        OR: [
          { cpf: { in: candidates.map((c) => c.cpf) } },
          { email: { in: candidates.map((c) => c.email) } },
        ],
      },
      select: {
        cpf: true,
        email: true,
      },
    });

    const existingCpf = new Set(existingContacts.map((c) => c.cpf));
    const existingEmail = new Set(existingContacts.map((c) => c.email));

    const toCreate = candidates
      .filter((c) => !existingCpf.has(c.cpf) && !existingEmail.has(c.email))
      .filter((c) => c.phone && isValidBrazilPhone(c.phone))
      .map((c) => ({
        userId: ownerUserId,
        cpf: c.cpf,
        name: c.name,
        email: c.email,
        phone: normalizePhoneDigits(c.phone!),
        contactUserId: c.id,
      }));

    if (toCreate.length > 0) {
      await this.prisma.emergencyContact.createMany({
        data: toCreate,
      });
    }

    return notFoundCpfs;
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

    if (!user || !user.active) {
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
    if (!user || !user.active) {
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
    if (!user || !user.active || !cpfOk) {
      throw new BadRequestException('Não foi possível redefinir. Confira e-mail e CPF.');
    }
    if (user.accountStatus === 'REJECTED') {
      throw new BadRequestException('Conta rejeitada');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, mustChangePassword: false },
      }),
      this.prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
    ]);
    return { message: 'Senha redefinida. Entre com a nova senha.' };
  }

  async deactivateAccount(userId: string, reason?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.active) {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { active: false },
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
      this.prisma.deviceToken.updateMany({
        where: {
          ownerType: 'USER',
          ownerId: userId,
        },
        data: {
          deviceId: null,
        },
      }),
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

    if (!user || !user.active) {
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

  private async tryMigrateLegacyInvitedPassword(
    user: {
      id: string;
      registrationSource: string;
      mustChangePassword: boolean;
      passwordHash: string;
    },
    providedPassword: string,
  ): Promise<boolean> {
    if (user.registrationSource !== 'INVITED') {
      return false;
    }

    if (!user.mustChangePassword) {
      return false;
    }

    if (providedPassword !== INVITED_INITIAL_PASSWORD) {
      return false;
    }

    for (const legacyPassword of INVITED_LEGACY_PASSWORDS) {
      const matchesLegacy = await this.comparePasswordSafely(
        legacyPassword,
        user.passwordHash,
        'Email ou senha inválidos',
      );

      if (!matchesLegacy) {
        continue;
      }

      const updatedHash = await bcrypt.hash(INVITED_INITIAL_PASSWORD, 10);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: updatedHash },
      });

      return true;
    }

    return false;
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
          select: { id: true, active: true },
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

    if (!matchedDevice.user.active) {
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
