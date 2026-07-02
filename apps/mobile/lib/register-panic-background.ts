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

void bootstrapEmergencyNotifications();
void registerBackgroundNotificationTask();
void getStoredUser()
  .then((raw) => {
    if (!raw) return;
    return promptEmergencyAndroidPermissionsIfNeeded();
  })
  .catch(() => undefined);
