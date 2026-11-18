import { Injectable, Logger, OnModuleDestroy, OnModuleInit, Optional } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as fs from 'fs';
import { PrismaService } from '../prisma/prisma.service';
import { auditOrigin } from '../common/request-context';
import {
  DEFAULT_APP_SETTINGS,
  mergeAppSettings,
  normalizeCoverageLevel,
  normalizeSmsSettings,
  type AppSettings,
} from './app-settings.types';
import { SETTINGS_PATH } from './config-path';

export type { AppSettings } from './app-settings.types';

export type PanelPreference = { alarmSoundEnabled: boolean; alarmVisualEnabled: boolean };

const DEFAULT_PANEL_PREFERENCE: PanelPreference = { alarmSoundEnabled: true, alarmVisualEnabled: true };

/** Replicas releem o banco neste intervalo; a replica que grava atualiza o proprio cache na hora. */
export function settingsRefreshMs(): number {
  const parsed = Number(process.env.APP_SETTINGS_REFRESH_MS);
  return Number.isFinite(parsed) && parsed >= 5_000 ? parsed : 30_000;
}

/** Snap pago (Google Roads) so liga com GOOGLE_ROADS_API_ENABLED=true, qualquer que seja o valor salvo. */
export function applySettingsGuards(settings: AppSettings): AppSettings {
  const merged = mergeAppSettings(settings);
  if (process.env.GOOGLE_ROADS_API_ENABLED !== 'true') merged.gpsSnapToRoadsEnabled = false;
  merged.coverageLevel = normalizeCoverageLevel(merged.coverageLevel);
  normalizeSmsSettings(merged);
  return merged;
}

export function changedSettings(before: AppSettings, after: AppSettings) {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of Object.keys(after) as Array<keyof AppSettings>) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) changes[key] = { from: before[key] ?? null, to: after[key] };
  }
  return changes;
}

/**
 * S4.P10: configuracoes do painel gravadas na tabela `app_setting` (uma linha por chave, com autor e data).
 * `read()` continua sincrono e serve o cache carregado do banco; sem banco (testes) usa os padroes.
 */
