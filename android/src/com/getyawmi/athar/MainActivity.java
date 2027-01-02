package com.getyawmi.athar;

import android.Manifest;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.GeolocationPermissions;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

// الغلاف: الموقع بيتقرأ من النت (getyawmi.github.io/athar) وهو متصل،
// ولو مفيش نت بيرجع لنسخة محفوظة جوه التطبيق، فالصفحة عمرها ما تطلع فاضية.
// الأصول بتتقدّم من أصل https وهمي (appassets.androidplatform.net) عشان الموديولات
// والتخزين المحلي يشتغلوا عادي، وكل طلب بيتحوّل للنت أو للملفات اللي جوه الـAPK.
// وفيه جسر صغير بيبعت إعدادات المواقيت للتطبيق عشان يجدول الأذان.
public class MainActivity extends Activity {

    static final String HOST = "appassets.androidplatform.net";
    static final String ORIGIN = "https://" + HOST;
    static final String SITE = "https://getyawmi.github.io/athar";
    static final long FRESH_MS = 10 * 60 * 1000L;
    static final int REQ_NOTIF = 1;
    static final int REQ_GEO = 2;

    private WebView web;
    private View splash;
    private long splashAt;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;
    private volatile boolean offlineServed = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Notify.ensureChannels(this);
        // أزرار الصوت في الموبايل تتحكم في صوت الأذان والتنبيهات (ستريم الميديا) والتطبيق مفتوح
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        QuietScheduler.apply(this);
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
        web.setDownloadListener(new DownloadListener() {
            @Override public void onDownloadStart(String url, String userAgent, String disposition, String mime, long size) {
                saveImage(url);
            }
        });
        try {
            IntentFilter f = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(savedReceiver, f, Context.RECEIVER_EXPORTED);
            else registerReceiver(savedReceiver, f);
        } catch (Exception e) { Log.d("Athar", "dl receiver: " + e); }
        // شاشة البداية: أيقونة المحراب وتحتها «أثر» بنفس خط ولون الهيدر
        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        splash = buildSplash();
        root.addView(splash, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        splashAt = SystemClock.uptimeMillis();
        setContentView(root);
        splashBars(true);
        web.postDelayed(new Runnable() {
            @Override public void run() { hideSplash(); }
        }, 4000);
        // أحداث مشغّل التلاوة بترجع للصفحة عشان تحدّث حالتها
        QuranService.setListener(new QuranService.Listener() {
            @Override public void onQuranEvent(final String kind) {
                runOnUiThread(new Runnable() {
                    @Override public void run() {
                        try {
                            web.evaluateJavascript(
                                    "window.__atharQuranEvent&&window.__atharQuranEvent('" + kind + "')", null);
                        } catch (Exception ignored) { }
                    }
                });
            }
        });
        web.loadUrl(ORIGIN + "/index.html");
        registerBack();
        web.post(new Runnable() {
            @Override public void run() { injectQuranShim(); injectBackShim(); }
        });
        watchNetwork();
        // جدولة المنبهات وتحديث نسخة الموقع في الخلفية: مش على خيط الواجهة
        final Context self = this;
        Thread boot = new Thread(new Runnable() {
            @Override public void run() {
                try { AdhanScheduler.rescheduleIfStale(self); } catch (Exception ignored) { }
            }
        });
        boot.setPriority(Thread.MIN_PRIORITY);
        boot.setDaemon(true);
        boot.start();
        SiteUpdater.refresh(this);
        AtharWidget.refresh(this);
        askNotifications();
        handleRoute(getIntent());
        if (isSettingsShortcut(getIntent())) startActivity(new Intent(this, SettingsActivity.class));
        voiceHintOnce();
        // فحص خفيف في الخلفية: لو فيه نسخة أحدث بيعرض تنبيه، ولو مفيش نت بيسكت
        UpdateCheck.check(this);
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

    // شيم صغير: بيحوّل تشغيل التلاوة في الصفحة لمشغّل أندرويد، فالصوت بيفضل شغال
    // والشاشة مقفولة، وأزرار السماعة والإشعار بيتحكموا فيه.
    static final String QURAN_SHIM =
            "(function(){\n if(!window.AtharNative||window.__atharQuran)return;\n window.__atharQuran=1;\n var Real=window.Audio, L={}, cur=null, real=null;\n function fire(t){var a=L[t]||[];for(var i=0;i<a.length;i++){try{a[i]({type:t})}catch(e){}}}\n function isQuran(u){return /^https?:\\/\\/everyayah\\.com\\/data\\//.test(u||'')}\n function A(){\n  var s=this;\n  s.preload='none'; s._paused=true; s._src=''; s._q=false; cur=s;\n  s.addEventListener=function(t,f){(L[t]=L[t]||[]).push(f)};\n  s.removeEventListener=function(t,f){var a=L[t]||[];var i=a.indexOf(f);if(i>=0)a.splice(i,1)};\n  s.removeAttribute=function(n){\n   if(n!=='src')return;\n   if(s._q){s._src='';try{AtharNative.quranStop()}catch(e){}}\n   else if(real){try{real.pause();real.removeAttribute('src')}catch(e){}}\n  };\n  s.play=function(){\n   if(!isQuran(s._src)){\n    s._q=false;\n    try{\n     if(!real)real=new Real();\n     real.src=s._src;\n     real.onended=function(){if(typeof s.onended==='function'){try{s.onended()}catch(e){}}fire('ended')};\n     real.onerror=function(){if(typeof s.onerror==='function'){try{s.onerror()}catch(e){}}fire('error')};\n     return real.play();\n    }catch(e){return Promise.resolve()}\n   }\n   s._q=true; s._paused=false;\n   try{AtharNative.quranPlay(s._src||'')}catch(e){}\n   fire('play');\n   try{return Promise.resolve()}catch(e){return null}\n  };\n  s.pause=function(){\n   if(s._q){\n    if(document.hidden)return;                 // الشاشة قفلت؟ سيبها شغالة\n    s._paused=true;\n    try{AtharNative.quranPause()}catch(e){}\n    fire('pause');\n    return;\n   }\n   if(real){try{real.pause()}catch(e){}}\n   s._paused=true;\n   fire('pause');\n  };\n }\n try{\n  Object.defineProperty(A.prototype,'src',{get:function(){return this._src},set:function(v){this._src=v}});\n  Object.defineProperty(A.prototype,'paused',{get:function(){return this._q?this._paused:(real?real.paused:this._paused)}});\n }catch(e){}\n window.Audio=A;\n window.__atharQuranEvent=function(k){\n  if(cur){\n   if(k==='play')cur._paused=false;\n   if(k==='pause'||k==='error')cur._paused=true;\n  }\n  fire(k);\n };\n})();\n";

    // زرار الرجوع: الموقع كله مسارات #، والويب فيو مش دايمًا بيحفظها،
    // فبنسجّل هنا تاريخ التنقّل جوه الصفحة نفسها.
    static final String BACK_SHIM =
            "(function(){\n if(window.__atharBack)return;\n var stack=[],last=(location.hash||'#home'),sup=false;\n function cur(){return location.hash||'#home'}\n function overlayOpen(){\n  try{\n   var l=document.getElementById('reminder-layer');\n   if(l&&!l.hidden&&l.innerHTML)return true;\n  }catch(e){}\n  return false;\n }\n function closeOverlay(){\n  try{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}catch(e){}\n }\n window.addEventListener('hashchange',function(){\n  var h=cur();\n  if(sup){sup=false;last=h;return}\n  if(h!==last){stack.push(last);if(stack.length>80)stack.shift()}\n  last=h;\n });\n window.__atharBack=function(){\n  if(overlayOpen()){closeOverlay();return true}\n  while(stack.length){\n   var h=stack.pop();\n   if(h===cur())continue;\n   sup=true;\n   try{location.hash=h;return true}catch(e){sup=false}\n  }\n  return false;\n };\n})();\n";

    private void injectBackShim() {
        try { web.evaluateJavascript(BACK_SHIM, null); } catch (Exception ignored) { }
    }

    // قافل طبقة فوق الصفحة؟ رجّع لصفحة قبلها؟ مفيش حاجة؟ اقفل التطبيق.
    void handleBack() {
        final WebView w = web;
        if (w == null) { finish(); return; }
        try {
            w.evaluateJavascript(
                    "(function(){try{return window.__atharBack&&window.__atharBack()?'1':'0'}catch(e){return '0'}})()",
                    new ValueCallback<String>() {
                        @Override public void onReceiveValue(String v) {
                            if (v != null && v.indexOf('1') >= 0) return;
                            if (web != null && web.canGoBack()) { web.goBack(); return; }
                            finish();
                        }
                    });
        } catch (Throwable t) {
            if (w.canGoBack()) w.goBack(); else finish();
        }
    }

    // أندرويد ١٣ وأحدث: النظام هو اللي بيستقبل الرجوع، فلازم نسجّل نفسنا.
    private void registerBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        try { BackCompat.register(this); } catch (Throwable ignored) { }
    }

