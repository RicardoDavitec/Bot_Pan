import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCaregiverDto, UpdateCaregiverDto } from './dto';
import {
  CreateHireRequestDto,
  DirectMessageDto,
  ReplaceDayScheduleDto,
  SearchCaregiversDto,
} from './dto/caregiver-marketplace.dto';
import { CaregiverMarketplaceService } from './caregiver-marketplace.service';
import { CaregiversService } from './caregivers.service';
import { ForbiddenException } from '@nestjs/common';
import { canActorManageCaregivers } from '../admin/admin-scope';

@ApiTags('caregivers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('caregivers')
export class CaregiversController {
  constructor(
    private readonly caregiversService: CaregiversService,
    private readonly marketplace: CaregiverMarketplaceService,
  ) {}

  private assertCaregiverAdmin(actor: { role: string; service?: string }) {
    if (!canActorManageCaregivers(actor)) {
      throw new ForbiddenException('Sem permissao para gerir cuidadores');
    }
  }

  @Get('me')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Perfil do cuidador autenticado (mobile)' })
  findMe(@Request() req: { user: { id: string } }) {
    return this.caregiversService.findMe(req.user.id);
  }

  @Get('me/health-users/search')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Busca titulares HEALTH para vinculo self-service' })
  searchHealthUsers(
    @Request() req: { user: { id: string } },
    @Query('q') q?: string,
  ) {
    return this.caregiversService.searchHealthUsersForMe(req.user.id, q);
  }

  @Post('me/health-users')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Vincula titular HEALTH ao cuidador autenticado' })
  linkHealthUser(
    @Request() req: { user: { id: string } },
    @Body() body: { healthUserId: string },
  ) {
    return this.caregiversService.linkHealthUserMe(req.user.id, body.healthUserId);
  }

  @Delete('me/health-users/:healthUserId')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Remove titular HEALTH do cuidador autenticado' })
  unlinkHealthUser(
    @Request() req: { user: { id: string } },
    @Param('healthUserId') healthUserId: string,
  ) {
    return this.caregiversService.unlinkHealthUserMe(req.user.id, healthUserId);
  }

  @Get('transit-gap')
  @Roles('TITULAR', 'CONTATO', 'CUIDADOR', 'OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Intervalo mínimo entre titulares na escala' })
  transitGap() {
    return { minutes: this.marketplace.transitGapMinutes() };
  }

  @Get('search-context')
  @Roles('TITULAR', 'CONTATO', 'CUIDADOR')
  @ApiOperation({ summary: 'Titulares em nome de quem o usuário pode buscar cuidador' })
  searchContext(@Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } }) {
    return this.marketplace.searchContext(req.user);
  }

  @Post('available/search')
  @Roles('TITULAR', 'CONTATO')
  @ApiOperation({ summary: 'Busca cuidadores por nome e janelas de dia/horário' })
  searchAvailable(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Body() dto: SearchCaregiversDto,
  ) {
    return this.marketplace.search(req.user, dto);
  }

  @Post('hire-requests')
  @Roles('TITULAR', 'CONTATO')
  @ApiOperation({ summary: 'Pede inserção de horário; vale após aceite digital do cuidador' })
  createHire(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Body() dto: CreateHireRequestDto,
  ) {
    return this.marketplace.createHire(req.user, dto);
  }

  @Get('assignments')
  @Roles('TITULAR', 'CONTATO')
  @ApiOperation({ summary: 'Cuidadores já vinculados ao titular de saúde' })
  listAssignments(@Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } }) {
    return this.marketplace.listAssignments(req.user);
  }

  @Delete('assignments/:caregiverUserId')
  @Roles('TITULAR', 'CONTATO')
  @ApiOperation({ summary: 'Remove o vínculo do cuidador com o titular' })
  removeAssignment(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Param('caregiverUserId') caregiverUserId: string,
    @Query('titularUserId') titularUserId?: string,
  ) {
    return this.marketplace.removeAssignment(req.user, caregiverUserId, titularUserId);
  }

  @Delete('hire-requests/:id')
  @Roles('TITULAR', 'CONTATO')
  @ApiOperation({ summary: 'Cancela um pedido de horário ainda pendente' })
  cancelHire(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Param('id') id: string,
  ) {
    return this.marketplace.cancelHire(req.user, id);
  }

  @Get('hire-requests')
  @Roles('TITULAR', 'CONTATO', 'CUIDADOR')
  @ApiOperation({ summary: 'Lista solicitações de horário visíveis ao usuário' })
  listHires(@Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } }) {
    return this.marketplace.listHires(req.user);
  }

  @Post('me/hire-requests/:id/accept')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Aceite digital do cuidador' })
  acceptHire(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.marketplace.acceptHire(req.user.id, id);
  }

  @Post('me/hire-requests/:id/reject')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Recusa digital do cuidador' })
  rejectHire(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.marketplace.rejectHire(req.user.id, id);
  }

  @Put('me/schedules/day')
  @Roles('CUIDADOR')
  @ApiOperation({ summary: 'Substitui os blocos de um dia da escala do cuidador' })
  replaceDay(@Request() req: { user: { id: string } }, @Body() dto: ReplaceDayScheduleDto) {
    return this.caregiversService.replaceMyDay(req.user.id, dto.dayOfWeek, dto.slots);
  }

  @Get('direct-messages')
  @Roles('TITULAR', 'CONTATO', 'CUIDADOR')
  @ApiOperation({ summary: 'Chat direto titular/contato e cuidador' })
  listMessages(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Query('caregiverUserId') caregiverUserId: string,
    @Query('titularUserId') titularUserId?: string,
  ) {
    return this.marketplace.listMessages(req.user, caregiverUserId, titularUserId);
  }

  @Post('direct-messages')
  @Roles('TITULAR', 'CONTATO', 'CUIDADOR')
  @ApiOperation({ summary: 'Envia mensagem no chat direto com o cuidador' })
  sendMessage(
    @Request() req: { user: { id: string; name: string; role: string; service: string; contact?: boolean } },
    @Body() dto: DirectMessageDto,
  ) {
    return this.marketplace.sendMessage(req.user, dto.caregiverUserId, dto.body, dto.titularUserId);
  }

  @Get()
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Lista cuidadores cadastrados' })
  findAll(@Request() req: { user: { role: string; service?: string } }) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.findAll();
  }

  @Post()
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Cadastra cuidador com horários semanais' })
  create(
    @Body() dto: CreateCaregiverDto,
    @Request() req: { user: { id: string; role: string; service?: string } },
  ) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.create(dto, req.user.id);
  }

  @Patch(':id')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza cuidador e horários' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCaregiverDto,
    @Request() req: { user: { role: string; service?: string } },
  ) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.update(id, dto);
  }

  @Delete(':id')
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Remove cuidador' })
  remove(@Param('id') id: string, @Request() req: { user: { role: string; service?: string } }) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.remove(id);
  }
}
