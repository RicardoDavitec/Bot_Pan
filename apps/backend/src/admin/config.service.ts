import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import {
  DEFAULT_APP_SETTINGS,
  mergeAppSettings,
  type AppSettings,
} from './app-settings.types';
import { SETTINGS_PATH } from './config-path';

export type { AppSettings } from './app-settings.types';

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
      fs.writeFileSync(SETTINGS_PATH, JSON.stringify(DEFAULT_APP_SETTINGS, null, 2), 'utf-8');
    }
    this.forceSnapOffUnlessEnv();
  }

  /** JSON no disco pode ter snap true de deploys antigos — não esperar o admin clicar Desligado. */
  private forceSnapOffUnlessEnv() {
    if (process.env.GOOGLE_ROADS_API_ENABLED === 'true') return;
    try {
      const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf-8')) as AppSettings;
      if (raw.gpsSnapToRoadsEnabled) {
        raw.gpsSnapToRoadsEnabled = false;
        fs.writeFileSync(SETTINGS_PATH, JSON.stringify(mergeAppSettings(raw), null, 2), 'utf-8');
        this.logger.warn(
          'Snap to Roads forçado OFF (custo GCP). Para religar: GOOGLE_ROADS_API_ENABLED=true + toggle admin.',
        );
      }
    } catch {
      /* arquivo ilegível: read() já cai nos defaults */
    }
  }

  read(): AppSettings {
    try {
      const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
      return mergeAppSettings(JSON.parse(raw) as AppSettings);
    } catch (err) {
      this.logger.error('Erro lendo app-settings.json, retornando defaults');
      return mergeAppSettings();
    }
  }

  write(next: AppSettings): AppSettings {
    const merged = mergeAppSettings({ ...this.read(), ...next });
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(merged, null, 2), 'utf-8');
    return merged;
  }
}
