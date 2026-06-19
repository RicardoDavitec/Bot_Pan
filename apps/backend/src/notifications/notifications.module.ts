import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsController } from './notifications.controller';
import { EmergencyExpoPushService } from './emergency-expo-push.service';
import { ExpoReceiptsWorkerService } from './expo-receipts.worker';
import { PanicEscalationWorkerService } from './panic-escalation.worker';
import { PanicPushReminderWorkerService } from './panic-push-reminder.worker';
import { SmsNotificationService } from './sms-notification.service';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    EmergencyExpoPushService,
    ExpoReceiptsWorkerService,
    PanicEscalationWorkerService,
    PanicPushReminderWorkerService,
    SmsNotificationService,
  ],
  exports: [NotificationsService, SmsNotificationService, EmergencyExpoPushService],
})
export class NotificationsModule {}
