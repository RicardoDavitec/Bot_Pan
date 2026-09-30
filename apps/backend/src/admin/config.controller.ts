import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ConfigAdminService } from './config.service';
import { UpdateConfigDto } from './dto/update-config.dto';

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
    return this.configService.read();
  }

  @Put()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza as configurações da aplicação (admin)' })
  @ApiResponse({ status: 200, description: 'Configurações atualizadas' })
  update(@Body() dto: UpdateConfigDto) {
    return this.configService.write(dto as any);
  }
}