    private static final class BackCompat {
        static void register(final MainActivity a) {
            a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    new OnBackInvokedCallback() {
                        @Override public void onBackInvoked() {
                            a.runOnUiThread(new Runnable() {
                                @Override public void run() { a.handleBack(); }
                            });
                        }
                    });
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    // أيقونة المحراب في نص الشاشة بالظبط (نفس مكان أيقونة سيستم أندرويد ١٢)،
    // وكلمة «أثر» تحتها، فمفيش أي قفزة لما شاشة النظام تختفي.
    private View buildSplash() {
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(0xFF123C31);
        ImageView icon = new ImageView(this);
        icon.setImageResource(R.mipmap.ic_launcher);
        int ip = dp(140);
        FrameLayout.LayoutParams ilp = new FrameLayout.LayoutParams(ip, ip);
        ilp.gravity = Gravity.CENTER;
        box.addView(icon, ilp);
        ImageView word = new ImageView(this);
        word.setImageResource(R.drawable.splash_wordmark);
        int ww = dp(54);
        FrameLayout.LayoutParams wlp = new FrameLayout.LayoutParams(ww, FrameLayout.LayoutParams.WRAP_CONTENT);
        wlp.gravity = Gravity.CENTER;
        box.addView(word, wlp);
        word.post(new Runnable() {
            @Override public void run() {
                word.setTranslationY(ip / 2f + dp(10) + word.getHeight() / 2f);
            }
        });
        // أي لمسة تخلي الشاشة تمشي على طول
        box.setOnTouchListener(new View.OnTouchListener() {
            @Override public boolean onTouch(View v, android.view.MotionEvent e) {
                hideSplash();
                return false;
            }
        });
        return box;
    }

