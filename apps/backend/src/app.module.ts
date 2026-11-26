import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { HealthController } from './health/health.controller';
import { AdminConfigModule } from './admin/admin-config.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { ContactsModule } from './contacts/contacts.module';
import { DeviceTokensModule } from './device-tokens/device-tokens.module';
import { DevicesModule } from './devices/devices.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PanicEventsModule } from './panic-events/panic-events.module';
import { UsersModule } from './users/users.module';
import { AppReleasesModule } from './app-releases/app-releases.module';
import { CaregiversModule } from './caregivers/caregivers.module';
import { StationsModule } from './stations/stations.module';
import { SnapModule } from './snap/snap.module';
import { SamuModule } from './integrations/samu/samu.module';
import { PrivacyModule } from './privacy/privacy.module';
import { CoverageModule } from './coverage-level/coverage.module';
import { FeedbackModule } from './feedback/feedback.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 60,
      },
    ]),
    PrismaModule,
    AdminConfigModule,
    AuthModule,
    AuditModule,
    ContactsModule,
    DeviceTokensModule,
    DevicesModule,
    NotificationsModule,
    PanicEventsModule,
    UsersModule,
    AppReleasesModule,
    CaregiversModule,
    StationsModule,
    SnapModule,
    SamuModule,
    CoverageModule,
    PrivacyModule,
    FeedbackModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
