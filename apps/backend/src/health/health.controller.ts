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
        enabled: sms.enabled,
        configured: sms.configured,
        ready: sms.enabled && sms.configured,
      },
      snap,
      samuIntegration,
    };
  }
}
