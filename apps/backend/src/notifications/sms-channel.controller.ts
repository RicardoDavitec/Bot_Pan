import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SmsProbeDto, SmsTestDto } from './dto/sms-channel.dto';
import { SmsNotificationService } from './sms-notification.service';

@ApiTags('admin')
@Controller('admin/config/sms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OPERADOR', 'ADMIN_MASTER')
export class SmsChannelController {
  constructor(private readonly sms: SmsNotificationService) {}

  @Get('status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Estado do canal de SMS (chip e Twilio), sem segredos' })
  status() {
    return this.sms.getConfigurationStatus();
  }

  @Post('probe')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Diagnostica o servidor de SMS no celular (URL, /health e usuario/senha) e devolve as falhas por etapa',
  })
  probe(@Body() dto: SmsProbeDto) {
    return this.sms.probeDevice(dto);
  }

  @Post('test')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Envia um SMS curto de teste pelo canal efetivo' })
  test(@Body() dto: SmsTestDto) {
    return this.sms.sendTest(dto.to);
  }
}
