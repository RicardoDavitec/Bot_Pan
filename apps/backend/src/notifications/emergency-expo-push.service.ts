import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type EmergencyPushEvent = {
  id: string;
  eventType: string;
  latitude: number;
  longitude: number;
  /** RN-044 */
  triggerMode?: string | null;
};

export type EmergencyPushOwner = {
  name?: string | null;
  phone?: string | null;
} | null;

export type ExpoPushSendEntry = {
  message: Record<string, unknown>;
  token: string;
  ownerId: string;
  platform?: string | null;
  attemptType: 'EXPO_RESPONSE' | 'EXPO_REMINDER' | 'EXPO_ESCALATION';
  pushKind?: 'primary' | 'fallback' | 'reminder_primary' | 'reminder_fallback';
};

@Injectable()
export class EmergencyExpoPushService {
  private readonly logger = new Logger(EmergencyExpoPushService.name);

  constructor(private readonly prisma: PrismaService) {}

  buildDualPushEntries(
    token: string,
    ownerId: string,
    platform: string | null | undefined,
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
  ): ExpoPushSendEntry[] {
    return [
      {
        message: this.buildDataOnlyPushMessage(token, panicEvent, owner, formattedAddress),
        token,
        ownerId,
        platform,
        attemptType: 'EXPO_RESPONSE',
        pushKind: 'primary',
      },
      {
        message: this.buildHybridFallbackPushMessage(token, panicEvent, owner, formattedAddress),
        token,
        ownerId,
        platform,
        attemptType: 'EXPO_RESPONSE',
        pushKind: 'fallback',
      },
    ];
  }

  /** Plano I — reenvio duplo (data-only acorda presenter + hibrido garante entrega). */
  buildDualReminderEntries(
    token: string,
    ownerId: string,
    platform: string | null | undefined,
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
  ): ExpoPushSendEntry[] {
    return [
      {
        message: this.buildDataOnlyPushMessage(token, panicEvent, owner, formattedAddress),
        token,
        ownerId,
        platform,
        attemptType: 'EXPO_REMINDER',
        pushKind: 'reminder_primary',
      },
      {
        message: this.buildHybridFallbackPushMessage(token, panicEvent, owner, formattedAddress),
        token,
        ownerId,
        platform,
        attemptType: 'EXPO_REMINDER',
        pushKind: 'reminder_fallback',
      },
    ];
  }

  /** @deprecated use buildDualReminderEntries */
  buildHybridReminderEntry(
    token: string,
    ownerId: string,
    platform: string | null | undefined,
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
  ): ExpoPushSendEntry {
    return {
      message: this.buildHybridFallbackPushMessage(token, panicEvent, owner, formattedAddress),
      token,
      ownerId,
      platform,
      attemptType: 'EXPO_REMINDER',
      pushKind: 'reminder_fallback',
    };
  }

  /** Retorna quantas mensagens o Expo aceitou (0 em falha de rede). */
  async sendEntries(panicEventId: string, entries: ExpoPushSendEntry[]): Promise<number> {
    if (entries.length === 0) return 0;

    const body = entries.map((entry) => entry.message);
    this.logger.log(
      `sendEntries: panicEvent=${panicEventId} count=${entries.length} types=${entries.map((e) => e.pushKind ?? e.attemptType).join(',')}`,
    );

    let response: Response;
    try {
      response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`sendEntries: expo request failed panicEvent=${panicEventId}: ${msg}`);
      await Promise.all(
        entries.map((entry) =>
          this.prisma.panicNotificationLog.create({
            data: {
              panicEventId,
              targetToken: entry.token,
              targetUserId: entry.ownerId,
              platform: entry.platform ?? undefined,
              attemptType: entry.attemptType,
              receiptStatus: 'ERROR',
              success: false,
              error: `expo_request_failed: ${msg}`,
              receiptDetails: { pushKind: entry.pushKind ?? null },
            },
          }),
        ),
      );
      return 0;
    }

    let payload: any = {};
    try {
      payload = await response.json();
    } catch {
      payload = {};
    }

    const results = Array.isArray(payload.data) ? payload.data : [];
    let accepted = 0;

