import { Body, Controller, Post, Get, Patch, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto, RegisterDto, RefreshDto } from './dto';
import { UsersService } from '../users/users.service';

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
  ) {}

  /**
   * Login com email e senha
   */
  @Post('login')
  @ApiOperation({ summary: 'Faz login com email e senha' })
  @ApiResponse({
    status: 200,
    description: 'Login bem-sucedido',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 900,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Email ou senha inválidos' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /**
   * Registra novo usuário
   */
  @Post('register')
  @ApiOperation({ summary: 'Registra novo usuário' })
  @ApiResponse({
    status: 201,
    description: 'Usuário registrado com sucesso',
    schema: {
      example: {
        accessToken: 'eyJhbGc...',
        refreshToken: 'eyJhbGc...',
        expiresIn: 900,
      },
    },
  })
  @ApiResponse({ status: 409, description: 'Email ou CPF já registrado' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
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
        expiresIn: 900,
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
    return this.usersService.findOne(req.user.id);
  }

  /**
   * Atualiza dados do usuário autenticado
   */
  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza dados do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Dados atualizados' })
  async updateMe(@Request() req: any, @Body() body: any) {
    return this.usersService.update(req.user.id, body);
  }
}
