package br.gov.sp.franca.vitaguard

import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageView

object TrackerBubbleManager {
    private var bubbleView: View? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var windowManager: WindowManager? = null

    fun isShowing(): Boolean = bubbleView != null

    fun show(context: Context) {
        if (bubbleView != null) return

        val appContext = context.applicationContext
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(appContext)) {
            return
        }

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

        val imageView = ImageView(appContext).apply {
            val icon = appContext.packageManager.getApplicationIcon(appContext.packageName)
            setImageDrawable(icon)
            scaleType = ImageView.ScaleType.CENTER_INSIDE
            val padding = (8 * density).toInt()
            setPadding(padding, padding, padding, padding)
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(0xFF005BBB.toInt())
            }
            elevation = TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP,
                6f,
                appContext.resources.displayMetrics,
            )
            contentDescription = "Abrir rastreador VitaGuard"
        }

        var dragStartX = 0
        var dragStartY = 0
        var touchStartX = 0f
        var touchStartY = 0f
        var moved = false

        imageView.setOnTouchListener { _, event ->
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
                        openTracker(appContext)
                    }
                    true
                }
                else -> false
            }
        }

        bubbleView = imageView
        wm.addView(imageView, params)
    }

    fun hide(context: Context) {
        val view = bubbleView ?: return
        try {
            val wm = windowManager
                ?: context.applicationContext.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            wm.removeView(view)
        } catch (_: Exception) {
            // View ja removida ou contexto invalido.
        } finally {
            bubbleView = null
            layoutParams = null
            windowManager = null
        }
    }

    private fun openTracker(context: Context) {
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
            data = Uri.parse("$scheme://station-tracker")
        }
        context.startActivity(intent)
    }
}
