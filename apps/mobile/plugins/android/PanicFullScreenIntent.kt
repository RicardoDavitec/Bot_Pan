package br.gov.sp.franca.vitaguard

import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import com.google.firebase.messaging.RemoteMessage
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.triggers.FirebaseNotificationTrigger
import org.json.JSONObject

/**
 * Full-screen intent para alertas de panico (lock screen / app morto).
 * Invocado via patch em ExpoNotificationBuilder (prebuild).
 */
object PanicFullScreenIntent {
  private val EMERGENCY_CHANNELS = setOf(
    "emergency-alerts-v3",
    "emergency-alerts-v2",
    "emergency-alerts",
  )

  fun applyIfNeeded(
    context: Context,
    builder: NotificationCompat.Builder,
    notification: Notification,
    contentIntent: android.app.PendingIntent,
  ) {
    if (!isEmergencyPanic(notification)) return

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      val nm = context.getSystemService(NotificationManager::class.java)
      if (nm != null && !nm.canUseFullScreenIntent()) {
        builder.setCategory(NotificationCompat.CATEGORY_ALARM)
        builder.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
        builder.setPriority(NotificationCompat.PRIORITY_MAX)
        return
      }
    }

    builder.setCategory(NotificationCompat.CATEGORY_ALARM)
    builder.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
    builder.setPriority(NotificationCompat.PRIORITY_MAX)
    builder.setFullScreenIntent(contentIntent, true)
  }

  private fun isEmergencyPanic(notification: Notification): Boolean {
    val content = notification.notificationRequest.content
    val trigger = notification.notificationRequest.trigger

    if (trigger is FirebaseNotificationTrigger) {
      val remoteMessage: RemoteMessage = trigger.remoteMessage
      val data: Map<String, String> = remoteMessage.data
      val type = data["type"] ?: data["notificationType"]
      if (type == "alarm_pulse" || type == "read_receipt") return false
      val panicEventId = data["panicEventId"]
      if (!panicEventId.isNullOrBlank()) return true
      val channelId = data["channelId"] ?: remoteMessage.notification?.channelId
      if (channelId != null && EMERGENCY_CHANNELS.contains(channelId)) {
        return data["eventType"] == "PANIC" || data["eventType"] == "HEALTH"
      }
    }

    val body = content.body
    if (body is JSONObject) {
      val type = body.optString("type", "")
      if (type == "alarm_pulse" || type == "read_receipt") return false
      if (body.has("panicEventId")) return true
    }

    return false
  }
}
