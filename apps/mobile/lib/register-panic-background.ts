/**
 * Carrega a task headless e registra canal/task o mais cedo possivel.
 * Necessario para expo-task-manager executar com app morto/suspenso.
 */
import '@/lib/background-notification-task';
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
