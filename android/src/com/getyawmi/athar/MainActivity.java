package com.getyawmi.athar;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

// الغلاف: الموقع نفسه جوه التطبيق، بيتقرأ من داخل الملفات (يعمل بدون إنترنت)،
// وفيه جسر صغير بيبعت إعدادات المواقيت للتطبيق عشان يجدول الأذان.
public class MainActivity extends Activity {

    static final String HOST = "appassets.androidplatform.net";
    static final String ORIGIN = "https://" + HOST;
    static final int REQ_NOTIF = 1;
    static final int REQ_GEO = 2;

    private WebView web;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Notify.ensureChannels(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF8F3E8);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setGeolocationEnabled(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.setWebViewClient(new AssetClient());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "AtharNative");
        setContentView(web);
        web.loadUrl(ORIGIN + "/index.html");
        AdhanScheduler.rescheduleIfStale(this);
        askNotifications();
        handleRoute(getIntent());
        if (isSettingsShortcut(getIntent())) startActivity(new Intent(this, SettingsActivity.class));
        voiceHintOnce();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (isSettingsShortcut(intent)) {
            startActivity(new Intent(this, SettingsActivity.class));
            return;
        }
        handleRoute(intent);
    }

    // اختصار الضغطة الطويلة على الأيقونة بييجي هنا
    private boolean isSettingsShortcut(Intent i) {
        return i != null && i.getData() != null && "voice-settings".equals(i.getData().getHost());
    }

    private void handleRoute(Intent intent) {
        if (intent == null) return;
        final String route = intent.getStringExtra("route");
        if (route == null || route.length() == 0) return;
        final String hash = route.startsWith("#") ? route.substring(1) : route;
        web.postDelayed(new Runnable() {
            @Override public void run() {
                web.evaluateJavascript("location.hash=" + jsString(hash), null);
            }
        }, 600);
    }

    static String jsString(String v) {
        StringBuilder b = new StringBuilder("'");
        for (int i = 0; i < v.length(); i++) {
            char c = v.charAt(i);
            if (c == '\'' || c == '\\') b.append('\\');
            b.append(c);
        }
        return b.append('\'').toString();
    }

    // أول مرة بعد التحديث: نعرّفها إن فيه تنبيهات صوتية جديدة وفين مفاتيحها
    private void voiceHintOnce() {
        final android.content.SharedPreferences p = AdhanScheduler.prefs(this);
        if (p.getBoolean("voice_hint_shown", false)) return;
        p.edit().putBoolean("voice_hint_shown", true).apply();
        new android.app.AlertDialog.Builder(this)
                .setTitle("تنبيهات صوتية جديدة")
                .setMessage("الدعاء بعد الأذان، والصلاة على النبي كل ٣ ساعات، و«اقتربت صلاة …» قبل كل صلاة، وأذكار الصباح والمساء: كلها بقت بتتقال بصوت عربي والتطبيق مقفول.\n\nمفاتيحها في «التنبيهات الصوتية»: اضغطي مطوّل على أيقونة أثر واختاريها، أو من هنا.")
                .setPositiveButton("الإعدادات", new android.content.DialogInterface.OnClickListener() {
                    @Override public void onClick(android.content.DialogInterface d, int w) {
                        startActivity(new Intent(MainActivity.this, SettingsActivity.class));
                    }
                })
                .setNegativeButton("تمام", null)
                .show();
    }

    private void askNotifications() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code == REQ_GEO && geoCallback != null) {
            boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
            geoCallback.invoke(geoOrigin, ok, false);
            geoCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    // الأصول بتتقدّم من داخل التطبيق على أصل https وهمي، فالموديولات والتخزين المحلي بيشتغلوا عادي.
    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request == null ? null : request.getUrl();
            if (u == null || !HOST.equals(u.getHost())) return null;
            String path = u.getPath();
            if (path == null || path.length() == 0 || "/".equals(path)) path = "/index.html";
            try {
                InputStream in = getAssets().open("www" + path);
                Map<String, String> headers = new HashMap<String, String>();
                headers.put("Access-Control-Allow-Origin", "*");
                headers.put("Cache-Control", "no-cache");
                return new WebResourceResponse(mime(path), "utf-8", 200, "OK", headers, in);
            } catch (IOException e) {
                Map<String, String> headers = new HashMap<String, String>();
                headers.put("Access-Control-Allow-Origin", "*");
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                        headers, new ByteArrayInputStream("not found".getBytes()));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri u = request == null ? null : request.getUrl();
            if (u == null) return false;
            if (HOST.equals(u.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, u));
            } catch (Exception ignored) { }
            return true;
        }
    }

    private static String mime(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".woff")) return "font/woff";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".xml")) return "application/xml";
        if (p.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
            boolean granted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            if (granted) {
                callback.invoke(origin, true, false);
                return;
            }
            geoCallback = callback;
            geoOrigin = origin;
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_GEO);
        }

        @Override
        public boolean onConsoleMessage(ConsoleMessage m) {
            Log.d("Athar", m.message() + " @" + m.lineNumber());
            return true;
        }
    }

    // الجسر اللي الموقع بينده عليه
    private class Bridge {
        @JavascriptInterface
        public void setConfig(String json) {
            AdhanScheduler.syncFromWeb(MainActivity.this, json);
        }

        @JavascriptInterface
        public String getConfig() {
            return AdhanScheduler.configJson(MainActivity.this);
        }

        @JavascriptInterface
        public boolean canExact() {
            return AdhanScheduler.canExact(MainActivity.this);
        }

        @JavascriptInterface
        public void openExactSettings() {
            AdhanScheduler.openExactSettings(MainActivity.this);
        }

        @JavascriptInterface
        public boolean notificationsAllowed() {
            if (Build.VERSION.SDK_INT >= 33) {
                return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            }
            NotificationManager m = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            return m != null && m.areNotificationsEnabled();
        }

        @JavascriptInterface
        public void openNotificationSettings() {
            try {
                Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(new Runnable() {
                @Override public void run() { askNotifications(); }
            });
        }

        @JavascriptInterface
        public void playAdhan(String id) {
            Intent svc = new Intent(MainActivity.this, AdhanService.class);
            svc.setAction(AdhanService.ACTION_PLAY);
            svc.putExtra("slot", 0);
            svc.putExtra("adhan", id);
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc);
            else startService(svc);
        }

        @JavascriptInterface
        public void testAdhan(int seconds) {
            AdhanScheduler.testIn(MainActivity.this, seconds);
        }

        @JavascriptInterface
        public void stopAdhan() {
            Intent svc = new Intent(MainActivity.this, AdhanService.class);
            svc.setAction(AdhanService.ACTION_STOP);
            startService(svc);
        }
    }
}
