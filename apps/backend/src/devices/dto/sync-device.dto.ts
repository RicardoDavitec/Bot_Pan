import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';
import { PERFIL_RISCO, TermoPtBr, termosAceitos } from '../../common/termos-ptbr';

export class SyncDeviceDto {
  @IsString({ message: 'deviceIdentifier deve ser uma string' })
  deviceIdentifier!: string;

  @IsString({ message: 'platform deve ser uma string' })
  @IsIn(['android', 'ios', 'web'], {
    message: 'platform deve ser android, ios ou web',
  })
  platform!: string;

  @IsOptional()
  @IsString({ message: 'appVersion deve ser uma string' })
  appVersion?: string;

  @IsOptional()
  @IsString({ message: 'deviceName deve ser uma string' })
  deviceName?: string;

  @IsOptional()
  @IsString({ message: 'audioPermissionStatus deve ser uma string' })
  @IsIn(['granted', 'denied', 'undetermined'], {
    message: 'audioPermissionStatus deve ser granted, denied ou undetermined',
  })
  audioPermissionStatus?: string;

  @IsOptional()
  @IsString({ message: 'locationPermissionStatus deve ser uma string' })
  @IsIn(['granted', 'denied', 'undetermined'], {
    message: 'locationPermissionStatus deve ser granted, denied ou undetermined',
  })
  locationPermissionStatus?: string;

  @IsOptional()
  @IsBoolean({ message: 'camouflageEnabled deve ser um boolean' })
  camouflageEnabled?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'panicModeEnabled deve ser um boolean' })
  panicModeEnabled?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'healthModeEnabled deve ser um boolean' })
  healthModeEnabled?: boolean;

  @IsOptional()
  @IsString({ message: 'healthRiskProfile deve ser uma string' })
  @TermoPtBr(PERFIL_RISCO)
  @IsIn(Object.keys(PERFIL_RISCO), {
    message: `healthRiskProfile deve ser ${termosAceitos(PERFIL_RISCO)}`,
  })
  healthRiskProfile?: string;
}