    // شريط الحالة بيبقى بنفس خضرة الشاشة وقت الترحيب، وبعدها يرجعلنا كريمي
    private void splashBars(boolean on) {
        try {
            android.view.Window w = getWindow();
            int green = 0xFF123C31, cream = 0xFFF8F3E8;
            w.setStatusBarColor(on ? green : cream);
            w.setNavigationBarColor(on ? green : cream);
            if (Build.VERSION.SDK_INT >= 30) {
                android.view.WindowInsetsController c = w.getInsetsController();
                if (c != null) {
                    int mask = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
                    c.setSystemBarsAppearance(on ? 0 : mask, mask);
                }
            } else {
                w.getDecorView().setSystemUiVisibility(on ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            }
        } catch (Throwable ignored) { }
    }

    private void hideSplash() {
        final View s = splash;
        if (s == null) return;
        splash = null;
        s.animate().alpha(0f).setDuration(260).withEndAction(new Runnable() {
            @Override public void run() {
                ViewGroup p = (ViewGroup) s.getParent();
                if (p != null) p.removeView(s);
                splashBars(false);
            }
        }).start();
    }

    private void injectQuranShim() {
        try { web.evaluateJavascript(QURAN_SHIM, null); } catch (Exception ignored) { }
    }

    private void startServicePlain(Intent i) {
        try { startService(i); } catch (Exception e) { Log.d("Athar", "quran service: " + e); }
    }

    private void startServiceSafe(Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i);
            else startService(i);
        } catch (Exception e) {
            Log.d("Athar", "quran service: " + e);
        }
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
        // أندرويد ١٢ وأقدم
        handleBack();
    }

