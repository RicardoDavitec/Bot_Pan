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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCaregiverDto, UpdateCaregiverDto } from './dto';
import { CaregiversService } from './caregivers.service';
import { ForbiddenException } from '@nestjs/common';
import { canActorManageCaregivers } from '../admin/admin-scope';

@ApiTags('caregivers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('caregivers')
export class CaregiversController {
  constructor(private readonly caregiversService: CaregiversService) {}

  private assertCaregiverAdmin(actor: { role: string; service?: string; supportOnly?: boolean }) {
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

  @Get()
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Lista cuidadores cadastrados' })
  findAll(@Request() req: { user: { role: string; service?: string; supportOnly?: boolean } }) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.findAll();
  }

  @Post()
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Cadastra cuidador com horários semanais' })
  create(
    @Body() dto: CreateCaregiverDto,
    @Request() req: { user: { role: string; service?: string; supportOnly?: boolean } },
  ) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Atualiza cuidador e horários' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCaregiverDto,
    @Request() req: { user: { role: string; service?: string; supportOnly?: boolean } },
  ) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: 'Remove cuidador' })
  remove(@Param('id') id: string, @Request() req: { user: { role: string; service?: string; supportOnly?: boolean } }) {
    this.assertCaregiverAdmin(req.user);
    return this.caregiversService.remove(id);
  }
}
