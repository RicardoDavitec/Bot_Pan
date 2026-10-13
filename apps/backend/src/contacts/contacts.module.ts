import { Module, forwardRef } from '@nestjs/common';
import { SamuModule } from '../integrations/samu/samu.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ContactsController } from './contacts.controller';
import { ContactsSigsSearchService } from './contacts-sigs-search.service';
import { ContactsService } from './contacts.service';

@Module({
  imports: [PrismaModule, NotificationsModule, forwardRef(() => SamuModule)],
  controllers: [ContactsController],
  providers: [ContactsService, ContactsSigsSearchService],
  exports: [ContactsService],
})
export class ContactsModule {}
