package com.globalgate.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import com.getcapacitor.BridgeActivity;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Direct-distribution (non-Play-Store APK) updater bridge.
 * Preserves the existing in-app APK downloader & installer flow unchanged.
 */
public final class AppDistributionBridge {
    private AppDistributionBridge() {}

    private static void emitUpdateEvent(final BridgeActivity activity, final String status, final int percent, final String message) {
        activity.runOnUiThread(() -> {
            if (activity.getBridge() == null || activity.getBridge().getWebView() == null) return;
            String safeMsg = message == null ? "" : message.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ");
            String safeStatus = status == null ? "" : status.replace("'", "\\'");
            String js = "window.dispatchEvent(new CustomEvent('android-update-progress', { detail: { status: '" + safeStatus + "', percent: " + percent + ", message: '" + safeMsg + "' } }));";
            activity.getBridge().getWebView().evaluateJavascript(js, null);
        });
    }

    public static void register(final BridgeActivity activity, final WebView webView) {
        // Lightweight marker so JS knows this is NOT a Google Play build
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public boolean isPlayStoreBuild() {
                return false;
            }

            @JavascriptInterface
            public void checkForPlayUpdate() {
                // No-op on direct APK distribution
            }
        }, "AndroidPlayUpdater");

        // Native Android In-App APK Updater (v3.7.5+)
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public boolean canRequestPackageInstalls() {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    return activity.getPackageManager().canRequestPackageInstalls();
                }
                return true;
            }

            @JavascriptInterface
            public void openInstallPermissionSettings() {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    activity.runOnUiThread(() -> {
                        try {
                            Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                            intent.setData(Uri.parse("package:" + activity.getPackageName()));
                            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            activity.startActivity(intent);
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                    });
                }
            }

            @JavascriptInterface
            public void downloadAndInstallApk(final String apkUrl, final String fileName) {
                new Thread(() -> {
                    HttpURLConnection conn = null;
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !activity.getPackageManager().canRequestPackageInstalls()) {
                            emitUpdateEvent(activity, "permission-required", 0, "Please allow 'Install unknown apps' for Global Gate, then tap Update Now again.");
                            openInstallPermissionSettings();
                            return;
                        }

                        emitUpdateEvent(activity, "downloading", 0, "Starting download...");
                        String currentUrl = apkUrl;
                        int redirects = 0;
                        while (redirects < 5) {
                            URL url = new URL(currentUrl);
                            String scheme = url.getProtocol() != null ? url.getProtocol().toLowerCase() : "";
                            String host = url.getHost() != null ? url.getHost().toLowerCase() : "";
                            boolean allowedHost = host.equals("api.globalgate.sarl")
                                || host.equals("github.com")
                                || host.endsWith(".githubusercontent.com");
                            if (!"https".equals(scheme) || !allowedHost) {
                                emitUpdateEvent(activity, "error", 0, "Blocked untrusted update URL");
                                return;
                            }
                            conn = (HttpURLConnection) url.openConnection();
                            conn.setInstanceFollowRedirects(false);
                            conn.setConnectTimeout(15000);
                            conn.setReadTimeout(60000);
                            conn.connect();
                            int code = conn.getResponseCode();
                            if (code == HttpURLConnection.HTTP_MOVED_TEMP || code == HttpURLConnection.HTTP_MOVED_PERM || code == 307 || code == 308) {
                                String nextUrl = conn.getHeaderField("Location");
                                conn.disconnect();
                                if (nextUrl == null || nextUrl.isEmpty()) break;
                                currentUrl = new URL(url, nextUrl).toString();
                                redirects++;
                                continue;
                            }
                            break;
                        }

                        if (conn == null || conn.getResponseCode() >= 400) {
                            int errCode = conn != null ? conn.getResponseCode() : 0;
                            emitUpdateEvent(activity, "error", 0, "Download failed (HTTP " + errCode + ")");
                            return;
                        }

                        int totalLength = conn.getContentLength();
                        File cacheDir = activity.getExternalCacheDir() != null ? activity.getExternalCacheDir() : activity.getCacheDir();
                        String rawName = (fileName != null && !fileName.isEmpty()) ? new File(fileName).getName() : "GlobalGate-update.apk";
                        String safeName = rawName.replaceAll("[^A-Za-z0-9._-]", "_");
                        if (!safeName.endsWith(".apk")) safeName = safeName + ".apk";
                        File apkFile = new File(cacheDir, safeName);
                        if (!apkFile.getCanonicalPath().startsWith(cacheDir.getCanonicalPath() + File.separator)) {
                            emitUpdateEvent(activity, "error", 0, "Invalid update file path");
                            return;
                        }
                        if (apkFile.exists()) {
                            apkFile.delete();
                        }

                        try (InputStream in = new BufferedInputStream(conn.getInputStream());
                             FileOutputStream out = new FileOutputStream(apkFile)) {
                            byte[] buffer = new byte[16384];
                            long downloaded = 0;
                            int lastPercent = -1;
                            int count;
                            while ((count = in.read(buffer)) != -1) {
                                out.write(buffer, 0, count);
                                downloaded += count;
                                if (totalLength > 0) {
                                    int percent = (int) ((downloaded * 100L) / totalLength);
                                    if (percent != lastPercent) {
                                        lastPercent = percent;
                                        emitUpdateEvent(activity, "downloading", percent, "Downloading update (" + percent + "%)...");
                                    }
                                }
                            }
                            out.flush();
                        }

                        emitUpdateEvent(activity, "installing", 100, "Launching Android installer...");
                        final File finalApk = apkFile;
                        activity.runOnUiThread(() -> {
                            try {
                                Uri apkUri = FileProvider.getUriForFile(
                                    activity,
                                    activity.getPackageName() + ".fileprovider",
                                    finalApk
                                );
                                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                                activity.startActivity(installIntent);
                            } catch (Exception ex) {
                                emitUpdateEvent(activity, "error", 0, "Installer launch failed: " + ex.getMessage());
                            }
                        });
                    } catch (Exception e) {
                        emitUpdateEvent(activity, "error", 0, "Update error: " + e.getMessage());
                    } finally {
                        if (conn != null) {
                            conn.disconnect();
                        }
                    }
                }).start();
            }
        }, "AndroidAppUpdater");
    }

    public static void onResume(Activity activity) {
        // Direct APK update checks are triggered from AppUpdateModal JS
    }

    public static void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
        // No-op on direct APK distribution
    }
}
