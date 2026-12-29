package com.globalgate.app;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Rule 221: Apply NoActionBar theme BEFORE EdgeToEdge.enable() touches DecorView,
        // preventing Android from inflating a native white ActionBar with squished splash background.
        setTheme(R.style.AppTheme_NoActionBar);
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        View decorView = getWindow().getDecorView();
        decorView.setBackgroundColor(android.graphics.Color.parseColor("#30368a"));
        ViewCompat.setOnApplyWindowInsetsListener(decorView, (v, insets) -> {
            Insets systemBars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            int imeBottom = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            v.setPadding(
                systemBars.left,
                systemBars.top,
                systemBars.right,
                Math.max(systemBars.bottom, imeBottom)
            );
            return WindowInsetsCompat.CONSUMED;
        });

        if (getBridge() != null && getBridge().getWebView() != null) {
            // 1. Native Android Print / Save as PDF
            getBridge().getWebView().addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void printDocument(final String documentName) {
                    runOnUiThread(() -> {
                        try {
                            android.print.PrintManager printManager = (android.print.PrintManager) getSystemService(Context.PRINT_SERVICE);
                            if (printManager != null) {
                                String jobName = (documentName != null && !documentName.isEmpty()) ? documentName : "GlobalGate_Document";
                                android.print.PrintDocumentAdapter printAdapter = getBridge().getWebView().createPrintDocumentAdapter(jobName);
                                printManager.print(jobName, printAdapter, new android.print.PrintAttributes.Builder()
                                    .setMediaSize(android.print.PrintAttributes.MediaSize.ISO_A4)
                                    .setMinMargins(android.print.PrintAttributes.Margins.NO_MARGINS)
                                    .build());
                            }
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                    });
                }
            }, "AndroidNativePrint");

            // 2. Flavor-specific updater bridge:
            //    - direct flavor: existing AndroidAppUpdater APK sideloader
            //    - playStore flavor: Google Play In-App Updates (AppUpdateType.IMMEDIATE), zero sideloading
            AppDistributionBridge.register(this, getBridge().getWebView());
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        AppDistributionBridge.onResume(this);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        AppDistributionBridge.onActivityResult(this, requestCode, resultCode, data);
    }
}
