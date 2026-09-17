import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SamuIntegrationsController } from './samu-integrations.controller';

@Module({
  imports: [AuthModule],
  controllers: [SamuIntegrationsController],
  providers: [SamuApiClient, SamuCapabilitiesService],
  exports: [SamuCapabilitiesService],
})
export class SamuModule {}
