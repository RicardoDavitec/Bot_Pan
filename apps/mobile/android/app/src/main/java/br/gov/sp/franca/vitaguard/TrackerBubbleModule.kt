package br.gov.sp.franca.vitaguard

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class TrackerBubbleModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "TrackerBubble"

    @ReactMethod
    fun show(promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            try {
                TrackerBubbleManager.show(reactApplicationContext)
                promise.resolve(TrackerBubbleManager.isShowing())
            } catch (e: Exception) {
                promise.reject("TRACKER_BUBBLE_SHOW", e.message, e)
            }
        }
    }

    @ReactMethod
    fun showWithOptions(style: String, deepLinkPath: String, promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            try {
                TrackerBubbleManager.show(reactApplicationContext, style, deepLinkPath)
                promise.resolve(TrackerBubbleManager.isShowing())
            } catch (e: Exception) {
                promise.reject("TRACKER_BUBBLE_SHOW", e.message, e)
            }
        }
    }

    @ReactMethod
    fun hide(promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            try {
                TrackerBubbleManager.hide(reactApplicationContext)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("TRACKER_BUBBLE_HIDE", e.message, e)
            }
        }
    }

    @ReactMethod
    fun restore(promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            try {
                TrackerBubbleManager.restoreIfNeeded(reactApplicationContext)
                promise.resolve(TrackerBubbleManager.isShowing())
            } catch (e: Exception) {
                promise.reject("TRACKER_BUBBLE_RESTORE", e.message, e)
            }
        }
    }

    @ReactMethod
    fun isShowing(promise: Promise) {
        promise.resolve(TrackerBubbleManager.isShowing())
    }

    @ReactMethod
    fun acquireWakeLock(promise: Promise) {
        try {
            StationTrackingWakeLock.acquire(reactApplicationContext)
            promise.resolve(StationTrackingWakeLock.isHeld())
        } catch (e: Exception) {
            promise.reject("STATION_WAKE_LOCK", e.message, e)
        }
    }

    @ReactMethod
    fun releaseWakeLock(promise: Promise) {
        try {
            StationTrackingWakeLock.release()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("STATION_WAKE_LOCK", e.message, e)
        }
    }

    @ReactMethod
    fun isBatteryOptimizationIgnored(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            promise.resolve(true)
            return
        }
        try {
            val pm = reactApplicationContext.getSystemService(android.content.Context.POWER_SERVICE) as android.os.PowerManager
            promise.resolve(pm.isIgnoringBatteryOptimizations(reactApplicationContext.packageName))
        } catch (e: Exception) {
            promise.reject("BATTERY_OPTIMIZATION", e.message, e)
        }
    }

    @ReactMethod
    fun requestBatteryOptimizationExemption() {
        val context = reactApplicationContext
        val pkg = context.packageName
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(
                    Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:$pkg"),
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
                return
            } catch (_: Exception) {
                // Fallback abaixo.
            }
        }
        try {
            val intent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:$pkg")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }
}
