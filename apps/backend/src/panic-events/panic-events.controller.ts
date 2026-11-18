import {
  BadRequestException,
  ForbiddenException,
  Body,
  Controller,
  Get,
  Headers,
  Logger,
  MessageEvent,
  Param,
  Patch,
  Post,
  Query,
  Request,
  Res,
  Sse,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response as ExpressResponse } from 'express';
import { rmSync } from 'fs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Scopes } from '../auth/scopes.decorator';
import { CreatePanicEventDto, CreateSubEventDto, AcknowledgeAlertDto, SamuImportDto } from './dto';
import { PanicEventsService } from './panic-events.service';
import { PanicEventRoomService } from './panic-event-room.service';
import { LiveEventBusService } from './live-event-bus.service';
import { AudioViewer, PanicAudioService } from './panic-audio.service';
import {
  PANIC_AUDIO_MAX_BYTES,
  panicAudioStorage,
  rejectUnsupportedAudio,
  skipUnsupportedAudio,
  unsupportedAudio,
} from './audio-upload.config';
import { isAudioFile } from './audio-magic.util';

/** S1.P4: arquivo sem assinatura de áudio é apagado do disco. */
function keepOnlyRealAudio(file?: { path?: string; filename?: string }): string | undefined {
  if (!file?.path || !file.filename) return undefined;
  if (isAudioFile(file.path)) return file.filename;
  rmSync(file.path, { force: true });
  return undefined;
}

