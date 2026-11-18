import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SamuModule } from '../integrations/samu/samu.module';
import { CoverageCapabilitiesController } from './coverage-capabilities.controller';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';

@Module({
  imports: [AuthModule, SamuModule],
  controllers: [CoverageCapabilitiesController],
  providers: [CoverageCapabilitiesService],
  exports: [CoverageCapabilitiesService],
})
export class CoverageModule {}
