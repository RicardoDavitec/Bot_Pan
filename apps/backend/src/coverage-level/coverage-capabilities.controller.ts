import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';

@ApiTags('coverage')
@Controller('coverage')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CoverageCapabilitiesController {
  constructor(private readonly coverage: CoverageCapabilitiesService) {}

  /** F2.S140.P1 — APK, PWA e painel no boot/login. Sem PII. */
  @Get('capabilities')
  @ApiOperation({ summary: 'Nível de abrangência e matriz de capabilities da instalação' })
  getCapabilities() {
    return this.coverage.getCapabilities();
  }
}
