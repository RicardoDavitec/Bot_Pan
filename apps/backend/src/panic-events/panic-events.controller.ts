import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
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
import { CreatePanicEventDto } from './dto';
import { PanicEventsService } from './panic-events.service';

@ApiTags('panic-events')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('panic-events')
export class PanicEventsController {
  constructor(private readonly panicEventsService: PanicEventsService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um evento de pânico do usuário autenticado' })
  @ApiResponse({ status: 201, description: 'Evento de pânico criado com sucesso' })
  create(@Request() req: { user: { id: string } }, @Body() dto: CreatePanicEventDto) {
    return this.panicEventsService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista eventos de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de eventos de pânico' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.panicEventsService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um evento de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Evento encontrado' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  findOne(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.findOne(req.user.id, id);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Fecha um evento de pânico do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Evento de pânico fechado com sucesso' })
  @ApiResponse({ status: 404, description: 'Evento não encontrado' })
  close(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.panicEventsService.close(req.user.id, id);
  }
}
