package com.getyawmi.athar;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

// التنبيهات الهادية: ذكر كل نص ساعة، وآية اليوم، وحديث اليوم.
// بتتجدول على الجهاز نفسه بمنبهات دقيقة، فبتظهر والتطبيق مقفول ومن غير إنترنت
// ومن غير أي سيرفر. مفيش صوت ولا اهتزاز، والدوس على الإشعار بيقفله ومش بيفتح حاجة.
public final class QuietScheduler {

    static final int REQ = 600;          // رقم ثابت لمنبه التنبيه الهادي
    static final int AYAH_HOUR = 9;      // آية اليوم ٩ الصبح
    static final int HADITH_HOUR = 20;   // حديث اليوم ٨ بالليل
    static final int FIRST_HOUR = 6;     // بداية ساعات الصحيان
    static final int LAST_HOUR = 22;     // آخر ساعة

    private QuietScheduler() { }

    static SharedPreferences prefs(Context c) {
        return AdhanScheduler.prefs(c);
    }

    // الإعدادات بتيجي من صفحة التنبيهات في الموقع
    static JSONObject settings(Context c) {
        JSONObject d = new JSONObject();
        try {
            d.put("on", true);
            d.put("every", 30);
            d.put("from", 23);
            d.put("to", 6);
            String raw = prefs(c).getString("quiet", "");
            if (raw != null && raw.length() > 2) {
                JSONObject o = new JSONObject(raw);
                if (o.has("on")) d.put("on", o.optBoolean("on", true));
                int every = o.optInt("every", 30);
                d.put("every", every == 15 || every == 30 || every == 60 || every == 120 ? every : 30);
                d.put("from", Math.max(0, Math.min(23, o.optInt("from", 23))));
                d.put("to", Math.max(0, Math.min(23, o.optInt("to", 6))));
            }
        } catch (Exception ignored) { }
        return d;
    }

    // ساعات الهدوء بتعدّي نص الليل
    static boolean inQuietHours(JSONObject s, int hour) {
        int from = s.optInt("from", 23), to = s.optInt("to", 6);
        if (from == to) return false;
        if (from < to) return hour >= from && hour < to;
        return hour >= from || hour < to;
    }

    // أول موعد يومي ثابت (آية أو حديث) بعد دلوقتي، أو بكرة لو فات
    private static long nextDaily(Calendar now, int hour) {
        Calendar t = (Calendar) now.clone();
        t.set(Calendar.HOUR_OF_DAY, hour);
        t.set(Calendar.MINUTE, 0);
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        if (!t.after(now)) t.add(Calendar.DAY_OF_YEAR, 1);
        return t.getTimeInMillis();
    }

    // أقرب موعد ذكر: كل «every» دقيقة من ٦ الصبح لـ١٠ بالليل، ومفيش حاجة في ساعات الهدوء
    private static long nextDhikr(Calendar now, JSONObject s) {
        int every = s.optInt("every", 30);
        Calendar t = (Calendar) now.clone();
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        t.add(Calendar.MINUTE, 1);
        for (int i = 0; i < 60 * 48; i++) {
            int h = t.get(Calendar.HOUR_OF_DAY);
            int m = t.get(Calendar.MINUTE);
            boolean awake = h >= FIRST_HOUR && h < LAST_HOUR;
            if (awake && m % every == 0 && !inQuietHours(s, h)) return t.getTimeInMillis();
            t.add(Calendar.MINUTE, 1);
        }
        return 0;
    }

    // بيحسب الموعد الجاي ويجدوله. بيتنادى من الموقع، ومن بعد كل تنبيه، ومن بعد إعادة التشغيل.
    public static void apply(Context c) {
        try {
            JSONObject s = settings(c);
            cancel(c);
            if (!s.optBoolean("on", true)) return;
            Calendar now = Calendar.getInstance();
            long dhikr = nextDhikr(now, s);
            long ayah = nextDaily(now, AYAH_HOUR);
            long hadith = nextDaily(now, HADITH_HOUR);
            long at = 0;
            String what = "";
            if (dhikr > 0) { at = dhikr; what = "dhikr"; }
            if (ayah > 0 && (at == 0 || ayah < at)) { at = ayah; what = "ayah"; }
            if (hadith > 0 && (at == 0 || hadith < at)) { at = hadith; what = "hadith"; }
            if (at == 0) return;
            set(c, at, what);
        } catch (Exception ignored) { }
    }

