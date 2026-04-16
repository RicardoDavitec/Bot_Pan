import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto, RefreshDto } from './dto';
import {
  AuthSessionResponseDto,
  AuthTokensResponseDto,
  LogoutResponseDto,
} from './dto/responses';

/**
 * AuthService gerencia autenticação, JWT, refresh tokens e registros
 */
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Faz login com email e senha
   * Valida credenciais e retorna access token + refresh token
   */
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    if (!user.active) {
      throw new UnauthorizedException('Usuário inativo');
    }

    const tokens = await this.generateTokens(user.id);
    return plainToInstance(
      AuthSessionResponseDto,
      { ...tokens, user: this.toPublicUserPlain(user) },
      { excludeExtraneousValues: false },
    );
  }

  /**
   * Registra novo usuário com email, CPF, nome e senha
   */
  async register(dto: RegisterDto) {
    // Verifica se email já existe
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email já registrado');
    }

    // Verifica se CPF já existe
    const existingCpf = await this.prisma.user.findUnique({
      where: { cpf: dto.cpf },
    });
    if (existingCpf) {
      throw new ConflictException('CPF já registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.prisma.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          cpf: dto.cpf,
          passwordHash,
          role: 'USER',
          active: true,
          supportOnly: false,
          registrationSource: dto.registrationSource ?? 'SELF_REGISTERED',
        },
      });

      const tokens = await this.generateTokens(user.id);
      return plainToInstance(
        AuthSessionResponseDto,
        { ...tokens, user: this.toPublicUserPlain(user) },
        { excludeExtraneousValues: false },
      );
    } catch (error) {
      throw new BadRequestException('Erro ao registrar usuário');
    }
  }

  /**
   * Faz refresh do access token usando refresh token
   */
  async refresh(dto: RefreshDto) {
    let payload;
    try {
      payload = this.jwtService.verify(dto.refresh_token, {
        secret: this.configService.get('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const storedToken = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token não encontrado ou expirado');
    }

    // Verifica se o token matches com o hash armazenado
    const isTokenValid = await bcrypt.compare(dto.refresh_token, storedToken.tokenHash);
    if (!isTokenValid) {
      throw new UnauthorizedException('Refresh token não encontrado ou expirado');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: storedToken.userId },
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    const tokens = await this.generateTokens(user.id);
    return plainToInstance(AuthTokensResponseDto, tokens, { excludeExtraneousValues: false });
  }

  /**
   * Faz logout invalidando refresh token
   */
  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
    return plainToInstance(LogoutResponseDto, { message: 'Logout realizado com sucesso' });
  }

  /** Remove campos sensíveis para o payload enviado ao app. */
  private toPublicUserPlain(user: { passwordHash: string } & Record<string, unknown>) {
    const { passwordHash: _passwordHash, ...rest } = user;
    return rest;
  }

  /**
   * Gera access token + refresh token para um usuário
   */
  private async generateTokens(userId: string) {
    const accessToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: '15m',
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
      expiresIn: 900, // 15 minutos em segundos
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

    return user;
  }
}
