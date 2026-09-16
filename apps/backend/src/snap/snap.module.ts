import { Module } from '@nestjs/common';
import { SnapService } from './snap.service';
import { PlantaoAlertService } from './plantao-alert.service';

@Module({
  providers: [SnapService, PlantaoAlertService],
  exports: [SnapService],
})
export class SnapModule {}