@ApiTags('panic-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('panic-events')
export class PanicEventsController {
  private readonly logger = new Logger(PanicEventsController.name);

  constructor(
    private readonly panicEventsService: PanicEventsService,
    private readonly room: PanicEventRoomService,
    private readonly panicAudio: PanicAudioService,
    private readonly liveBus: LiveEventBusService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: panicAudioStorage,
      fileFilter: skipUnsupportedAudio,
      limits: { fileSize: PANIC_AUDIO_MAX_BYTES },
    }),
  )
  // S4.P5 (SUG-019): contrato e JSON; o audio vai depois em POST /panic-events/:id/audio. O multipart
  // continua aceito so para APK antigo (nunca recusar alerta por formato).
  @ApiConsumes('application/json')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        latitude: { type: 'number' },
        longitude: { type: 'number' },
        accuracyM: { type: 'number' },
        capturedAt: { type: 'string', format: 'date-time' },
        eventType: { type: 'string', enum: ['PANIC', 'HEALTH'] },
        deviceIdentifier: { type: 'string' },
        triggerMode: { type: 'string', enum: ['DEFAULT', 'CAMOUFLAGE', 'HEALTH'] },
        healthRiskProfile: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
        audioDurationS: { type: 'number' },
        addressStreet: { type: 'string' },
        addressNeighborhood: { type: 'string' },
        addressCity: { type: 'string' },
        addressState: { type: 'string' },
      },
      required: ['latitude', 'longitude', 'accuracyM', 'capturedAt'],
    },
  })
  @ApiOperation({ summary: 'Cria um evento PANIC ou HEALTH do usuário autenticado' })
  @ApiResponse({ status: 201, description: 'Evento criado com sucesso' })
  async create(
    @Request() req: any,
    @Body() dto: CreatePanicEventDto,
    @UploadedFile() file?: any,
  ) {
    let audioFilename = keepOnlyRealAudio(file);
    if (file && !audioFilename) {
      this.logger.warn(`create: audio descartado (mime=${file.mimetype}); evento segue sem audio`);
    }
    if (audioFilename && !(await this.panicEventsService.hasAudioConsent(req.user.id))) {
      rmSync(file.path, { force: true });
      audioFilename = undefined;
      this.logger.warn('create: audio descartado sem consentimento de gravacao (RN-014); evento segue sem audio');
    }
    return this.panicEventsService.create(req.user.id, dto, audioFilename);
  }

  @Get()
  @ApiOperation({ summary: 'Lista eventos de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de eventos de pânico' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.panicEventsService.findAll(req.user.id);
  }

  @Get('received')
  @ApiOperation({ summary: 'Lista eventos de pânico recebidos por contatos de confiança' })
  @ApiResponse({ status: 200, description: 'Lista de eventos recebidos (so apos o aceite do vinculo; 50 por pagina; ?before=ISO para paginar)' })
  findReceived(
    @Request() req: { user: { id: string } },
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    return this.panicEventsService.findReceived(req.user.id, {
      limit: limit ? Number(limit) || undefined : undefined,
      before: before ? new Date(before) : undefined,
    });
  }

  @Get('received/:id')
  @ApiOperation({ summary: 'Busca um evento recebido por um contato autenticado' })
  @ApiResponse({ status: 200, description: 'Evento recebido encontrado' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado para este contato' })
  findReceivedOne(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.findReceivedOne(req.user.id, id);
  }

  @Get('received/:id/co-contacts')
  @ApiOperation({ summary: 'Lista co-contatos de emergencia do usuario que acionou o alerta' })
  @ApiResponse({ status: 200, description: 'Co-contatos encontrados' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado para este contato' })
  getCoContactsForReceived(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.panicEventsService.getCoContactsForReceivedEvent(req.user.id, id);
  }

  @Sse('stream')
  @UseGuards(RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @Scopes('events:read')
  @ApiOperation({ summary: 'Stream SSE de eventos em tempo real (replay por Last-Event-ID)' })
  stream(
    @Headers('last-event-id') lastEventIdHeader?: string,
    @Query('lastEventId') lastEventIdQuery?: string,
  ): Observable<MessageEvent> {
    // EventSource recriado pelo painel perde o header; a query cobre a reconexao manual.
    const lastEventId = Number(lastEventIdHeader ?? lastEventIdQuery);
    return this.liveBus.stream(Number.isFinite(lastEventId) && lastEventId > 0 ? lastEventId : 0).pipe(
      map((msg) => ({ ...(msg.seq != null ? { id: String(msg.seq) } : {}), data: msg.data }) as MessageEvent),
    );
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @Scopes('events:read')
  @ApiOperation({ summary: '[Admin] Lista todos os eventos com filtros de periodo e quantidade' })
  @ApiResponse({ status: 200, description: 'Lista de eventos' })
  findAllForAdmin(
    @Query('limit') limit?: string,
    @Query('since') since?: string,
    @Query('until') until?: string,
  ) {
    return this.panicEventsService.findAllForAdmin({
      limit: limit ? parseInt(limit, 10) : undefined,
      since: since ? new Date(since) : undefined,
      until: until ? new Date(until) : undefined,
    });
  }

  @Patch(':id/samu-import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Scopes('events:ack')
  @ApiOperation({ summary: '[M2M SAMU] Marca evento importado na CRU' })
  markImportedBySamu(@Param('id') id: string, @Body() dto: SamuImportDto) {
    return this.panicEventsService.markImportedBySamu(id, dto);
  }

  @Get('rooms')
  @ApiOperation({ summary: 'Pedidos abertos com sala de comunicacao' })
  listRooms(@Request() req: { user: { id: string } }) {
    return this.room.listRooms(req.user.id);
  }

  @Get('rooms/pending')
  @ApiOperation({ summary: 'Salas abertas por outra pessoa desde o instante informado' })
  pendingRooms(@Request() req: { user: { id: string } }, @Query('since') since?: string) {
    const from = since ? new Date(since) : new Date(Date.now() - 15_000);
    return this.room.pendingRoomAlarms(req.user.id, Number.isNaN(from.getTime()) ? new Date() : from);
  }

  @Get(':id/room')
  @ApiOperation({ summary: 'Sala comum do evento de socorro' })
  getRoom(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.room.getRoom(req.user.id, id);
  }

  @Post(':id/camouflage-chat-opt-in')
  @ApiOperation({
    summary: 'Titular libera chat em evento CAMOUFLAGE (RN-045)',
    description: 'Exige acknowledgeRisk=true. Audita ciência versionada.',
  })
  optInCamouflageChat(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() body: { acknowledgeRisk?: boolean },
  ) {
    return this.room.optInCamouflageChat(req.user.id, id, body?.acknowledgeRisk === true);
  }

  @Post(':id/room/open')
  @ApiOperation({ summary: 'Cria a sala de comunicacao do pedido e avisa os demais' })
  openRoom(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.room.openRoom(req.user.id, id);
  }

  @Post(':id/room')
  @ApiOperation({ summary: 'Mensagem na sala comum do evento' })
  postRoom(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() body: { body?: string },
  ) {
    return this.room.postGroup(req.user.id, id, body.body ?? '');
  }

  @Get(':id/room/pair')
  @ApiOperation({ summary: 'Conversa entre duas pessoas do evento' })
  getPair(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Query('peerUserId') peerUserId: string,
  ) {
    return this.room.getPair(req.user.id, id, peerUserId);
  }

  @Post(':id/room/pair')
  @ApiOperation({ summary: 'Mensagem entre duas pessoas do evento' })
  postPair(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() body: { peerUserId?: string; body?: string },
  ) {
    return this.room.postPair(req.user.id, id, body.peerUserId ?? '', body.body ?? '');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um evento de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Evento encontrado' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  findOne(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.findOne(req.user.id, id);
  }

  @Get(':id/audio')
  @ApiOperation({ summary: 'Transmite o audio do evento (exige vinculo com o evento)' })
  @ApiResponse({ status: 200, description: 'Audio do acionamento' })
  @ApiResponse({ status: 404, description: 'Sem audio ou sem vinculo com o evento' })
  async getAudio(
    @Request() req: { user: AudioViewer },
    @Param('id') id: string,
    @Res() res: ExpressResponse,
  ) {
    const { stream, contentType } = await this.panicAudio.open(req.user, id);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  }

  @Get(':id/notification-status')
  @ApiOperation({ summary: 'Retorna status de notificacao por contato do evento de pânico' })
  @ApiResponse({ status: 200, description: 'Status por contato' })
  getNotificationStatus(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.getNotificationStatus(req.user.id, id);
  }

  @Post(':id/read')
  @ApiOperation({ summary: 'Marca evento de pânico como lido pelo contato autenticado' })
  @ApiResponse({ status: 201, description: 'Leitura registrada com sucesso' })
  markAsRead(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.markAsRead(req.user.id, id);
  }

  @Post(':id/acknowledge-alert')
  @ApiOperation({ summary: 'Contato reconhece alerta de pânico (aceitar/rejeitar) com áudio em loop' })
  @ApiResponse({ status: 201, description: 'Alerta reconhecido com sucesso' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  @ApiResponse({ status: 403, description: 'Contato não autorizado para este evento' })
  acknowledgeAlert(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: AcknowledgeAlertDto,
  ) {
    return this.panicEventsService.acknowledgeAlert(req.user.id, id, dto.status);
  }

  @Post(':id/acknowledge')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Reconhece evento no painel administrativo' })
  @ApiResponse({ status: 201, description: 'Evento reconhecido com sucesso' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  acknowledgeByAdmin(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.acknowledgeByAdmin(req.user.id, id);
  }

  @Post(':id/sub-event')
  @ApiOperation({ summary: 'Registra sub-evento no evento principal ativo (interruptor ON)' })
  @ApiResponse({ status: 201, description: 'Sub-evento registrado com sucesso' })
  @ApiResponse({ status: 400, description: 'Evento fechado ou payload invalido' })
  @ApiResponse({ status: 404, description: 'Evento nao encontrado' })
  createSubEvent(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CreateSubEventDto,
  ) {
    return this.panicEventsService.createSubEvent(req.user.id, id, dto);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Fecha um evento de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Evento de pânico fechado com sucesso' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  close(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.close(req.user.id, id);
  }

  @Post(':id/audio')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: panicAudioStorage,
      fileFilter: rejectUnsupportedAudio,
      limits: { fileSize: PANIC_AUDIO_MAX_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { audio: { type: 'string', format: 'binary' } }, required: ['audio'] } })
  @ApiOperation({ summary: 'Anexa o áudio a um evento já criado (o alerta não espera o upload)' })
  @ApiResponse({ status: 201, description: 'Áudio anexado' })
  @ApiResponse({ status: 400, description: 'Arquivo de áudio obrigatório' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  uploadAudio(
    @Request() req: any,
    @Param('id') id: string,
    @UploadedFile() file?: any,
  ) {
    return this.attachAudio(req.user.id, id, file);
  }

  /** Alias legado (APK ate 2.25) de POST :id/audio. */
  @Patch(':id/audio')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: panicAudioStorage,
      fileFilter: rejectUnsupportedAudio,
      limits: { fileSize: PANIC_AUDIO_MAX_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Legado: use POST /panic-events/:id/audio', deprecated: true })
  updateAudio(
    @Request() req: any,
    @Param('id') id: string,
    @UploadedFile() file?: any,
  ) {
    return this.attachAudio(req.user.id, id, file);
  }

  private async attachAudio(userId: string, id: string, file?: any) {
    if (!file?.filename) {
      throw new BadRequestException('Arquivo de áudio obrigatório');
    }
    const audioFilename = keepOnlyRealAudio(file);
    if (!audioFilename) throw unsupportedAudio(file.mimetype);
    if (!(await this.panicEventsService.hasAudioConsent(userId))) {
      rmSync(file.path, { force: true });
      throw new ForbiddenException('Consentimento de gravação de áudio não concedido');
    }
    return this.panicEventsService.updateAudio(userId, id, audioFilename);
  }

}
