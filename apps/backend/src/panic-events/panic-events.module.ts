import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { SamuModule } from '../integrations/samu/samu.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AudioRetentionWorkerService } from './audio-retention.worker';
import { LiveEventBusService } from './live-event-bus.service';
import { PanicAudioService } from './panic-audio.service';
import { PanicEventRoomService } from './panic-event-room.service';
import { PanicEventsController } from './panic-events.controller';
import { PanicEventsService } from './panic-events.service';

@Module({
  imports: [PrismaModule, AuditModule, NotificationsModule, SamuModule],
  controllers: [PanicEventsController],
  providers: [
    PanicEventsService,
    PanicEventRoomService,
    PanicAudioService,
    AudioRetentionWorkerService,
    LiveEventBusService,
  ],
  exports: [PanicEventsService],
})
export class PanicEventsModule {}
