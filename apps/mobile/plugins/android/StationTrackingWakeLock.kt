package br.gov.sp.franca.vitaguard

import android.content.Context
import android.os.PowerManager

object StationTrackingWakeLock {
    private const val TAG = "Vitaguard:StationTracking"
    private const val MAX_HOLD_MS = 12L * 60L * 60L * 1000L

    private var wakeLock: PowerManager.WakeLock? = null

    fun acquire(context: Context) {
        if (wakeLock?.isHeld == true) return
        val pm = context.applicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, TAG).apply {
            setReferenceCounted(false)
            acquire(MAX_HOLD_MS)
        }
    }

    fun release() {
        try {
            wakeLock?.let {
                if (it.isHeld) it.release()
            }
        } catch (_: Exception) {
            // WakeLock ja liberado.
        } finally {
            wakeLock = null
        }
    }

    fun isHeld(): Boolean = wakeLock?.isHeld == true
}