@Injectable()
export class ConfigAdminService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ConfigAdminService.name);
  private cache: AppSettings = applySettingsGuards({});
  private timer?: ReturnType<typeof setInterval>;

  constructor(@Optional() private readonly prisma?: PrismaService) {}

  async onModuleInit() {
    await this.reload(true);
    const timer = setInterval(() => void this.reload(false), settingsRefreshMs());
    (timer as { unref?: () => void }).unref?.();
    this.timer = timer;
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Banco vazio: semeia com o arquivo legado (se houver) sobre os padroes. */
  private legacyFileSettings(): AppSettings {
    try {
      return JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf-8')) as AppSettings;
    } catch {
      return {};
    }
  }

  async reload(seedIfEmpty = false): Promise<AppSettings> {
    if (!this.prisma?.appSetting) return this.cache;
    try {
      let rows = await this.prisma.appSetting.findMany();
      const known = new Set(Object.keys(DEFAULT_APP_SETTINGS));
      const stored = new Set(rows.map((r) => r.key));
      const missing = [...known].filter((key) => !stored.has(key));
      if (missing.length > 0 && seedIfEmpty) {
        const seed = applySettingsGuards(rows.length === 0 ? this.legacyFileSettings() : {}) as Record<string, unknown>;
        await this.prisma.appSetting.createMany({
          data: missing.map((key) => ({ key, value: seed[key] as Prisma.InputJsonValue })),
          skipDuplicates: true,
        });
        this.logger.log(`Configuracoes semeadas no banco (${missing.length} chaves novas)`);
        rows = await this.prisma.appSetting.findMany();
      }
      const fromDb = Object.fromEntries(rows.filter((r) => known.has(r.key)).map((r) => [r.key, r.value])) as AppSettings;
      // Json do PG pode voltar number/string; normaliza antes do merge de defaults.
      if ('coverageLevel' in fromDb || rows.some((r) => r.key === 'coverageLevel')) {
        const raw = rows.find((r) => r.key === 'coverageLevel')?.value;
        fromDb.coverageLevel = normalizeCoverageLevel(raw);
      }
      this.cache = applySettingsGuards(fromDb);
    } catch (err) {
      this.logger.error(`Falha ao ler configuracoes do banco; mantendo as ultimas carregadas: ${String(err)}`);
    }
    return this.cache;
  }

  read(): AppSettings {
    return { ...this.cache };
  }

  /** Visão do painel: a senha do celular não volta no JSON. */
  readForPanel(): AppSettings & { smsDevicePasswordSet: boolean } {
    const settings = this.read();
    const smsDevicePasswordSet = Boolean(settings.smsDevicePassword?.trim() || process.env.SMS_DEVICE_PASSWORD?.trim());
    return { ...settings, smsDevicePassword: '', smsDevicePasswordSet };
  }

  async write(next: AppSettings, actorId?: string): Promise<AppSettings> {
    const before = this.read();
    const patch: AppSettings = { ...next };
    if (typeof patch.smsDevicePassword === 'string' && patch.smsDevicePassword.trim() === '') {
      delete patch.smsDevicePassword;
    }
    const merged = applySettingsGuards({ ...before, ...patch });
    const changes = changedSettings(before, merged);
    if (changes.smsDevicePassword) {
      changes.smsDevicePassword = {
        from: changes.smsDevicePassword.from ? '[definida]' : null,
        to: '[definida]',
      };
    }
    const keys = Object.keys(changes);
    if (keys.length === 0) return merged;
    if (this.prisma?.appSetting) {
      await this.prisma.$transaction([
        ...keys.map((key) =>
          this.prisma!.appSetting.upsert({
            where: { key },
            create: { key, value: merged[key as keyof AppSettings] as Prisma.InputJsonValue, updatedById: actorId ?? null },
            update: { value: merged[key as keyof AppSettings] as Prisma.InputJsonValue, updatedById: actorId ?? null },
          }),
        ),
        ...(actorId
          ? [
              this.prisma.auditLog.create({
                data: {
                  ...auditOrigin(),
                  userId: actorId,
                  action: 'app_settings_updated',
                  entityType: 'AppSetting',
                  metadata: changes as Prisma.InputJsonValue,
                },
              }),
            ]
          : []),
      ]);
    }
    this.cache = merged;
    return this.read();
  }

  /**
   * F2.S140 — grava só coverageLevel (upsert direto) e recarrega do banco.
   * Evita perder o nível se o cache estava “completo” por merge de default sem linha no DB.
   */
  async writeCoverageLevel(level: ReturnType<typeof normalizeCoverageLevel>, actorId?: string): Promise<AppSettings> {
    const next = normalizeCoverageLevel(level);
    if (!this.prisma?.appSetting) {
      this.cache = applySettingsGuards({ ...this.cache, coverageLevel: next });
      return this.read();
    }
    await this.prisma.appSetting.upsert({
      where: { key: 'coverageLevel' },
      create: {
        key: 'coverageLevel',
        value: next,
        updatedById: actorId ?? null,
      },
      update: {
        value: next,
        updatedById: actorId ?? null,
      },
    });
    return this.reload(false);
  }

  /** Quando e por quem cada chave foi alterada pela ultima vez. */
  async history() {
    if (!this.prisma?.appSetting) return [];
    return this.prisma.appSetting.findMany({
      select: { key: true, updatedAt: true, updatedById: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async panelPreference(userId: string): Promise<PanelPreference> {
    const row = await this.prisma?.userPanelPreference.findUnique({ where: { userId } });
    return row ? { alarmSoundEnabled: row.alarmSoundEnabled, alarmVisualEnabled: row.alarmVisualEnabled } : { ...DEFAULT_PANEL_PREFERENCE };
  }

  async savePanelPreference(userId: string, patch: Partial<PanelPreference>): Promise<PanelPreference> {
    if (!this.prisma) return { ...DEFAULT_PANEL_PREFERENCE, ...patch };
    const row = await this.prisma.userPanelPreference.upsert({
      where: { userId },
      create: { userId, ...DEFAULT_PANEL_PREFERENCE, ...patch },
      update: patch,
    });
    return { alarmSoundEnabled: row.alarmSoundEnabled, alarmVisualEnabled: row.alarmVisualEnabled };
  }
}
