import { Body, Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { RolesGuard } from '../../auth/roles.guard';
import { Roles } from '../../auth/roles.decorator';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SamuSosService } from './samu-sos.service';
import { SamuChatService } from './samu-chat.service';
import { SamuSigsProxyService } from './samu-sigs-proxy.service';
import {
  caregiverModeEnabled,
  chatIntegratedUiMode,
  operatorProfilesEnabled,
} from '../../config/feature-flags';
import { RequestSamuSosDto } from './dto/request-samu-sos.dto';
import { ListSamuChatQuery, PostSamuChatDto } from './dto/samu-chat.dto';

@ApiTags('integrations')
@Controller('integrations/samu')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SamuIntegrationsController {
  constructor(
    private readonly samuCapabilities: SamuCapabilitiesService,
    private readonly samuSos: SamuSosService,
    private readonly samuChat: SamuChatService,
    private readonly samuSigs: SamuSigsProxyService,
  ) {}

  /** I2.P1 — JWT do usuário Bot_Pan. Sem secret. Timeout/erro = fail-closed. */
  @Get('capabilities')
  @ApiOperation({ summary: 'Flags SAMU (SOS/chat/192) sem PII' })
  async getCapabilities() {
    const caps = await this.samuCapabilities.getCapabilities();
    return {
      ...caps,
      client: {
        operatorProfilesEnabled: operatorProfilesEnabled(),
        caregiverModeEnabled: caregiverModeEnabled(),
        chatIntegratedUi: chatIntegratedUiMode(),
      },
    };
  }

  /** I4.P1 — JWT humano; backend assina identidade no M2M. */
  @Post('sos')
  @ApiOperation({ summary: 'Pedido de socorro CRU (GPS). 403 se SAMU off.' })
  requestSos(@Request() req: { user: { id: string } }, @Body() dto: RequestSamuSosDto) {
    return this.samuSos.requestSos(req.user.id, dto);
  }

  /** PF1.P5 — para quem o usuário pode pedir socorro (ele mesmo e titulares apoiados). */
  @Get('sos/patients')
  @ApiOperation({ summary: 'Opcoes de paciente do SOS (Para mim / Para titular)' })
  listSosPatients(@Request() req: { user: { id: string } }) {
    return this.samuSos.listPatientOptions(req.user.id);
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

  @Get('sigs/patients/search-types')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Tipos de busca SIGS (proxy M2M SAMU, RF4.P2)' })
  sigsSearchTypes() {
    return this.samuSigs.searchTypes();
  }

  @Get('sigs/patients/search')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Busca paciente SIGS igual a TARM (proxy M2M)' })
  sigsSearch(
    @Query('type') type?: string,
    @Query('q') q?: string,
    @Query('op') op?: string,
    @Query('birthDate') birthDate?: string,
  ) {
    return this.samuSigs.search({ type, q, op, birthDate });
  }

  @Get('sigs/patients/by-matricula/:matricula/profile')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Perfil SIGS por matricula (proxy M2M)' })
  sigsProfile(@Param('matricula') matricula: string) {
    return this.samuSigs.profile(matricula);
  }
}
