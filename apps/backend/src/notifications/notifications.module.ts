import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsController } from './notifications.controller';
import { ExpoReceiptsWorkerService } from './expo-receipts.worker';
import { PanicEscalationWorkerService } from './panic-escalation.worker';
import { SmsNotificationService } from './sms-notification.service';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    ExpoReceiptsWorkerService,
    PanicEscalationWorkerService,
    SmsNotificationService,
  ],
  exports: [NotificationsService, SmsNotificationService],
})
export class NotificationsModule {}
