import { Module } from '@nestjs/common';
import { ConfigAdminService } from '../admin/config.service';
import { CaregiverMarketplaceService } from './caregiver-marketplace.service';
import { CaregiversController } from './caregivers.controller';
import { CaregiversService } from './caregivers.service';

@Module({
  controllers: [CaregiversController],
  providers: [CaregiversService, CaregiverMarketplaceService, ConfigAdminService],
  exports: [CaregiversService],
})
export class CaregiversModule {}
