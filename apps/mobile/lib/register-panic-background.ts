/**
 * Carrega a task headless e registra canal/task o mais cedo possivel.
 * Necessario para expo-task-manager executar com app morto/suspenso.
 */
import '@/lib/background-notification-task';
import { registerBackgroundNotificationTask } from '@/lib/background-notification-task';
import { bootstrapEmergencyNotifications } from '@/lib/panic-notification';

void bootstrapEmergencyNotifications();
void registerBackgroundNotificationTask();
