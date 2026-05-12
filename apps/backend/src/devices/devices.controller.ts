import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SyncDeviceDto } from './dto';
import { DevicesService } from './devices.service';

@ApiTags('devices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post('sync')
  @ApiOperation({ summary: 'Sincroniza dados e configuracoes do dispositivo do usuario autenticado' })
  @ApiResponse({ status: 201, description: 'Dispositivo sincronizado com sucesso' })
  sync(
    @Request() req: { user: { id: string } },
    @Body() dto: SyncDeviceDto,
  ) {
    return this.devicesService.sync(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista dispositivos do usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de dispositivos' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.devicesService.findAll(req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Inativa um dispositivo do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Dispositivo removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Dispositivo não encontrado' })
  remove(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.devicesService.remove(req.user.id, id);
  }
}
