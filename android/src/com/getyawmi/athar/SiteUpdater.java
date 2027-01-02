package com.getyawmi.athar;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// تحديث الموقع في الخلفية: بنقرا sw.js (فيه رقم نسخة الكاش وقايمة الملفات)،
// ولو النسخة اتغيّرت بننزّل الملفات النصية الجديدة في كاش التطبيق.
// الفتح نفسه مش بيستنى الشبكة خالص — بياخد من الكاش/الأصول فورًا.
public final class SiteUpdater {

    static final String SITE = "https://getyawmi.github.io/athar";
    static final int CONNECT_MS = 2500;
    static final int READ_MS = 5000;
    static final long BUDGET_MS = 180000L;
    static final String PREF = "site_version";

    private static volatile boolean running = false;

    private SiteUpdater() { }

    // بيتنادى من الخيط الرئيسي وبيرجع فورًا
    public static void refresh(final Context ctx) {
        if (running) return;
        running = true;
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                try {
                    doRefresh(ctx);
                } catch (Exception e) {
                    Log.d("Athar", "site update: " + e);
                } finally {
                    running = false;
                }
            }
        });
        t.setPriority(Thread.MIN_PRIORITY);
        t.setDaemon(true);
        t.start();
    }

    private static void doRefresh(Context ctx) {
        String sw = fetchText(SITE + "/sw.js");
        if (sw == null) return;
        String version = match(sw, "CACHE\\s*=\\s*'([^']+)'");
        if (version == null || version.length() == 0) return;
        SharedPreferences p = AdhanScheduler.prefs(ctx);
        if (version.equals(p.getString(PREF, ""))) return;

        List<String> files = list(sw);
        if (files.isEmpty()) return;

        File dir = dir(ctx);
        if (!dir.exists() && !dir.mkdirs()) return;
        clearOld(ctx, dir);
        long start = System.currentTimeMillis();
        int ok = 0, total = 0;
        for (int i = 0; i < files.size(); i++) {
            String path = normalize(files.get(i));
            if (path == null) continue;
            if (isMedia(path)) continue;   // الصور والخطوط بتتخدم من جوه التطبيق، مش محتاجة تنزيل
            total++;
            if (System.currentTimeMillis() - start > BUDGET_MS) break;
            if (fetchTo(SITE + path, new File(dir, path.substring(1).replace('/', '_')))) ok++;
        }
        // بنسجّل النسخة بس لو نزّلنا كل حاجة (أو مفيش حاجة تتنزّل)
        if (total == 0 || ok >= total) p.edit().putString(PREF, version).apply();
    }

    // مجلد الكاش مربوط بنسخة التطبيق: بعد تثبيت نسخة جديدة الملفات المدمجة هي
    // اللي تتخدم، والكاش القديم ما يفضلش يغطّي عليها.
    static File dir(Context ctx) {
        int vc = 0;
        try {
            vc = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0).versionCode;
        } catch (Exception ignored) { }
        File d = new File(ctx.getCacheDir(), "site-v" + vc);
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private static void clearOld(Context ctx, File keep) {
        try {
            File[] all = ctx.getCacheDir().listFiles();
            if (all == null) return;
            for (File f : all) {
                if (f.isDirectory() && f.getName().startsWith("site") && !f.equals(keep)) deleteTree(f);
            }
        } catch (Exception ignored) { }
    }

    private static void deleteTree(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        f.delete();
    }

    private static String match(String s, String regex) {
        Matcher m = Pattern.compile(regex).matcher(s);
        return m.find() ? m.group(1) : null;
    }

    // بيطلّع قايمة الملفات من "const files=[...];"
    private static List<String> list(String js) {
        List<String> out = new ArrayList<String>();
        Matcher m = Pattern.compile("files\\s*=\\s*\\[([^\\]]*)\\]").matcher(js);
        if (!m.find()) return out;
        String body = m.group(1);
        Matcher q = Pattern.compile("'([^']+)'").matcher(body);
        while (q.find()) out.add(q.group(1));
        return out;
    }

    // "./app.js" -> "/app.js"، والمجلدات بتتخطى
    private static String normalize(String raw) {
        if (raw == null) return null;
        String p = raw.trim();
        if (p.startsWith("./")) p = p.substring(1);
        if (p.length() == 0 || "/".equals(p)) return "/index.html";
        if (p.endsWith("/")) p = p + "index.html";
        if (!p.startsWith("/")) p = "/" + p;
        if (p.indexOf("..") >= 0) return null;
        return p;
    }

    private static boolean isMedia(String path) {
        String p = path.toLowerCase();
        return p.endsWith(".mp3") || p.endsWith(".jpg") || p.endsWith(".jpeg") || p.endsWith(".png")
                || p.endsWith(".webp") || p.endsWith(".gif") || p.endsWith(".ico")
                || p.endsWith(".woff2") || p.endsWith(".woff");
    }

    private static String fetchText(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(CONNECT_MS);
            c.setReadTimeout(READ_MS);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (c.getResponseCode() != 200) return null;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            return out.toString("UTF-8");
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static boolean fetchTo(String url, File target) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(CONNECT_MS);
            c.setReadTimeout(READ_MS);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (target.exists()) c.setIfModifiedSince(target.lastModified());
            int code = c.getResponseCode();
            if (code == 404) return true;          // الملف مش موجود أصلاً، مش فشل
            if (code == 304 && target.exists()) {  // نفسه اللي عندنا، محتاجش تنزيل
                target.setLastModified(System.currentTimeMillis());
                return true;
            }
            if (code != 200) return false;
            File tmp = new File(target.getPath() + ".part");
            InputStream in = c.getInputStream();
            OutputStream out = new FileOutputStream(tmp);
            try {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            } finally {
                out.close();
                in.close();
            }
            if (tmp.length() <= 0) { tmp.delete(); return false; }
            if (target.exists() && !target.delete()) { tmp.delete(); return false; }
            if (!tmp.renameTo(target)) { tmp.delete(); return false; }
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }
}
