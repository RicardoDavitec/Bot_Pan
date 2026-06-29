import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateStationDto, ReportStationPositionDto, UpdateStationDto } from './dto';
import { StationsService } from './stations.service';

@ApiTags('stations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stations')
export class StationsController {
  constructor(private readonly stationsService: StationsService) {}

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

  @Get('tracking-config')
  @ApiOperation({ summary: 'Configuracoes de rastreio GPS para o app mobile' })
  getTrackingConfig() {
    return this.stationsService.getTrackingConfig();
  }

  @Get('map')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Estacoes ativas com coordenadas para mapa ao vivo' })
  findMap() {
    return this.stationsService.findMap();
  }

  @Get()
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Lista estacoes cadastradas' })
  findAll() {
    return this.stationsService.findAll();
  }

  @Post()
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Cadastra estacao fixa ou movel' })
  create(@Body() dto: CreateStationDto) {
    return this.stationsService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza estacao' })
  update(@Param('id') id: string, @Body() dto: UpdateStationDto) {
    return this.stationsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Remove estacao' })
  remove(@Param('id') id: string) {
    return this.stationsService.remove(id);
  }

  @Post(':id/position')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza posicao de estacao movel (admin/teste)' })
  reportPosition(@Param('id') id: string, @Body() dto: ReportStationPositionDto) {
    return this.stationsService.reportPositionById(id, dto);
  }
}
