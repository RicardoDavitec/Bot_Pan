import { Body, Controller, Get, Put, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';
import { UpdateCoverageLevelDto } from './dto/update-coverage-level.dto';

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

  /** F2.S140.P2 — só ADMIN_MASTER; N1 exige acknowledgeN1Risk. */
  @Put('level')
  @UseGuards(RolesGuard)
  @Roles('ADMIN_MASTER')
  @ApiOperation({
    summary: 'Altera coverageLevel da instalação (ADMIN_MASTER)',
    description:
      'Nível 1 (Simplório) exige acknowledgeN1Risk=true. Grava AppSettings e audita coverage_level_changed.',
  })
  setLevel(@Request() req: { user: { id: string } }, @Body() dto: UpdateCoverageLevelDto) {
    return this.coverage.setLevel(req.user.id, dto.level, dto.acknowledgeN1Risk === true);
  }
}
