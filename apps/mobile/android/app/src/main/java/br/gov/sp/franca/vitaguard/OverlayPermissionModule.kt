package br.gov.sp.franca.vitaguard

import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class OverlayPermissionModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String {
        return "OverlayPermission"
    }

    @ReactMethod
    fun isGranted(promise: Promise) {
        val context = reactApplicationContext
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            promise.resolve(Settings.canDrawOverlays(context))
        } else {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun requestPermission() {
        openOverlaySettings()
    }

    @ReactMethod
    fun openOverlaySettings() {
        val context = reactApplicationContext
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + context.packageName)
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {
                val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            }
        }
    }

    @ReactMethod
    fun isFullScreenIntentGranted(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            promise.resolve(true)
            return
        }
        val nm = reactApplicationContext.getSystemService(NotificationManager::class.java)
        promise.resolve(nm?.canUseFullScreenIntent() ?: false)
    }

    @ReactMethod
    fun openFullScreenIntentSettings() {
        val context = reactApplicationContext
        val pkg = context.packageName
        try {
            val intent = Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT").apply {
                putExtra("android.provider.extra.APP_PACKAGE", pkg)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            try {
                val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:$pkg")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {
                openNotificationSettings()
            }
        }
    }

    @ReactMethod
    fun openNotificationSettings() {
        val context = reactApplicationContext
        val pkg = context.packageName
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, pkg)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } else {
                openAppSettings()
            }
        } catch (_: Exception) {
            openAppSettings()
        }
    }

    @ReactMethod
    fun openAppSettings() {
        val context = reactApplicationContext
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:" + context.packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    @ReactMethod
    fun isIgnoringBatteryOptimizations(promise: Promise) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            promise.resolve(true)
            return
        }
        try {
            val pm = reactApplicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
            promise.resolve(pm.isIgnoringBatteryOptimizations(reactApplicationContext.packageName))
        } catch (e: Exception) {
            promise.reject("BATTERY_OPTIMIZATION", e.message, e)
        }
    }

    /**
     * S2.P8: abre a tela do fabricante para o passo pedido. Tenta cada candidato com startActivity
     * (resolveActivity mente no Android 11+); esgotou -> detalhes do app. Resolve "oem" ou "fallback".
     */
    @ReactMethod
    fun openOemSettings(kind: String, promise: Promise) {
        val pkg = reactApplicationContext.packageName
        for (intent in oemCandidates(kind, pkg)) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactApplicationContext.startActivity(intent)
                promise.resolve("oem")
                return
            } catch (_: Exception) {
                // proximo candidato
            }
        }
        try {
            openAppSettings()
            promise.resolve("fallback")
        } catch (e: Exception) {
            promise.reject("OEM_SETTINGS", e.message, e)
        }
    }

    private fun oemCandidates(kind: String, pkg: String): List<Intent> {
        val label = try {
            reactApplicationContext.applicationInfo.loadLabel(reactApplicationContext.packageManager).toString()
        } catch (_: Exception) {
            pkg
        }
        return when (kind) {
            "AUTOSTART" -> listOf(
                Intent().setComponent(ComponentName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity")),
                Intent("miui.intent.action.OP_AUTO_START").addCategory(Intent.CATEGORY_DEFAULT),
            )
            "BG_POPUP", "LOCKSCREEN" -> listOf(
                Intent("miui.intent.action.APP_PERM_EDITOR")
                    .setComponent(ComponentName("com.miui.securitycenter", "com.miui.permcenter.permissions.PermissionsEditorActivity"))
                    .putExtra("extra_pkgname", pkg),
                Intent("miui.intent.action.APP_PERM_EDITOR").putExtra("extra_pkgname", pkg),
            )
            "BATTERY_EXEMPT" -> listOf(
                Intent().setComponent(ComponentName("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity"))
                    .putExtra("package_name", pkg)
                    .putExtra("package_label", label),
                Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$pkg")),
                Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
            )
            "FULL_SCREEN_INTENT" -> listOf(
                Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT").putExtra("android.provider.extra.APP_PACKAGE", pkg),
            )
            "NOTIFICATIONS" -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                listOf(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, pkg))
            } else {
                emptyList()
            }
            else -> emptyList()
        }
    }
}
