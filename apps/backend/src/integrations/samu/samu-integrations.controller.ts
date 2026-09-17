import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { SamuCapabilitiesService } from './samu-capabilities.service';

@ApiTags('integrations')
@Controller('integrations/samu')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SamuIntegrationsController {
  constructor(private readonly samuCapabilities: SamuCapabilitiesService) {}

  /** I2.P1 — JWT do usuário Bot_Pan. Sem secret. Timeout/erro = fail-closed. */
  @Get('capabilities')
  @ApiOperation({ summary: 'Flags SAMU (SOS/chat/192) sem PII' })
  getCapabilities() {
    return this.samuCapabilities.getCapabilities();
  }
}