    private static void set(Context c, long at, String what) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = pending(c, what, at);
        try {
            if (AdhanScheduler.canExact(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    private static PendingIntent pending(Context c, String what, long at) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("com.getyawmi.athar.QUIET");
        i.putExtra("kind", AlarmReceiver.KIND_QUIET);
        i.putExtra("what", what);
        i.putExtra("at", at);
        return PendingIntent.getBroadcast(c, REQ, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void cancel(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = pending(c, "", 0);
        pi.cancel();
        am.cancel(pi);
    }


    // آية اليوم زي ما هي على الصفحة الرئيسية بالظبط: بنجيب نفس الملفات من الموقع
    // ونحسب نفس رقم اليوم. لو مفيش نت أو حصل أي خطأ، بنرجع لقائمة التطبيق.
    static final String SITE = "https://getyawmi.github.io/athar/assets/quran/";

    static String[] ayahToday(Context c) {
        SharedPreferences p = prefs(c);
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        String cached = p.getString("ayah_today", "");
        if (cached != null && cached.startsWith(today + "|")) {
            String[] parts = cached.split("\\|", 4);
            if (parts.length == 4) return new String[]{parts[1], parts[2], parts[3]};
        }
        try {
            JSONObject idx = new JSONObject(get(SITE + "index.json"));
            JSONArray suras = idx.optJSONArray("suras");
            if (suras == null || suras.length() == 0) return null;
            int total = 0;
            for (int i = 0; i < suras.length(); i++) total += suras.getJSONObject(i).optInt("length", 0);
            if (total <= 0) return null;
            int k = Math.abs(dayNumber()) % total;
            int suraNo = 1;
            String suraName = "";
            for (int i = 0; i < suras.length(); i++) {
                JSONObject su = suras.getJSONObject(i);
                int len = su.optInt("length", 0);
                if (k < len) { suraNo = su.optInt("n", i + 1); suraName = su.optString("name", ""); break; }
                k -= len;
            }
            int ayah = k + 1;
            String file = String.format(Locale.US, "%03d.json", suraNo);
            JSONObject sura = new JSONObject(get(SITE + "s/" + file));
            JSONArray v = sura.optJSONArray("v");
            if (v == null || ayah < 1 || ayah > v.length()) return null;
            String text = v.optString(ayah - 1, "");
            if (text.isEmpty()) return null;
            String note = "سورة " + suraName + " · الآية " + ayah;
            p.edit().putString("ayah_today", today + "|" + "آية اليوم" + "|" + text + "|" + note).apply();
            return new String[]{"آية اليوم", text, note};
        } catch (Exception e) {
            return null;
        }
    }

    private static String get(String url) throws Exception {
        HttpURLConnection u = (HttpURLConnection) new URL(url).openConnection();
        u.setConnectTimeout(4000);
        u.setReadTimeout(5000);
        u.setRequestProperty("User-Agent", "Athar");
        try {
            InputStream in = u.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        } finally {
            u.disconnect();
        }
    }

    // نص الكارت: من قائمة صغيرة جوه التطبيق، والآية والحديث بيتغيّروا بالتاريخ
    static String[] content(Context c, String what) {
        try {
            JSONObject pool = pool(c);
            int day = dayNumber();
            if ("ayah".equals(what)) {
                JSONArray a = pool.optJSONArray("ayat");
                if (a != null && a.length() > 0) {
                    JSONObject v = a.getJSONObject(Math.abs(day) % a.length());
                    String note = "سورة " + v.optString("n", "") + " · الآية " + v.optInt("a", 0);
                    return new String[]{"آية اليوم", v.optString("t", ""), note};
                }
            }
            if ("hadith".equals(what)) {
                JSONArray h = pool.optJSONArray("hadith");
                if (h != null && h.length() > 0) {
                    JSONObject x = h.getJSONObject(Math.abs(day) % h.length());
                    return new String[]{"حديث اليوم", x.optString("t", ""), x.optString("ti", "")};
                }
            }
            JSONArray d = pool.optJSONArray("dhikr");
            if (d != null && d.length() > 0) {
                return new String[]{"ذكر", d.optString(Math.abs(day * 2) % d.length(), ""), ""};
            }
        } catch (Exception ignored) { }
        return new String[]{"ذكر", "سبحان الله وبحمده، سبحان الله العظيم", ""};
    }

    private static JSONObject pool(Context c) throws Exception {
        InputStream in = c.getAssets().open("quiet-pool.json");
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return new JSONObject(new String(out.toByteArray(), StandardCharsets.UTF_8));
    }

    // نفس طريقة الموقع بالظبط: رقم اليوم من ١ يناير ٢٠٢٤ بتوقيت UTC،
    // والتاريخ هو تاريخ اليوم عند المستخدم، عشان الآية تطلع زي اللي في الصفحة الرئيسية.
    private static int dayNumber() {
        Calendar local = Calendar.getInstance();
        Calendar utc = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utc.clear();
        utc.set(local.get(Calendar.YEAR), local.get(Calendar.MONTH), local.get(Calendar.DAY_OF_MONTH));
        Calendar start = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        start.clear();
        start.set(2024, Calendar.JANUARY, 1);
        long diff = utc.getTimeInMillis() - start.getTimeInMillis();
        return (int) Math.max(0, diff / 86400000L);
    }
}
