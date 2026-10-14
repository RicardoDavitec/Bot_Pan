import {
  BadRequestException,
  Body,
  Controller,
  Get,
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
import { diskStorage } from 'multer';
import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import { extname } from 'path';
import { mkdirSync } from 'fs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Scopes } from '../auth/scopes.decorator';
import { CreatePanicEventDto, CreateSubEventDto, AcknowledgeAlertDto, SamuImportDto } from './dto';
import { PanicEventsService } from './panic-events.service';
import { PanicEventRoomService } from './panic-event-room.service';
import { AudioViewer, PanicAudioService } from './panic-audio.service';
import { panicAudioDir } from './panic-audio.paths';

function ensurePanicAudioDir() {
  const dir = panicAudioDir();
  mkdirSync(dir, { recursive: true });
  return dir;
}

@ApiTags('panic-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('panic-events')
export class PanicEventsController {
  constructor(
    private readonly panicEventsService: PanicEventsService,
    private readonly room: PanicEventRoomService,
    private readonly panicAudio: PanicAudioService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: (
          _req: ExpressRequest,
          _file: any,
          cb: (error: Error | null, destination: string) => void,
        ) => {
          cb(null, ensurePanicAudioDir());
        },
        filename: (
          _req: ExpressRequest,
          file: any,
          cb: (error: Error | null, filename: string) => void,
        ) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const extension = extname(file.originalname || '') || '.m4a';
          cb(null, `panic-${suffix}${extension}`);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('application/json', 'multipart/form-data')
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
        audio: { type: 'string', format: 'binary' },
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
  create(
    @Request() req: any,
    @Body() dto: CreatePanicEventDto,
    @UploadedFile() file?: any,
  ) {
    return this.panicEventsService.create(req.user.id, dto, file?.filename);
  }

  @Get()
  @ApiOperation({ summary: 'Lista eventos de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de eventos de pânico' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.panicEventsService.findAll(req.user.id);
  }

  @Get('received')
  @ApiOperation({ summary: 'Lista eventos de pânico recebidos por contatos de confiança' })
  @ApiResponse({ status: 200, description: 'Lista de eventos recebidos' })
  findReceived(@Request() req: { user: { id: string } }) {
    return this.panicEventsService.findReceived(req.user.id);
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
  @ApiOperation({ summary: 'Stream SSE de novos eventos de pânico/saúde em tempo real' })
  stream(): Observable<MessageEvent> {
    return this.panicEventsService.events$.pipe(
      map((event) => ({ data: event }) as MessageEvent),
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

  @Patch(':id/audio')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: (
          _req: ExpressRequest,
          _file: any,
          cb: (error: Error | null, destination: string) => void,
        ) => {
          cb(null, ensurePanicAudioDir());
        },
        filename: (
          _req: ExpressRequest,
          file: any,
          cb: (error: Error | null, filename: string) => void,
        ) => {
          const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const extension = extname(file.originalname || '') || '.m4a';
          cb(null, `panic-${suffix}${extension}`);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Anexa ou substitui o áudio de um evento de pânico existente' })
  @ApiResponse({ status: 200, description: 'Áudio atualizado com sucesso' })
  @ApiResponse({ status: 400, description: 'Arquivo de áudio obrigatório' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  updateAudio(
    @Request() req: any,
    @Param('id') id: string,
    @UploadedFile() file?: any,
  ) {
    if (!file?.filename) {
      throw new BadRequestException('Arquivo de áudio obrigatório');
    }
    return this.panicEventsService.updateAudio(req.user.id, id, file.filename);
  }

}
