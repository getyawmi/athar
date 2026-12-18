package com.getyawmi.athar;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

// فحص خفيف عند فتح التطبيق: هل فيه نسخة أحدث على صفحة الريليز؟
// لو فيه، بيظهر تنبيه بالعربي فيه زرار لصفحة التحميل.
// لو مفيش نت أو أي مشكلة، بيسكت تمامًا من غير رسالة خطأ.
public final class UpdateCheck {

    static final String LATEST_API = "https://api.github.com/repos/getyawmi/athar/releases/latest";
    static final String DOWNLOAD_PAGE = "https://getyawmi.github.io/athar/download/";
    static final int TIMEOUT_MS = 4000;
    static final int MAX_BYTES = 16384;

    private static volatile boolean shown = false;

    private UpdateCheck() { }

    public static void check(final Activity act) {
        if (act == null || shown) return;
        final String local = localVersion(act);
        if (local == null || local.length() == 0) return;
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                String remote = fetchLatestVersion();
                if (remote == null) return;
                if (compare(remote, local) <= 0) return;
                if (shown) return;
                shown = true;
                act.runOnUiThread(new Runnable() {
                    @Override public void run() { show(act, remote); }
                });
            }
        });
        t.setDaemon(true);
        t.start();
    }

    // النسخة المثبتة على الجهاز
    static String localVersion(Activity act) {
        try {
            PackageInfo pi = act.getPackageManager().getPackageInfo(act.getPackageName(), 0);
            return pi.versionName;
        } catch (Exception e) {
            return null;
        }
    }

    // آخر نسخة على الريليز، زي "2.7". بيرجع null لو مفيش نت أو الرد مش مفهوم.
    static String fetchLatestVersion() {
        HttpURLConnection c = null;
        try {
            URL url = new URL(LATEST_API);
            c = (HttpURLConnection) url.openConnection();
            c.setConnectTimeout(TIMEOUT_MS);
            c.setReadTimeout(TIMEOUT_MS);
            c.setRequestProperty("Accept", "application/vnd.github+json");
            c.setRequestProperty("User-Agent", "athar-android");
            if (c.getResponseCode() != 200) return null;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > MAX_BYTES) break;
            }
            in.close();
            JSONObject o = new JSONObject(out.toString("UTF-8"));
            String tag = o.optString("tag_name", "");
            return cleanVersion(tag);
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    // "v2.7" -> "2.7"، وأي حاجة مش أرقام بتترجع null
    static String cleanVersion(String raw) {
        if (raw == null) return null;
        String v = raw.trim();
        if (v.startsWith("v") || v.startsWith("V")) v = v.substring(1);
        if (v.length() == 0) return null;
        for (int i = 0; i < v.length(); i++) {
            char ch = v.charAt(i);
            if (!(ch >= '0' && ch <= '9') && ch != '.') return null;
        }
        if (v.startsWith(".") || v.endsWith(".")) return null;
        return v;
    }

    // مقارنة أرقام النسخ جزء بجزء: 2.10 أحدث من 2.7
    static int compare(String a, String b) {
        String[] x = a.split("\\.");
        String[] y = b.split("\\.");
        int n = Math.max(x.length, y.length);
        for (int i = 0; i < n; i++) {
            int xi = i < x.length ? num(x[i]) : 0;
            int yi = i < y.length ? num(y[i]) : 0;
            if (xi != yi) return xi > yi ? 1 : -1;
        }
        return 0;
    }

    private static int num(String s) {
        try { return Integer.parseInt(s.trim()); } catch (Exception e) { return 0; }
    }

    private static void show(final Activity act, String remote) {
        try {
            if (act.isFinishing()) return;
            if (Build.VERSION.SDK_INT >= 17 && act.isDestroyed()) return;
            new AlertDialog.Builder(act)
                    .setTitle("فيه نسخة جديدة من أثر")
                    .setMessage("النسخة " + remote + " نزلت. تحميلها بياخد لحظة، وكل حاجة محفوظة عندك (المواقيت والإعدادات) بتفضل زي ما هي.")
                    .setPositiveButton("تحميل النسخة الجديدة", new DialogInterface.OnClickListener() {
                        @Override public void onClick(DialogInterface d, int w) {
                            try {
                                act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(DOWNLOAD_PAGE)));
                            } catch (Exception ignored) { }
                        }
                    })
                    .setNegativeButton("بعدين", null)
                    .show();
        } catch (Exception ignored) { }
    }
}
