import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, ValidateNested } from 'class-validator';
import { ReportStationPositionDto } from './report-position.dto';

export class ReportStationPositionsBatchDto {
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ReportStationPositionDto)
  positions!: ReportStationPositionDto[];
}
