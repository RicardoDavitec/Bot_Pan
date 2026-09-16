import { Module } from '@nestjs/common';
import { ConfigAdminService } from '../admin/config.service';
import { SnapModule } from '../snap/snap.module';
import { GoogleRoadsService } from './google-roads.service';
import { StationGpsMetricsService } from './station-gps-metrics.service';
import { StationsController } from './stations.controller';
import { StationsService } from './stations.service';
import { StationsStreamService } from './stations-stream.service';

@Module({
  imports: [SnapModule],
  controllers: [StationsController],
  providers: [
    StationsService,
    ConfigAdminService,
    GoogleRoadsService,
    StationGpsMetricsService,
    StationsStreamService,
  ],
  exports: [StationsService, StationsStreamService],
})
export class StationsModule {}
