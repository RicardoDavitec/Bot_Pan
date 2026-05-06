import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { HealthController } from './health/health.controller';
import { ConfigAdminService } from './admin/config.service';
import { ConfigController } from './admin/config.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { ContactsModule } from './contacts/contacts.module';
import { DeviceTokensModule } from './device-tokens/device-tokens.module';
import { DevicesModule } from './devices/devices.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PanicEventsModule } from './panic-events/panic-events.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AuditModule,
    ContactsModule,
    DeviceTokensModule,
    DevicesModule,
    NotificationsModule,
    PanicEventsModule,
    UsersModule,
  ],
  controllers: [AppController, HealthController, ConfigController],
  providers: [ConfigAdminService],
})
export class AppModule {}
