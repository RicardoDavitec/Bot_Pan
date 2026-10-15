import { Module } from '@nestjs/common';
import { DataRetentionWorkerService } from './data-retention.worker';

@Module({
  providers: [DataRetentionWorkerService],
})
export class PrivacyModule {}
