import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module';
import { CoverageModule } from '../../coverage-level/coverage.module';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SamuSosService } from './samu-sos.service';
import { SamuChatService } from './samu-chat.service';
import { SamuSigsProxyService } from './samu-sigs-proxy.service';
import { SamuIntegrationsController } from './samu-integrations.controller';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => CoverageModule)],
  controllers: [SamuIntegrationsController],
  providers: [SamuApiClient, SamuCapabilitiesService, SamuSosService, SamuChatService, SamuSigsProxyService],
  exports: [SamuCapabilitiesService, SamuChatService, SamuApiClient],
})
export class SamuModule {}
