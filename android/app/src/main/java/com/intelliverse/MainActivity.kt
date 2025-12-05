package com.intelliverse
import android.content.Intent
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

import android.os.Bundle;
import android.provider.Settings
import android.view.WindowManager
import android.net.Uri

class MainActivity : ReactActivity() {

    private val OVERLAY_PERMISSION_REQUEST_CODE: Int = (Math.random() * Short.MAX_VALUE).toInt()

    override fun onCreate(savedInstanceState: Bundle?) {

        // Commented out: Do not request overlay permission at app start
        // if (!Settings.canDrawOverlays(this)) {
        //     val intent = Intent(
        //         Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        //         Uri.parse("package:$packageName")
        //     )
        //     startActivityForResult(intent, OVERLAY_PERMISSION_REQUEST_CODE)
        // }

        val w = window;

        w.setFlags(
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED,
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
        )

        super.onCreate(savedInstanceState)
    }

    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    override fun getMainComponentName(): String = "Intelliverse"

    /**
     * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
     * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
     */
    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}

