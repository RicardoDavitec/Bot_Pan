import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SamuModule } from '../integrations/samu/samu.module';
import { CoverageCapabilitiesController } from './coverage-capabilities.controller';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';
import { CoverageGuardService } from './coverage-guard.service';

@Module({
  // AuthModule via forwardRef: Auth → Users → Coverage → Auth (ciclo F2.S140).
  imports: [forwardRef(() => AuthModule), forwardRef(() => SamuModule)],
  controllers: [CoverageCapabilitiesController],
  providers: [CoverageCapabilitiesService, CoverageGuardService],
  exports: [CoverageCapabilitiesService, CoverageGuardService],
})
export class CoverageModule {}
