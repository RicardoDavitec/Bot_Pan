import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SmsNotificationService } from '../notifications/sms-notification.service';
import { SnapService } from '../snap/snap.service';
import { SamuCapabilitiesService } from '../integrations/samu/samu-capabilities.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly smsNotificationService: SmsNotificationService,
    private readonly snap: SnapService,
    private readonly samuCapabilities: SamuCapabilitiesService,
  ) {}

  @Get()
  async checkHealth() {
    await this.prisma.$queryRaw`SELECT 1`;
    const sms = this.smsNotificationService.getConfigurationStatus();
    const snap = await this.snap.health();
    const samuIntegration = await this.samuCapabilities.getIntegrationStatus();
    return {
      ok: true,
      db: 'ok',
      service: 'bot-pan-backend',
      sms: {
        enabled: Boolean(sms.enabled),
        configured: Boolean(sms.configured),
        ready: Boolean(sms.ready),
        primary: sms.primary === 'twilio' ? 'twilio' : 'device',
        deviceReady: Boolean(sms.deviceReady),
        twilioReady: Boolean(sms.twilioReady),
        twilioFallback: Boolean(sms.twilioFallback),
        legacyTwilio: Boolean(sms.legacyTwilio),
      },
      snap,
      samuIntegration,
    };
  }
}
