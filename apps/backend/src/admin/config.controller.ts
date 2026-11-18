import { Body, Controller, Get, Put, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ConfigAdminService } from './config.service';
import { UpdateConfigDto } from './dto/update-config.dto';

class PanelPreferenceDto {
  @IsOptional()
  @IsBoolean()
  alarmSoundEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  alarmVisualEnabled?: boolean;
}

@ApiTags('admin')
@Controller('admin/config')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OPERADOR', 'ADMIN_MASTER')
export class ConfigController {
  constructor(private readonly configService: ConfigAdminService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retorna as configurações da aplicação (admin)' })
  @ApiResponse({ status: 200, description: 'Configurações' })
  get() {
    return this.configService.readForPanel();
  }

  @Put()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza as configurações da aplicação (gravadas no banco, com autor e data)' })
  @ApiResponse({ status: 200, description: 'Configurações atualizadas' })
  async update(@Request() req: { user: { id: string } }, @Body() dto: UpdateConfigDto) {
    const rest = { ...dto };
    delete rest.smsDevicePasswordSet;
    // Nível de abrangência: só PUT /coverage/level (ciência N1 + auditoria dedicada).
    delete (rest as { coverageLevel?: unknown }).coverageLevel;
    await this.configService.write(rest, req.user.id);
    return this.configService.readForPanel();
  }

  @Get('history')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Última alteração de cada configuração (quando e por quem)' })
  history() {
    return this.configService.history();
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Preferências do painel do operador autenticado (alarme sonoro e visual)' })
  myPreference(@Request() req: { user: { id: string } }) {
    return this.configService.panelPreference(req.user.id);
  }

  @Put('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Grava as preferências do painel do operador autenticado' })
  saveMyPreference(@Request() req: { user: { id: string } }, @Body() dto: PanelPreferenceDto) {
    return this.configService.savePanelPreference(req.user.id, dto);
  }
}
