package br.gov.sp.franca.vitaguard

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

/**
 * Mantem o processo vivo enquanto o atalho flutuante (usuario/contato) estiver ativo.
 * O rastreio GPS usa o FGS de localizacao do expo-location e nao depende deste servico.
 */
class FloatingBubbleForegroundService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val style = intent?.getStringExtra(EXTRA_STYLE) ?: STYLE_VITAGUARD
        ensureChannel()
        val notification = buildNotification(style)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
        return START_STICKY
    }

    override fun onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
        super.onDestroy()
    }

    private fun buildNotification(style: String): Notification {
        val launchIntent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        val pending = PendingIntent.getActivity(
            this,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val (title, body) = when (style) {
            STYLE_DISGUISED -> "Calorias Facil" to "Registro alimentar em segundo plano"
            STYLE_CONTACT -> "VitaGuard" to "Atalho para alertas recebidos"
            else -> "VitaGuard" to "Atalho de emergencia ativo"
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(body)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pending)
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build()
    }

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = getSystemService(NotificationManager::class.java) ?: return
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Atalho flutuante",
            NotificationManager.IMPORTANCE_LOW,
        ).apply {
            description = "Mantem o atalho flutuante disponivel com a tela bloqueada"
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }

    companion object {
        const val CHANNEL_ID = "floating-bubble-shortcut-v1"
        private const val NOTIFICATION_ID = 8844
        private const val EXTRA_STYLE = "bubble_style"
        const val STYLE_VITAGUARD = "vitaguard"
        const val STYLE_DISGUISED = "disguised"
        const val STYLE_CONTACT = "contact"

        fun start(context: Context, style: String) {
            val appContext = context.applicationContext
            val intent = Intent(appContext, FloatingBubbleForegroundService::class.java).apply {
                putExtra(EXTRA_STYLE, style)
            }
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    appContext.startForegroundService(intent)
                } else {
                    appContext.startService(intent)
                }
            } catch (_: Exception) {
                // Falha ao iniciar FGS — bolha ainda pode aparecer com app em foreground.
            }
        }

        fun stop(context: Context) {
            val appContext = context.applicationContext
            try {
                appContext.stopService(Intent(appContext, FloatingBubbleForegroundService::class.java))
            } catch (_: Exception) {
                // Servico ja parado.
            }
        }
    }
}
