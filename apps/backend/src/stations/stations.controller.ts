import {
  Body,
  Controller,
  Delete,
  Get,
  MessageEvent,
  Param,
  Patch,
  Post,
  Request,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Scopes } from '../auth/scopes.decorator';
import { CreateStationDto, ReportStationPositionDto, ReportStationPositionsBatchDto, UpdateStationDto } from './dto';
import { StationsService } from './stations.service';
import { StationsStreamService } from './stations-stream.service';

@ApiTags('stations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stations')
export class StationsController {
  constructor(
    private readonly stationsService: StationsService,
    private readonly stationsStream: StationsStreamService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Estacao movel vinculada ao usuario autenticado (mobile rastreador)' })
  findMe(@Request() req: { user: { id: string } }) {
    return this.stationsService.findTrackerStation(req.user.id);
  }

  @Post('me/position')
  @ApiOperation({ summary: 'Reporta posicao GPS da estacao movel do usuario autenticado' })
  reportMyPosition(
    @Request() req: { user: { id: string } },
    @Body() dto: ReportStationPositionDto,
  ) {
    return this.stationsService.reportPositionForTracker(req.user.id, dto);
  }

  @Post('me/positions/batch')
  @ApiOperation({ summary: 'Envia lote de posicoes GPS (fila offline do rastreador)' })
  reportMyPositionsBatch(
    @Request() req: { user: { id: string } },
    @Body() dto: ReportStationPositionsBatchDto,
  ) {
    return this.stationsService.reportPositionsBatchForTracker(req.user.id, dto);
  }

  @Get('tracking-config')
  @ApiOperation({ summary: 'Configuracoes de rastreio GPS para o app mobile' })
  getTrackingConfig() {
    return this.stationsService.getTrackingConfig();
  }

  @Get('map')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @Scopes('stations:read')
  @ApiOperation({ summary: 'Estacoes ativas com coordenadas para mapa ao vivo' })
  findMap() {
    return this.stationsService.findMap();
  }

  @Sse('stream')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Stream SSE de atualizacoes de estacoes moveis no mapa' })
  stream(): Observable<MessageEvent> {
    return this.stationsStream.updates$.pipe(
      map((event) => ({ data: event }) as MessageEvent),
    );
  }

  @Get()
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Lista estacoes cadastradas' })
  findAll() {
    return this.stationsService.findAll();
  }

  @Post()
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Cadastra estacao fixa ou movel' })
  create(@Body() dto: CreateStationDto) {
    return this.stationsService.create(dto);
  }

  @Patch(':id')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza estacao' })
  update(@Param('id') id: string, @Body() dto: UpdateStationDto) {
    return this.stationsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Remove estacao' })
  remove(@Param('id') id: string) {
    return this.stationsService.remove(id);
  }

  @Post(':id/position')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza posicao de estacao movel (admin/teste)' })
  reportPosition(@Param('id') id: string, @Body() dto: ReportStationPositionDto) {
    return this.stationsService.reportPositionById(id, dto);
  }
}
