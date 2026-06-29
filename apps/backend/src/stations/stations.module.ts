import { Module } from '@nestjs/common';
import { ConfigAdminService } from '../admin/config.service';
import { GoogleRoadsService } from './google-roads.service';
import { StationsController } from './stations.controller';
import { StationsService } from './stations.service';

@Module({
  controllers: [StationsController],
  providers: [StationsService, ConfigAdminService, GoogleRoadsService],
  exports: [StationsService],
})
export class StationsModule {}
