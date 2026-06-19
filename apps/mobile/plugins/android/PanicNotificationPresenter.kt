package br.gov.sp.franca.vitaguard

import android.content.Context
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.RemoteMessage
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationRequest
import expo.modules.notifications.notifications.model.RemoteNotificationContent
import expo.modules.notifications.notifications.model.triggers.FirebaseNotificationTrigger
import expo.modules.notifications.notifications.presentation.builders.ExpoNotificationBuilder
import expo.modules.notifications.service.delegates.SharedPreferencesNotificationCategoriesStore
import kotlinx.coroutines.runBlocking
import java.util.Date
import java.util.UUID

/**
 * Apresenta alerta de panico de forma sincrona ao receber FCM data-only.
 * O fluxo async do expo-notifications (CoroutineScope) pode nao concluir com app morto.
 */
object PanicNotificationPresenter {
  private const val NOTIFY_ID = 0

  private val EMERGENCY_CHANNELS = setOf(
    "emergency-alerts-v3",
    "emergency-alerts-v2",
    "emergency-alerts",
  )

  fun isPanicRemoteMessage(remoteMessage: RemoteMessage): Boolean {
    val data = remoteMessage.data
    val type = data["type"] ?: data["notificationType"]
    if (type == "alarm_pulse" || type == "read_receipt") return false

    if (!data["panicEventId"].isNullOrBlank()) return true

    val channelId = data["channelId"] ?: remoteMessage.notification?.channelId
    if (channelId != null && EMERGENCY_CHANNELS.contains(channelId)) {
      return data["eventType"] == "PANIC" || data["eventType"] == "HEALTH"
    }

    return false
  }

  fun tryPresentSynchronously(context: Context, remoteMessage: RemoteMessage): Boolean {
    if (!isPanicRemoteMessage(remoteMessage)) return false

    val content = RemoteNotificationContent(remoteMessage)
    if (content.title.isNullOrBlank() && content.text.isNullOrBlank()) return false

    val identifier =
      remoteMessage.data["tag"] ?: remoteMessage.messageId ?: UUID.randomUUID().toString()
    val request = NotificationRequest(
      identifier,
      content,
      FirebaseNotificationTrigger(remoteMessage),
    )
    val notification = Notification(request, Date(remoteMessage.sentTime))
    val store = SharedPreferencesNotificationCategoriesStore(context)
    val built = runBlocking {
      ExpoNotificationBuilder(context, notification, store).build()
    }

    NotificationManagerCompat.from(context).notify(identifier, NOTIFY_ID, built)
    return true
  }
}
