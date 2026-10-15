import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateUserDto, UpdateUserDto, UpdateAccountStatusDto } from './dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OPERADOR', 'ADMIN_MASTER')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso' })
  @ApiResponse({ status: 409, description: 'Email ou CPF já registrado' })
  create(@Body() dto: CreateUserDto, @Request() req: { user: { id: string; role: string; service?: string } }) {
    return this.usersService.create(dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'Lista usuários' })
  @ApiResponse({ status: 200, description: 'Lista de usuários' })
  findAll(@Request() req: { user: { role: string; service?: string } }) {
    return this.usersService.findAll(req.user);
  }

  @Get('search')
  @ApiOperation({ summary: 'Busca usuarios por nome, email ou CPF' })
  search(
    @Query('q') q?: string,
    @Query('service') service?: string,
    @Query('role') role?: string,
    @Query('limit') limit?: string,
    @Query('eligibleHealthTitular') eligibleHealthTitular?: string,
  ) {
    return this.usersService.search({
      q,
      service,
      role,
      limit: limit ? Number(limit) : undefined,
      eligibleHealthTitular: eligibleHealthTitular === '1' || eligibleHealthTitular === 'true',
    });
  }

  @Get('pending')
  @ApiOperation({ summary: 'Lista usuários com cadastro pendente de aprovação' })
  @ApiResponse({ status: 200, description: 'Lista de usuários pendentes' })
  findPending() {
    return this.usersService.findPending();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca usuário por id' })
  @ApiResponse({ status: 200, description: 'Usuário encontrado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um usuário' })
  @ApiResponse({ status: 200, description: 'Usuário atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Request() req: { user: { id: string; role: string; service?: string } },
  ) {
    return this.usersService.update(id, dto, req.user);
  }

  @Patch(':id/force-password-change')
  @ApiOperation({ summary: 'Força a troca de senha no próximo acesso (contingência)' })
  @ApiResponse({ status: 200, description: 'Troca obrigatória marcada' })
  forcePasswordChange(
    @Param('id') id: string,
    @Request() req: { user: { id: string; role: string; service?: string } },
  ) {
    return this.usersService.forcePasswordChange(id, req.user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Aprova ou rejeita usuario pendente dentro do perfil do operador' })
  @ApiResponse({ status: 200, description: 'Status atualizado' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAccountStatusDto,
    @Request() req: { user: { id: string; role: string; service?: string } },
  ) {
    return this.usersService.updateAccountStatus(id, dto.accountStatus, req.user, {
      role: dto.role,
      contact: dto.contact,
      service: dto.service,
      sigsMatricula: dto.sigsMatricula,
      rejectedReason: dto.rejectedReason,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um usuário' })
  @ApiResponse({ status: 200, description: 'Usuário removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  remove(@Param('id') id: string, @Request() req: { user: { role: string; service?: string } }) {
    return this.usersService.remove(id, req.user);
  }
}