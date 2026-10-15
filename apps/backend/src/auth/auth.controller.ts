import { Body, Controller, Post, Get, Patch, Put, UseGuards, Request, Req } from '@nestjs/common';
import type { Request as ExpressRequest } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import {
  LoginDto,
  RegisterDto,
  RefreshDto,
  DeviceSigninDto,
  RegisterDeviceSigninTokenDto,
  ChangePasswordDto,
  PasswordCompleteDto,
  PasswordStartDto,
  DeactivateAccountDto,
  ServiceTokenDto,
  AudioConsentDto,
} from './dto';
import { UsersService } from '../users/users.service';
import { PasswordRecoveryService } from './password-recovery.service';
import { isPasswordExpired } from './password-policy';
import { requestOrigin } from '../common/request-origin';

/**
 * AuthController gerencia endpoints de autenticação
 * POST /auth/login — login com email e senha
 * POST /auth/register — registra novo usuário- POST /auth/refresh — renova access token
 * POST /auth/logout — faz logout
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private passwordRecovery: PasswordRecoveryService,
  ) {}

  /**
   * Login com email e senha
   */
  @Post('login')
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  @ApiOperation({ summary: 'Faz login com email e senha' })
  @ApiResponse({
    status: 200,
    description: 'Login bem-sucedido',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 7200,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Email ou senha inválidos' })
  async login(@Body() dto: LoginDto, @Req() req: ExpressRequest) {
    return this.authService.login(dto, requestOrigin(req));
  }

  @Post('password/start')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Esqueci a senha / reativar conta: envia código SMS (resposta neutra)' })
  async passwordStart(@Body() dto: PasswordStartDto) {
    return this.passwordRecovery.start(dto.identifier);
  }

  @Post('password/complete')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Confirma código SMS e define nova senha (reativa conta inativa)' })
  @ApiResponse({ status: 400, description: 'Código inválido, expirado ou tentativas esgotadas' })
  async passwordComplete(@Body() dto: PasswordCompleteDto) {
    return this.passwordRecovery.complete(dto.identifier, dto.code, dto.newPassword);
  }

  /**
   * Token M2M (client_credentials) para integrações servidor-a-servidor.
   */
  @Post('service/token')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Emite JWT de serviço (client_credentials)' })
  @ApiResponse({
    status: 200,
    description: 'Token emitido',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        expiresIn: 3600,
        tokenType: 'Bearer',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Credenciais de cliente inválidas' })
  async serviceToken(@Body() dto: ServiceTokenDto) {
    return this.authService.issueServiceToken(dto);
  }

  /**
   * Registra novo usuário
   */
  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @ApiOperation({ summary: 'Registra novo usuário' })
  @ApiResponse({
    status: 201,
    description: 'Usuário registrado com sucesso',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 7200,
      },
    },
  })
  @ApiResponse({ status: 409, description: 'Email ou CPF já registrado' })
  async register(@Body() dto: RegisterDto, @Req() req: ExpressRequest) {
    return this.authService.register(dto, requestOrigin(req));
  }

  /**
   * Renova access token usando refresh token
   */
  @Post('refresh')
  @ApiOperation({ summary: 'Renova access token com refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Token renovado com sucesso',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 7200,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Refresh token inválido' })
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto);
  }

  /**
   * Faz logout invalidando refresh token
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Faz logout do usuário' })
  @ApiResponse({ status: 200, description: 'Logout realizado' })
  async logout(@Request() req: any) {
    return this.authService.logout(req.user.id);
  }

  /**
   * Retorna dados do usuário autenticado
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retorna dados do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Dados do usuário' })
  async me(@Request() req: any) {
    return this.presentUser(req.user.id);
  }

  /** S4.P8 (RN-014): concede ou revoga o consentimento especifico de gravacao de audio no alerta. */
  @Put('me/audio-consent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Concede ou revoga o consentimento de gravação de áudio no alerta' })
  async audioConsent(@Request() req: any, @Body() dto: AudioConsentDto) {
    await this.authService.setAudioConsent(req.user.id, dto, requestOrigin(req));
    return this.presentUser(req.user.id);
  }

  @Get('client-info')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'IP da sessao para o rodape do painel' })
  clientInfo(@Req() req: ExpressRequest) {
    const forwarded = req.headers['x-forwarded-for'];
    const forwardedIp = typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined;
    const ip = forwardedIp || req.ip || req.socket?.remoteAddress || 'desconhecido';
    return { ip, serverTime: new Date().toISOString() };
  }

  /**
   * Atualiza dados do usuário autenticado
   */
  @Post('me/sigs-cadastro')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Busca cadastro SIGS do usuário autenticado por CPF ou nome similar' })
  lookupSigsCadastro(@Request() req: { user: { id: string } }) {
    return this.authService.lookupSigsCadastro(req.user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza dados do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Dados atualizados' })
  async updateMe(@Request() req: any, @Body() body: any) {
    const allowed = (({ name, email, cpf, password, cep, street, number, complement, neighborhood, city, state }) => ({
      name,
      email,
      cpf,
      password,
      cep,
      street,
      number,
      complement,
      neighborhood,
      city,
      state,
    }))(body);

    const hasProfile = Object.values(allowed).some((value) => value !== undefined);
    if (hasProfile) await this.usersService.update(req.user.id, allowed);
    await this.usersService.patchRoomPreferences(req.user.id, {
      roomToolEnabled: body?.roomToolEnabled,
      roomJoinEnabled: body?.roomJoinEnabled,
      roomPrivateEnabled: body?.roomPrivateEnabled,
    });
    await this.usersService.patchSigsSearchEnabled(req.user.id, body?.sigsSearchEnabled);
    return this.presentUser(req.user.id);
  }

  private async presentUser(id: string) {
    const user = await this.usersService.findOne(id);
    const roomToolOpen = await this.usersService.roomToolOpenFor(user);
    const mustChangePassword = Boolean(user.mustChangePassword) || isPasswordExpired(user.passwordChangedAt);
    return { ...user, mustChangePassword, roomToolOpen };
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Altera a senha do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Senha alterada com sucesso' })
  async changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }

  @Post('deactivate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Inativa a conta do usuário autenticado sem apagar histórico' })
  @ApiResponse({ status: 200, description: 'Conta inativada com sucesso' })
  async deactivateAccount(@Request() req: any, @Body() dto: DeactivateAccountDto) {
    return this.authService.deactivateAccount(req.user.id, dto.reason);
  }

  /**
   * Registra (ou rotaciona) o token de auto-login de um dispositivo.
   * Requer usuário autenticado. Retorna o token bruto UMA vez — armazenar em SecureStore.
   */
  @Post('device-signin-token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Registra token de auto-login por dispositivo' })
  @ApiResponse({
    status: 201,
    description: 'Token registrado',
    schema: {
      example: {
        signinToken: 'abc123...',
        expiresAt: '2026-07-01T00:00:00.000Z',
        message: 'Token registrado. Armazene em SecureStore — não será exibido novamente.',
      },
    },
  })
  async registerDeviceSigninToken(
    @Request() req: any,
    @Body() dto: RegisterDeviceSigninTokenDto,
  ) {
    return this.authService.registerDeviceSigninToken(req.user.id, dto);
  }

  /**
   * Auto-login por token de dispositivo (sem senha).
   * Rota pública — o app envia o token bruto do SecureStore.
   */
  @Post('device-signin')
  @ApiOperation({ summary: 'Auto-login via token de dispositivo armazenado em SecureStore' })
  @ApiResponse({
    status: 200,
    description: 'JWT emitido com sucesso',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 7200,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async deviceSignin(@Body() dto: DeviceSigninDto) {
    return this.authService.deviceSignin(dto);
  }
}
