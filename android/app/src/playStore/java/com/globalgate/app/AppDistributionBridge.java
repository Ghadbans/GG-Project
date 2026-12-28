package com.globalgate.app;

import android.app.Activity;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

/**
 * Google Play Store distribution bridge.
 * Uses the official Play In-App Updates API (AppUpdateType.IMMEDIATE) and
 * intentionally excludes all APK sideloading code and REQUEST_INSTALL_PACKAGES usage.
 */
public final class AppDistributionBridge {
    private static final int PLAY_UPDATE_REQUEST_CODE = 7117;
    private static AppUpdateManager appUpdateManager;
    private static boolean userDismissedThisSession = false;

    private AppDistributionBridge() {}

    public static void register(final BridgeActivity activity, final WebView webView) {
        appUpdateManager = AppUpdateManagerFactory.create(activity);

        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public boolean isPlayStoreBuild() {
                return true;
            }

            @JavascriptInterface
            public void checkForPlayUpdate() {
                activity.runOnUiThread(() -> checkForUpdateInternal(activity, true));
            }
        }, "AndroidPlayUpdater");

        checkForUpdateInternal(activity, false);
    }

    private static void checkForUpdateInternal(final Activity activity, final boolean forceCheck) {
        try {
            if (activity == null || activity.isFinishing()) return;
            if (appUpdateManager == null) {
                appUpdateManager = AppUpdateManagerFactory.create(activity);
            }
            if (forceCheck) {
                userDismissedThisSession = false;
            }
            appUpdateManager.getAppUpdateInfo().addOnSuccessListener(info -> startImmediateIfAvailable(activity, info));
        } catch (Exception ignored) {
            // Silently ignore if Play Services is unavailable on device
        }
    }

    private static void startImmediateIfAvailable(Activity activity, AppUpdateInfo appUpdateInfo) {
        if (activity == null || activity.isFinishing() || appUpdateInfo == null) return;
        int availability = appUpdateInfo.updateAvailability();
        boolean inProgress = availability == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;
        boolean available = availability == UpdateAvailability.UPDATE_AVAILABLE && !userDismissedThisSession;
        if ((inProgress || available) && appUpdateInfo.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
            try {
                appUpdateManager.startUpdateFlowForResult(
                    appUpdateInfo,
                    activity,
                    AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(),
                    PLAY_UPDATE_REQUEST_CODE
                );
            } catch (Exception ignored) {
                // Avoid crashing startup if Play update flow cannot launch
            }
        }
    }

    public static void onResume(Activity activity) {
        try {
            if (activity == null || activity.isFinishing() || appUpdateManager == null) return;
            appUpdateManager.getAppUpdateInfo().addOnSuccessListener(info -> {
                if (info != null
                    && info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS
                    && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                    startImmediateIfAvailable(activity, info);
                }
            });
        } catch (Exception ignored) {
            // Ignore silently
        }
    }

    public static void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
        if (requestCode == PLAY_UPDATE_REQUEST_CODE && resultCode != Activity.RESULT_OK) {
            userDismissedThisSession = true;
        }
    }
}
