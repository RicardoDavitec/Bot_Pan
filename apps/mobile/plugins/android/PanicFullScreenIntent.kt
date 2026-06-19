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
 * Full-screen intent + notificacao persistente ate reconhecimento.
 */
object PanicFullScreenIntent {
  fun applyIfNeeded(
    context: Context,
    builder: NotificationCompat.Builder,
    notification: Notification,
    contentIntent: android.app.PendingIntent,
  ) {
    if (!isEmergencyPanic(notification)) return

    builder.setAutoCancel(false)
    builder.setOngoing(true)
    builder.setCategory(NotificationCompat.CATEGORY_ALARM)
    builder.setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
    builder.setPriority(NotificationCompat.PRIORITY_MAX)
    builder.setOnlyAlertOnce(false)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      builder.setTimeoutAfter(0)
    }

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      val nm = context.getSystemService(NotificationManager::class.java)
      if (nm != null && !nm.canUseFullScreenIntent()) {
        return
      }
    }

    builder.setFullScreenIntent(contentIntent, true)
  }

  private fun isEmergencyPanic(notification: Notification): Boolean {
    val content = notification.notificationRequest.content
    val trigger = notification.notificationRequest.trigger

    if (trigger is FirebaseNotificationTrigger) {
      val remoteMessage: RemoteMessage = trigger.remoteMessage
      return PanicNotificationPresenter.isPanicRemoteMessage(remoteMessage)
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