    @Override
    protected void onDestroy() {
        try { unregisterReceiver(savedReceiver); } catch (Exception ignored) { }
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    // كل طلب للعنوان الوهمي بيتحوّل هنا: النصوص والكود من النت، والصور والصوت من جوه التطبيق.
    private class AssetClient extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            // لو الصفحة اتبنت قبل الشيم، بنحقنه تاني (الشيم نفسه بيمنع التكرار)
            injectQuranShim();
            injectBackShim();
            // سيب الاسم يبان لحظة، وبعدها امزج الشاشة في الموقع
            long shown = SystemClock.uptimeMillis() - splashAt;
            view.postDelayed(new Runnable() {
                @Override public void run() { hideSplash(); }
            }, Math.max(0, 1100 - shown));
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request == null ? null : request.getUrl();
            if (u == null || !HOST.equals(u.getHost())) return null;
            return serve(u.getPath());
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request == null || !request.isForMainFrame()) return;
            // المفروض ما نوصلش هنا، لكن لو حصل نعرض نسخة التطبيق بدل شاشة خطأ إنجليزي.
            offlineServed = true;
            view.loadUrl(ORIGIN + "/index.html");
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

    private WebResourceResponse serve(String rawPath) {
        String path = rawPath;
        if (path == null || path.length() == 0 || "/".equals(path)) path = "/index.html";
        if (path.indexOf("..") >= 0) path = "/index.html";
        File cached = cacheFile(path);

        // الصور والصوت من جوه التطبيق: أسرع وبيشتغل أوفلاين
        if (isMedia(path)) {
            WebResourceResponse apk = asset(path);
            if (apk != null) return apk;
            if (cached.exists()) {
                WebResourceResponse r = fromFile(cached, path);
                if (r != null) return r;
            }
            return missing();
        }

        // الملفات النصية: الكاش (نسخة آخر تحديث نزّلتها الخلفية) ثم الأصول المدمجة.
        // مفيش أي انتظار للشبكة في مسار الفتح — التحديث بيحصل في الخلفية لوحده.
        if (cached.exists()) {
            WebResourceResponse r = fromFile(cached, path);
            if (r != null) return r;
        }
        WebResourceResponse apk = asset(path);
        if (apk != null) return apk;

        // ملف جديد مش موجود لا في الكاش ولا جوه التطبيق (زي ملف تفسير لسورة لسه ما نزلتش)
        WebResourceResponse net = fromNet(path, cached);
        if (net != null) return net;
        return missing();
    }

    private WebResourceResponse fromNet(String path, File cached) {
        if (!online()) return null;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(SITE + path).openConnection();
            c.setConnectTimeout(4000);
            c.setReadTimeout(7000);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (cached.exists()) c.setIfModifiedSince(cached.lastModified());
            int code = c.getResponseCode();
            if (code == 304 && cached.exists()) {
                cached.setLastModified(System.currentTimeMillis());
                return fromFile(cached, path);
            }
            if (code != 200) return null;
            File tmp = new File(cached.getPath() + ".part");
            InputStream in = c.getInputStream();
            OutputStream out = new FileOutputStream(tmp);
            try {
                copy(in, out);
            } finally {
                out.close();
                in.close();
            }
            if (tmp.length() <= 0) {
                tmp.delete();
                return null;
            }
            if (cached.exists() && !cached.delete()) {
                tmp.delete();
                return null;
            }
            if (!tmp.renameTo(cached)) {
                tmp.delete();
                return null;
            }
            return fromFile(cached, path);
        } catch (Exception e) {
            Log.d("Athar", "net " + path + ": " + e);
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
    }

    private WebResourceResponse fromFile(File f, String path) {
        try {
            return response(new FileInputStream(f), path);
        } catch (IOException e) {
            return null;
        }
    }

    private WebResourceResponse asset(String path) {
        try {
            return response(getAssets().open("www" + path), path);
        } catch (IOException e) {
            return null;
        }
    }

