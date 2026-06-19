package br.gov.sp.franca.vitaguard

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.RemoteMessage
import expo.modules.notifications.notifications.model.Notification
import expo.modules.notifications.notifications.model.NotificationRequest
import expo.modules.notifications.notifications.model.RemoteNotificationContent
import expo.modules.notifications.notifications.model.triggers.FirebaseNotificationTrigger
import expo.modules.notifications.notifications.presentation.builders.ExpoNotificationBuilder
import expo.modules.notifications.service.NotificationsService
import expo.modules.notifications.service.delegates.SharedPreferencesNotificationCategoriesStore
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import java.util.Date
import java.util.UUID

/**
 * Apresenta alerta de panico de forma sincrona ao receber FCM.
 * Fallback direto via NotificationCompat se ExpoNotificationBuilder falhar.
 */
object PanicNotificationPresenter {
  private const val TAG = "PanicNotificationPresenter"
  private const val NOTIFY_ID = 0
  private const val CHANNEL_ID = "emergency-alerts-v3"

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

    ensureEmergencyChannel(context)

    val (title, message) = resolveTitleAndMessage(remoteMessage)
    if (title.isBlank() && message.isBlank()) {
      Log.w(TAG, "Sem title/message no FCM data-only")
      return false
    }

    return try {
      presentWithExpoBuilder(context, remoteMessage, title, message)
    } catch (error: Exception) {
      Log.e(TAG, "ExpoNotificationBuilder falhou, usando fallback", error)
      presentFallback(context, remoteMessage, title, message)
    }
  }

  private fun resolveTitleAndMessage(remoteMessage: RemoteMessage): Pair<String, String> {
    val data = remoteMessage.data
    var title = remoteMessage.notification?.title?.trim().orEmpty()
    var message = remoteMessage.notification?.body?.trim().orEmpty()

    if (title.isEmpty()) title = data["title"]?.trim().orEmpty()
    if (message.isEmpty()) {
      message = data["message"]?.trim()
        ?: data["body"]?.trim()
        ?: ""
    }

    if (title.isEmpty() || message.isEmpty()) {
      try {
        data["body"]?.let { JSONObject(it) }?.let { json ->
          if (title.isEmpty()) title = json.optString("title", "")
          if (message.isEmpty()) {
            message = json.optString("message", json.optString("body", ""))
          }
        }
      } catch (_: Exception) {
        // body nao e JSON
      }
    }

    if (title.isEmpty()) {
      title = when (data["eventType"]) {
        "HEALTH" -> "Alerta de saude"
        else -> "Alerta de panico"
      }
    }

    if (message.isEmpty()) {
      val owner = data["ownerName"] ?: "Uma pessoa"
      message = when (data["eventType"]) {
        "HEALTH" -> "$owner acionou um evento de saude."
        else -> "$owner acionou um evento de panico."
      }
    }

    return title to message
  }

  private fun ensureEmergencyChannel(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = context.getSystemService(NotificationManager::class.java) ?: return
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return

    val soundUri = Uri.parse("android.resource://${context.packageName}/${R.raw.emergency_alarm}")
    val audioAttrs = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_ALARM)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()

    val channel = NotificationChannel(
      CHANNEL_ID,
      "Alertas de emergencia",
      NotificationManager.IMPORTANCE_HIGH,
    ).apply {
      setSound(soundUri, audioAttrs)
      enableVibration(true)
      vibrationPattern = longArrayOf(0, 500, 250, 500, 250, 800, 250, 800)
      setBypassDnd(true)
      lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
    }
    manager.createNotificationChannel(channel)
  }

  private fun createLaunchPendingIntent(context: Context, remoteMessage: RemoteMessage): PendingIntent? {
    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
      ?: return null
    launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)

    remoteMessage.data["panicEventId"]?.let { launchIntent.putExtra("panicEventId", it) }

    var flags = PendingIntent.FLAG_UPDATE_CURRENT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      flags = flags or PendingIntent.FLAG_IMMUTABLE
    }
    return PendingIntent.getActivity(context, remoteMessage.hashCode(), launchIntent, flags)
  }

  private fun presentWithExpoBuilder(
    context: Context,
    remoteMessage: RemoteMessage,
    title: String,
    message: String,
  ): Boolean {
    val identifier =
      remoteMessage.data["tag"] ?: remoteMessage.messageId ?: UUID.randomUUID().toString()
    val request = NotificationRequest(
      identifier,
      RemoteNotificationContent(remoteMessage),
      FirebaseNotificationTrigger(remoteMessage),
    )
    val notification = Notification(request, Date(remoteMessage.sentTime))
    val store = SharedPreferencesNotificationCategoriesStore(context)
    val built = runBlocking {
      ExpoNotificationBuilder(context, notification, store).build()
    }

    NotificationManagerCompat.from(context).notify(identifier, NOTIFY_ID, built)
    Log.i(TAG, "Notificacao apresentada via ExpoBuilder: $title")
    return true
  }

  private fun presentFallback(
    context: Context,
    remoteMessage: RemoteMessage,
    title: String,
    message: String,
  ): Boolean {
    val identifier =
      remoteMessage.data["tag"] ?: remoteMessage.messageId ?: UUID.randomUUID().toString()
    val contentIntent = createLaunchPendingIntent(context, remoteMessage) ?: return false
    val iconRes = context.applicationInfo.icon

    val builder = NotificationCompat.Builder(context, CHANNEL_ID)
      .setSmallIcon(iconRes)
      .setContentTitle(title)
      .setContentText(message)
      .setStyle(NotificationCompat.BigTextStyle().bigText(message))
      .setContentIntent(contentIntent)
      .setAutoCancel(false)
      .setOngoing(true)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setPriority(NotificationCompat.PRIORITY_MAX)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      val nm = context.getSystemService(NotificationManager::class.java)
      if (nm == null || nm.canUseFullScreenIntent()) {
        builder.setFullScreenIntent(contentIntent, true)
      }
    } else {
      builder.setFullScreenIntent(contentIntent, true)
    }

    NotificationManagerCompat.from(context).notify(identifier, NOTIFY_ID, builder.build())
    Log.i(TAG, "Notificacao apresentada via fallback: $title")
    return true
  }
}
