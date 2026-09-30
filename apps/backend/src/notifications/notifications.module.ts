import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsController } from './notifications.controller';
import { VoiceWebhookController } from './voice-webhook.controller';
import { EmergencyExpoPushService } from './emergency-expo-push.service';
import { ExpoReceiptsWorkerService } from './expo-receipts.worker';
import { PanicEscalationWorkerService } from './panic-escalation.worker';
import { PanicPushReminderWorkerService } from './panic-push-reminder.worker';
import { AccountApprovalNoticeService } from './account-approval-notice.service';
import { UserMessageService } from './user-message.service';
import { SmsNotificationService } from './sms-notification.service';
import { VoiceNotificationService } from './voice-notification.service';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [NotificationsController, VoiceWebhookController],
  providers: [
    NotificationsService,
    EmergencyExpoPushService,
    ExpoReceiptsWorkerService,
    PanicEscalationWorkerService,
    PanicPushReminderWorkerService,
    SmsNotificationService,
    VoiceNotificationService,
    AccountApprovalNoticeService,
    UserMessageService,
  ],
  exports: [NotificationsService, SmsNotificationService, VoiceNotificationService, EmergencyExpoPushService, AccountApprovalNoticeService, UserMessageService],
})
export class NotificationsModule {}
