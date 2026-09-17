import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SamuSosService } from './samu-sos.service';
import { SamuChatService } from './samu-chat.service';
import { SamuIntegrationsController } from './samu-integrations.controller';

@Module({
  imports: [AuthModule],
  controllers: [SamuIntegrationsController],
  providers: [SamuApiClient, SamuCapabilitiesService, SamuSosService, SamuChatService],
  exports: [SamuCapabilitiesService],
})
export class SamuModule {}
