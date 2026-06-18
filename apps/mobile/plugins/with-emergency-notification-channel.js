const { withMainApplication } = require('@expo/config-plugins');

const IMPORTS = `
import android.app.NotificationChannel
import android.app.NotificationManager
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat`;

const METHOD = `
  private fun createEmergencyNotificationChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = getSystemService(NotificationManager::class.java) ?: return
    val soundUri = Uri.parse("android.resource://$packageName/" + R.raw.emergency_alarm)
    val audioAttrs = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_ALARM)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()

    fun ensureChannel(channelId: String) {
      if (manager.getNotificationChannel(channelId) != null) return
      val channel = NotificationChannel(channelId, "Alertas de emergencia", NotificationManager.IMPORTANCE_MAX).apply {
        setSound(soundUri, audioAttrs)
        enableVibration(true)
        vibrationPattern = longArrayOf(0, 500, 250, 500, 250, 800, 250, 800)
        setBypassDnd(true)
        lockscreenVisibility = NotificationCompat.VISIBILITY_PUBLIC
      }
      manager.createNotificationChannel(channel)
    }

    ensureChannel("emergency-alerts-v3")
    ensureChannel("emergency-alerts-v2")
    ensureChannel("emergency-alerts")
  }`;

function withEmergencyNotificationChannel(config) {
  return withMainApplication(config, (config) => {
    let src = config.modResults.contents;
    if (src.includes('createEmergencyNotificationChannel')) {
      return config;
    }

    src = src.replace(
      'import android.content.res.Configuration',
      `import android.content.res.Configuration${IMPORTS}`,
    );
    src = src.replace(
      '  override fun onCreate() {',
      `${METHOD}\n  override fun onCreate() {`,
    );
    src = src.replace(
      '    super.onCreate()',
      '    super.onCreate()\n    createEmergencyNotificationChannel()',
    );

    config.modResults.contents = src;
    return config;
  });
}

module.exports = withEmergencyNotificationChannel;
