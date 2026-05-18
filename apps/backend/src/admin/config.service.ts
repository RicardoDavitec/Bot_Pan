import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { SETTINGS_PATH } from './config-path';

export type AppSettings = {
  deviceSigninTokenExpirationDays?: number;
  refreshTokenExpirationDays?: number;
  passwordExpirationMonths?: number;
  passwordMinLength?: number;
  panicEscalationSlaSeconds?: number;
  healthEscalationSlaSeconds?: number;
};

@Injectable()
export class ConfigAdminService {
  private readonly logger = new Logger(ConfigAdminService.name);

  constructor() {
    this.ensureFileExists();
  }

  private ensureFileExists() {
    const dir = path.dirname(SETTINGS_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(SETTINGS_PATH)) {
      const defaults: AppSettings = {
        deviceSigninTokenExpirationDays: 270,
        refreshTokenExpirationDays: 7,
        passwordExpirationMonths: 9,
        passwordMinLength: 8,
        panicEscalationSlaSeconds: 90,
        healthEscalationSlaSeconds: 180,
      };
      fs.writeFileSync(SETTINGS_PATH, JSON.stringify(defaults, null, 2), 'utf-8');
    }
  }

  read(): AppSettings {
    try {
      const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
      return JSON.parse(raw) as AppSettings;
    } catch (err) {
      this.logger.error('Erro lendo app-settings.json, retornando defaults');
      return {
        deviceSigninTokenExpirationDays: 270,
        refreshTokenExpirationDays: 7,
        passwordExpirationMonths: 9,
        passwordMinLength: 8,
        panicEscalationSlaSeconds: 90,
        healthEscalationSlaSeconds: 180,
      };
    }
  }

  write(next: AppSettings): AppSettings {
    const current = this.read();
    const merged = { ...current, ...next };
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(merged, null, 2), 'utf-8');
    return merged;
  }
}
