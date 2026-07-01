package br.gov.sp.franca.vitaguard

import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageView
import android.widget.TextView

object TrackerBubbleManager {
    private const val PREFS_NAME = "tracker_bubble_prefs"
    private const val KEY_SHOULD_SHOW = "should_show"
    private const val KEY_BUBBLE_STYLE = "bubble_style"
    private const val KEY_DEEP_LINK_PATH = "deep_link_path"

    private const val STYLE_TRACKER = "tracker"

    private var bubbleView: View? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var windowManager: WindowManager? = null

    private fun prefs(context: Context): SharedPreferences {
        return context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    private fun shouldShow(context: Context): Boolean {
        return prefs(context).getBoolean(KEY_SHOULD_SHOW, false)
    }

    private fun storedStyle(context: Context): String {
        return prefs(context).getString(KEY_BUBBLE_STYLE, STYLE_TRACKER) ?: STYLE_TRACKER
    }

    private fun storedDeepLinkPath(context: Context): String {
        return prefs(context).getString(KEY_DEEP_LINK_PATH, "station-tracker") ?: "station-tracker"
    }

    fun isShowing(): Boolean = bubbleView?.isAttachedToWindow == true

    fun show(context: Context, style: String = STYLE_TRACKER, deepLinkPath: String = "station-tracker") {
        val appContext = context.applicationContext
        prefs(appContext).edit()
            .putBoolean(KEY_SHOULD_SHOW, true)
            .putString(KEY_BUBBLE_STYLE, style)
            .putString(KEY_DEEP_LINK_PATH, deepLinkPath)
            .apply()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(appContext)) {
            return
        }

        removeStaleView(appContext)
        syncKeepAliveService(appContext, style, true)
        addBubbleView(appContext, style)
    }

    fun restoreIfNeeded(context: Context) {
        val appContext = context.applicationContext
        if (!shouldShow(appContext)) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(appContext)) {
            return
        }

        val style = storedStyle(appContext)
        syncKeepAliveService(appContext, style, true)

        if (isShowing()) return

        removeStaleView(appContext)
        addBubbleView(appContext, style)
    }

    fun onScreenOff(context: Context) {
        if (!shouldShow(context.applicationContext)) return
        removeStaleView(context.applicationContext)
    }

    fun hide(context: Context) {
        val appContext = context.applicationContext
        val style = storedStyle(appContext)
        prefs(appContext).edit().putBoolean(KEY_SHOULD_SHOW, false).apply()
        syncKeepAliveService(appContext, style, false)
        removeStaleView(appContext)
    }

    private fun syncKeepAliveService(context: Context, style: String, enabled: Boolean) {
        if (style == STYLE_TRACKER) return
        if (enabled) {
            FloatingBubbleForegroundService.start(context, style)
        } else {
            FloatingBubbleForegroundService.stop(context)
        }
    }

    private fun addBubbleView(appContext: Context, style: String) {
        val wm = appContext.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        windowManager = wm

        val density = appContext.resources.displayMetrics.density
        val sizePx = (56 * density).toInt()
        val marginPx = (16 * density).toInt()

        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            sizePx,
            sizePx,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT,
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = appContext.resources.displayMetrics.widthPixels - sizePx - marginPx
            y = appContext.resources.displayMetrics.heightPixels - sizePx - (marginPx * 4)
        }
        layoutParams = params

        val contentView = createBubbleContent(appContext, style, density)
        attachDragAndTap(contentView, appContext)

        bubbleView = contentView
        wm.addView(contentView, params)
    }

    private fun createBubbleContent(context: Context, style: String, density: Float): View {
        val padding = (8 * density).toInt()
        val elevation = TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            6f,
            context.resources.displayMetrics,
        )

        return when (style) {
            FloatingBubbleForegroundService.STYLE_DISGUISED -> TextView(context).apply {
                text = "kcal"
                textSize = 11f
                setTextColor(Color.WHITE)
                typeface = Typeface.DEFAULT_BOLD
                gravity = Gravity.CENTER
                setPadding(padding, padding, padding, padding)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(0xFF43A047.toInt())
                }
                this.elevation = elevation
                contentDescription = "Calorias Facil"
            }
            FloatingBubbleForegroundService.STYLE_CONTACT -> TextView(context).apply {
                text = "🔔"
                textSize = 22f
                gravity = Gravity.CENTER
                setPadding(padding, padding, padding, padding)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(0xFFEF6C00.toInt())
                }
                this.elevation = elevation
                contentDescription = "Alertas recebidos"
            }
            else -> ImageView(context).apply {
                val icon = context.packageManager.getApplicationIcon(context.packageName)
                setImageDrawable(icon)
                scaleType = ImageView.ScaleType.CENTER_INSIDE
                setPadding(padding, padding, padding, padding)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(0xFF005BBB.toInt())
                }
                this.elevation = elevation
                contentDescription = if (style == STYLE_TRACKER) "Abrir rastreador" else "VitaGuard"
            }
        }
    }

    private fun attachDragAndTap(view: View, context: Context) {
        var dragStartX = 0
        var dragStartY = 0
        var touchStartX = 0f
        var touchStartY = 0f
        var moved = false

        view.setOnTouchListener { _, event ->
            val lp = layoutParams ?: return@setOnTouchListener false
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    dragStartX = lp.x
                    dragStartY = lp.y
                    touchStartX = event.rawX
                    touchStartY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - touchStartX).toInt()
                    val dy = (event.rawY - touchStartY).toInt()
                    if (kotlin.math.abs(dx) > 4 || kotlin.math.abs(dy) > 4) {
                        moved = true
                    }
                    lp.x = dragStartX + dx
                    lp.y = dragStartY + dy
                    windowManager?.updateViewLayout(bubbleView, lp)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        openDeepLink(context, storedDeepLinkPath(context))
                    }
                    true
                }
                else -> false
            }
        }
    }

    private fun removeStaleView(context: Context) {
        val view = bubbleView ?: return
        try {
            val wm = windowManager
                ?: context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            wm.removeView(view)
        } catch (_: Exception) {
            // View ja removida pelo sistema.
        } finally {
            bubbleView = null
            layoutParams = null
            windowManager = null
        }
    }

    private fun openDeepLink(context: Context, path: String) {
        val scheme = context.packageName.let { pkg ->
            when {
                pkg.contains("vitaguard") -> "vitaguard"
                else -> "botaodopanico"
            }
        }
        val intent = Intent(context, MainActivity::class.java).apply {
            addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP or
                    Intent.FLAG_ACTIVITY_REORDER_TO_FRONT,
            )
            data = Uri.parse("$scheme://$path")
        }
        context.startActivity(intent)
    }

    fun restoreIfNeededOnMainThread(context: Context) {
        Handler(Looper.getMainLooper()).post {
            restoreIfNeeded(context)
        }
    }
}
