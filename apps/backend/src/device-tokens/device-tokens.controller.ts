import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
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
import { CreateDeviceTokenDto } from './dto';
import { DeviceTokensService } from './device-tokens.service';

@ApiTags('device-tokens')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('device-tokens')
export class DeviceTokensController {
  constructor(private readonly deviceTokensService: DeviceTokensService) {}

  @Post()
  @ApiOperation({ summary: 'Registra device token do usuário autenticado ou de um contato dele, com vínculo opcional ao dispositivo' })
  @ApiResponse({ status: 201, description: 'Device token registrado com sucesso' })
  create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateDeviceTokenDto,
  ) {
    return this.deviceTokensService.create(req.user.id, dto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Alias legado para registrar device token com compatibilidade ao contrato anterior' })
  @ApiResponse({ status: 201, description: 'Device token registrado com sucesso' })
  createLegacy(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateDeviceTokenDto,
  ) {
    return this.deviceTokensService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista device tokens do usuário autenticado e de seus contatos' })
  @ApiResponse({ status: 200, description: 'Lista de device tokens' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.deviceTokensService.findAll(req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um device token do escopo do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Device token removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Device token não encontrado' })
  remove(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.deviceTokensService.remove(req.user.id, id);
  }
}