    private WebResourceResponse response(InputStream in, String path) {
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Cache-Control", "no-cache");
        return new WebResourceResponse(mime(path), encoding(path), 200, "OK", headers, in);
    }

    private static String encoding(String path) {
        String m = mime(path);
        if (m.startsWith("text/") || m.contains("json") || m.contains("javascript")
                || m.contains("xml") || m.contains("svg")) return "utf-8";
        return null;
    }

    private WebResourceResponse missing() {
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Access-Control-Allow-Origin", "*");
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                headers, new ByteArrayInputStream("not found".getBytes()));
    }

    private static boolean isMedia(String path) {
        String p = path.toLowerCase();
        return p.endsWith(".mp3") || p.endsWith(".jpg") || p.endsWith(".jpeg") || p.endsWith(".png")
                || p.endsWith(".webp") || p.endsWith(".gif") || p.endsWith(".ico")
                || p.endsWith(".woff2") || p.endsWith(".woff");
    }

    private static boolean fresh(File f) {
        return System.currentTimeMillis() - f.lastModified() < FRESH_MS;
    }

    private File cacheFile(String path) {
        String name = path.substring(1).replace('/', '_');
        File dir = new File(getCacheDir(), "site");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, name);
    }

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            Network n = cm.getActiveNetwork();
            if (n == null) return false;
            NetworkCapabilities c = cm.getNetworkCapabilities(n);
            return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Exception e) {
            return true;
        }
    }

    // لما النت يرجع، بنحدّث نسخة الموقع في الخلفية (مش بنعيد تحميل الصفحة قدامها)
    private void watchNetwork() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            if (cm == null) return;
            cm.registerDefaultNetworkCallback(new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(Network network) {
                    SiteUpdater.refresh(MainActivity.this);
                }
            });
        } catch (Exception e) {
            Log.d("Athar", "watchNetwork: " + e);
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

    // لما الصورة تخلص تحميل، نقولها اتحفظت فين
    private final BroadcastReceiver savedReceiver = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (i != null && DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(i.getAction())) {
                Toast.makeText(MainActivity.this, "اتحفظت الصورة في مجلد التنزيلات", Toast.LENGTH_LONG).show();
            }
        }
    };

    // حفظ صورة من مكتبة الصور في التنزيلات مباشرة
    private void saveImage(String url) {
        if (url == null || url.length() == 0) return;
        try {
            String name = url.substring(url.lastIndexOf('/') + 1);
            int q = name.indexOf('?');
            if (q > 0) name = name.substring(0, q);
            if (name.length() == 0) name = "athar.jpg";
            if (!name.contains(".")) name = name + ".jpg";
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            r.setTitle("أثر — " + name);
            r.setDescription("صورة من أثر");
            r.setMimeType("image/jpeg");
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "Athar/" + name);
            DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (dm == null) throw new IllegalStateException("no dm");
            dm.enqueue(r);
            Toast.makeText(this, "بيتم حفظ الصورة…", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Log.d("Athar", "save: " + e);
            Toast.makeText(this, "مش قدرنا نحفظ الصورة، جرّب من المتصفح.", Toast.LENGTH_LONG).show();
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
        public void quranPlay(String url) {
            Intent i = new Intent(MainActivity.this, QuranService.class);
            i.setAction(QuranService.ACTION_PLAY);
            i.putExtra(QuranService.EXTRA_URL, url == null ? "" : url);
            startServiceSafe(i);
        }

        @JavascriptInterface
        public void quranPause() {
            Intent i = new Intent(MainActivity.this, QuranService.class);
            i.setAction(QuranService.ACTION_PAUSE);
            startServicePlain(i);
        }

        @JavascriptInterface
        public void quranStop() {
            Intent i = new Intent(MainActivity.this, QuranService.class);
            i.setAction(QuranService.ACTION_STOP);
            startServicePlain(i);
        }

        @JavascriptInterface
        public String quranState() {
            return QuranService.state(MainActivity.this);
        }

        @JavascriptInterface
        public void saveImage(String url) {
            final String u = url;
            runOnUiThread(new Runnable() {
                @Override public void run() { MainActivity.this.saveImage(u); }
            });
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
