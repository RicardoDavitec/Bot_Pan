/**
 * Carrega tasks headless e registra canal/task o mais cedo possivel.
 * Necessario para expo-task-manager executar com app morto/suspenso.
 */
import '@/lib/background-notification-task';
import '@/lib/panic-tracking/task';
import '@/lib/panic-tracking/lifecycle';
import { registerBackgroundNotificationTask } from '@/lib/background-notification-task';
import { promptEmergencyAndroidPermissionsIfNeeded } from '@/lib/emergency-permissions';
import { bootstrapEmergencyNotifications } from '@/lib/panic-notification';
import { getStoredUser } from '@/lib/storage';

function warnBootstrap(step: string) {
  return (error: unknown) => {
    console.warn(`[panic-background] ${step} falhou:`, error instanceof Error ? error.message : error);
  };
}

void bootstrapEmergencyNotifications().catch(warnBootstrap('canal de emergencia'));
void registerBackgroundNotificationTask().catch(warnBootstrap('task de notificacao'));
void getStoredUser()
  .then((raw) => {
    if (!raw) return;
    return promptEmergencyAndroidPermissionsIfNeeded();
  })
  .catch(warnBootstrap('permissoes de emergencia'));