    await Promise.all(
      entries.map((entry, index) => {
        const result = results[index];
        const success = response.ok && result?.status === 'ok';
        const expoTicketId = success && typeof result?.id === 'string' ? result.id : null;
        const error = success ? null : result?.message || `expo_http_${response.status}`;
        const receiptStatus = success ? 'PENDING' : 'ERROR';
        if (success) accepted += 1;

        if (!success) {
          this.logger.warn(
            `sendEntries: push falhou user=${entry.ownerId} kind=${entry.pushKind ?? entry.attemptType} err=${error}`,
          );
        }

        return this.prisma.panicNotificationLog.create({
          data: {
            panicEventId,
            targetToken: entry.token,
            targetUserId: entry.ownerId,
            platform: entry.platform ?? undefined,
            attemptType: entry.attemptType,
            expoTicketId,
            receiptStatus,
            receiptDetails: success
              ? { pushKind: entry.pushKind ?? null }
              : {
                  pushKind: entry.pushKind ?? null,
                  message: result?.message ?? '',
                  status: result?.status ?? '',
                  responseStatus: response.status,
                  details: result?.details ?? {},
                },
            success,
            error,
          },
        });
      }),
    );
    return accepted;
  }

  private buildNotificationContent(
    eventType: string,
    ownerName?: string | null,
    triggerMode?: string | null,
  ) {
    const camo = triggerMode === 'CAMOUFLAGE' ? ' Titular em modo camuflado.' : '';
    if (eventType === 'HEALTH') {
      return {
        title: 'Alerta de saude',
        body: `${ownerName ?? 'Uma pessoa'} acionou um evento de saude.${camo}`,
      };
    }

    return {
      title: 'Alerta de panico',
      body: `${ownerName ?? 'Uma pessoa'} acionou um alerta de panico.${camo}`,
    };
  }

  private buildEmergencyPushData(
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
    notificationContent: { title: string; body: string },
    type: 'panic_alert' | 'panic_fallback',
  ) {
    return {
      title: notificationContent.title,
      message: notificationContent.body,
      sound: 'emergency_alarm',
      channelId: 'emergency-alerts-v3',
      autoDismiss: 'false',
      sticky: 'true',
      vibrate: JSON.stringify([0, 500, 250, 500, 250, 800, 250, 800]),
      type,
      tag: `panic-${panicEvent.id}`,
      panicEventId: panicEvent.id,
      eventType: panicEvent.eventType,
      triggerMode: panicEvent.triggerMode ?? 'DEFAULT',
      camouflage: String(panicEvent.triggerMode === 'CAMOUFLAGE'),
      ownerName: owner?.name ?? 'Usuario',
      ownerPhone: owner?.phone ?? '',
      latitude: panicEvent.latitude.toString(),
      longitude: panicEvent.longitude.toString(),
      address: formattedAddress,
    };
  }

  private buildDataOnlyPushMessage(
    token: string,
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
  ) {
    const notificationContent = this.buildNotificationContent(
      panicEvent.eventType,
      owner?.name,
      panicEvent.triggerMode,
    );
    return {
      to: token,
      priority: 'high' as const,
      _contentAvailable: true,
      android: {
        channelId: 'emergency-alerts-v3',
        priority: 'max' as const,
      },
      data: this.buildEmergencyPushData(
        panicEvent,
        owner,
        formattedAddress,
        notificationContent,
        'panic_alert',
      ),
    };
  }

  buildHybridFallbackPushMessage(
    token: string,
    panicEvent: EmergencyPushEvent,
    owner: EmergencyPushOwner,
    formattedAddress: string,
  ) {
    const notificationContent = this.buildNotificationContent(
      panicEvent.eventType,
      owner?.name,
      panicEvent.triggerMode,
    );
    return {
      to: token,
      title: notificationContent.title,
      body: notificationContent.body,
      sound: 'emergency_alarm',
      priority: 'high' as const,
      channelId: 'emergency-alerts-v3',
      autoDismiss: false,
      android: {
        channelId: 'emergency-alerts-v3',
        priority: 'max' as const,
        sound: 'emergency_alarm',
        sticky: true,
        autoDismiss: false,
      },
      data: this.buildEmergencyPushData(
        panicEvent,
        owner,
        formattedAddress,
        notificationContent,
        'panic_fallback',
      ),
    };
  }
}
