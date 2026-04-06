import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateNotificationLogDto } from './dto';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('logs')
  @ApiOperation({ summary: 'Registra o resultado de uma notificação de pânico' })
  @ApiResponse({ status: 201, description: 'Log de notificação registrado com sucesso' })
  create(@Request() req: { user: { id: string } }, @Body() dto: CreateNotificationLogDto) {
    return this.notificationsService.create(req.user.id, dto);
  }

  @Get('logs')
  @ApiOperation({ summary: 'Lista logs de notificação do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de logs de notificação' })
  findAll(
    @Request() req: { user: { id: string } },
    @Query('panicEventId') panicEventId?: string,
  ) {
    return this.notificationsService.findAll(req.user.id, panicEventId);
  }
}
