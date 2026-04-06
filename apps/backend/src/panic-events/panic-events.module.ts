import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PrismaModule } from '../prisma/prisma.module';
import { PanicEventsController } from './panic-events.controller';
import { PanicEventsService } from './panic-events.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [PanicEventsController],
  providers: [PanicEventsService],
  exports: [PanicEventsService],
})
export class PanicEventsModule {}
