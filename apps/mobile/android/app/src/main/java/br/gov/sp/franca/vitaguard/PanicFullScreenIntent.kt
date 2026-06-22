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

    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
    if (launchIntent != null) {
      launchIntent.addFlags(
        android.content.Intent.FLAG_ACTIVITY_NEW_TASK or
          android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP or
          android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP
      )
      
      val trigger = notification.notificationRequest.trigger
      if (trigger is FirebaseNotificationTrigger) {
        val remoteMessage = trigger.remoteMessage
        remoteMessage.data["panicEventId"]?.let { launchIntent.putExtra("panicEventId", it) }
      } else {
        val body = notification.notificationRequest.content.body
        if (body is JSONObject) {
          val id = body.optString("panicEventId", "")
          if (id.isNotBlank()) {
            launchIntent.putExtra("panicEventId", id)
          }
        }
      }

      var flags = android.app.PendingIntent.FLAG_UPDATE_CURRENT
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        flags = flags or android.app.PendingIntent.FLAG_IMMUTABLE
      }

      val options = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        android.app.ActivityOptions.makeBasic()
          .setPendingIntentBackgroundActivityStartMode(android.app.ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED)
          .toBundle()
      } else {
        null
      }

      val customFsiIntent = android.app.PendingIntent.getActivity(
        context,
        notification.hashCode(),
        launchIntent,
        flags,
        options
      )
      builder.setFullScreenIntent(customFsiIntent, true)
    } else {
      builder.setFullScreenIntent(contentIntent, true)
    }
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
