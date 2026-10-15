import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ContactAttemptDto, OperatorCloseDto } from './dto/operator-close.dto';
import { OperatorCloseService } from './operator-close.service';

@ApiTags('panic-events')
@ApiBearerAuth()
@Controller('panic-events')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OPERADOR', 'ADMIN_MASTER')
export class OperatorCloseController {
  constructor(private readonly operatorClose: OperatorCloseService) {}

  @Get(':id/operator-close')
  @ApiOperation({ summary: 'Grupo do titular, tentativas de contato e motivos de encerramento liberados' })
  status(@Param('id') id: string) {
    return this.operatorClose.status(id);
  }

  @Post(':id/contact-attempts')
  @ApiOperation({ summary: 'Registra tentativa de contato do operador com alguém do grupo (ATENDEU ou NAO_ATENDEU)' })
  attempt(@Request() req: { user: { id: string } }, @Param('id') id: string, @Body() dto: ContactAttemptDto) {
    return this.operatorClose.registerAttempt(req.user.id, id, dto);
  }

  @Post(':id/operator-close')
  @ApiOperation({ summary: 'Operador encerra o evento e avisa o grupo por SMS e e-mail' })
  close(@Request() req: { user: { id: string } }, @Param('id') id: string, @Body() dto: OperatorCloseDto) {
    return this.operatorClose.close(req.user.id, id, dto);
  }
}
