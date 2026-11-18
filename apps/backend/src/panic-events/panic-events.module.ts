import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { CoverageModule } from '../coverage-level/coverage.module';
import { SamuModule } from '../integrations/samu/samu.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AudioRetentionWorkerService } from './audio-retention.worker';
import { LiveEventBusService } from './live-event-bus.service';
import { PanicAudioService } from './panic-audio.service';
import { PanicEventRoomService } from './panic-event-room.service';
import { PanicEventsController } from './panic-events.controller';
import { PanicEventsService } from './panic-events.service';
import { OperatorCloseController } from './operator-close.controller';
import { OperatorCloseService } from './operator-close.service';

@Module({
  imports: [PrismaModule, AuditModule, NotificationsModule, SamuModule, CoverageModule],
  controllers: [PanicEventsController, OperatorCloseController],
  providers: [
    PanicEventsService,
    PanicEventRoomService,
    PanicAudioService,
    AudioRetentionWorkerService,
    LiveEventBusService,
    OperatorCloseService,
  ],
  exports: [PanicEventsService],
})
export class PanicEventsModule {}
