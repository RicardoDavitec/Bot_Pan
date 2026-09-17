import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SamuSosService } from './samu-sos.service';
import { SamuChatService } from './samu-chat.service';
import { RequestSamuSosDto } from './dto/request-samu-sos.dto';
import { ListSamuChatQuery, PostSamuChatDto } from './dto/samu-chat.dto';

@ApiTags('integrations')
@Controller('integrations/samu')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SamuIntegrationsController {
  constructor(
    private readonly samuCapabilities: SamuCapabilitiesService,
    private readonly samuSos: SamuSosService,
    private readonly samuChat: SamuChatService,
  ) {}

  /** I2.P1 — JWT do usuário Bot_Pan. Sem secret. Timeout/erro = fail-closed. */
  @Get('capabilities')
  @ApiOperation({ summary: 'Flags SAMU (SOS/chat/192) sem PII' })
  getCapabilities() {
    return this.samuCapabilities.getCapabilities();
  }

  /** I4.P1 — JWT humano; backend assina identidade no M2M. */
  @Post('sos')
  @ApiOperation({ summary: 'Pedido de socorro CRU (GPS). 403 se SAMU off.' })
  requestSos(@Request() req: { user: { id: string } }, @Body() dto: RequestSamuSosDto) {
    return this.samuSos.requestSos(req.user.id, dto);
  }

  /** I4.P2 — mensagens da ocorrência SAMU. */
  @Get('chat')
  @ApiOperation({ summary: 'Lista chat CRU da ocorrencia ligada' })
  listChat(@Request() req: { user: { id: string } }, @Query() query: ListSamuChatQuery) {
    return this.samuChat.list(req.user.id, query.attendanceId, query.after);
  }

  @Post('chat')
  @ApiOperation({ summary: 'Envia mensagem ao chat CRU' })
  postChat(@Request() req: { user: { id: string } }, @Body() dto: PostSamuChatDto) {
    return this.samuChat.post(req.user.id, dto);
  }
}
