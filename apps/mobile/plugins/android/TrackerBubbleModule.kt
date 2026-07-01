package br.gov.sp.franca.vitaguard

import android.os.Handler
import android.os.Looper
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
    fun isShowing(promise: Promise) {
        promise.resolve(TrackerBubbleManager.isShowing())
    }
}
