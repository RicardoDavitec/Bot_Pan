import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateAuditLogDto } from './dto';
import { AuditService } from './audit.service';

@ApiTags('audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Post('logs')
  @ApiOperation({ summary: 'Registra um evento de auditoria básico' })
  @ApiResponse({ status: 201, description: 'Log de auditoria registrado com sucesso' })
  create(@Request() req: { user: { id: string } }, @Body() dto: CreateAuditLogDto) {
    return this.auditService.create(req.user.id, dto);
  }

  @Get('logs')
  @ApiOperation({ summary: 'Lista os logs de auditoria do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de logs de auditoria' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.auditService.findAll(req.user.id);
  }
}
