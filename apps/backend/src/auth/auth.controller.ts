import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Post,
  Request,
  SerializeOptions,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto, RegisterDto, RefreshDto } from './dto';

/**
 * AuthController gerencia endpoints de autenticação
 * POST /auth/login — login com email e senha
 * POST /auth/register — registra novo usuário- POST /auth/refresh — renova access token
 * POST /auth/logout — faz logout
 *
 * Respostas serializadas com class-transformer: tokens em snake_case (`access_token`, etc.)
 * para alinhar ao app Android.
 */
@ApiTags('auth')
@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ excludeExtraneousValues: true })
export class AuthController {
  constructor(private authService: AuthService) {}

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
        access_token: 'eyJhbGc...',
        refresh_token: 'eyJhbGc...',
        expires_in: 900,
        user: { id: 'uuid', name: 'Nome', email: 'a@b.com', role: 'USER', cpf: '00000000000' },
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
        access_token: 'eyJhbGc...',
        refresh_token: 'eyJhbGc...',
        expires_in: 900,
        user: { id: 'uuid', name: 'Nome', email: 'a@b.com', role: 'USER', cpf: '00000000000' },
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
        access_token: 'eyJhbGc...',
        refresh_token: 'eyJhbGc...',
        expires_in: 900,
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
}
