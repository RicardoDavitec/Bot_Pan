import { Module } from '@nestjs/common';
import { CaregiverMarketplaceService } from './caregiver-marketplace.service';
import { CaregiversController } from './caregivers.controller';
import { CaregiversService } from './caregivers.service';

@Module({
  controllers: [CaregiversController],
  providers: [CaregiversService, CaregiverMarketplaceService],
  exports: [CaregiversService],
})
export class CaregiversModule {}
