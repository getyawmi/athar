package com.getyawmi.athar;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.TimeZone;

// جدولة الأذان والتنبيهات على الجهاز نفسه: منبهات دقيقة تستيقظ من النوم ومن بعد إعادة التشغيل.
public final class AdhanScheduler {

    public static final String PREFS = "athar";
    public static final int DAYS = 7;
    public static final int WARN_MINUTES = 5;

    // مواعيد الأذكار الخمسة زي ما هي في الموقع
    static final int[] ADHKAR_HOURS = {5, 13, 14, 16, 17};
    // الصلاة على النبي كل ٣ ساعات في ساعات الصحيان
    static final int[] SALAWAT_HOURS = {6, 9, 12, 15, 18, 21};
    static final String[] ADHKAR_IDS = {"morning", "dhikr", "salawat", "verse", "evening"};

    private AdhanScheduler() { }

    // أي اختيار قديم اتشال من القائمة بيرجع للتسجيل الحر بدل السكوت
    static String normalizeAdhan(String id) {
        if (id == null) return "cc0";
        switch (id) {
            case "cc0": case "aqib": case "commons": case "azan": case "madinah": return id;
            default: return "cc0";
        }
    }

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // الإعدادات بتيجي من صفحة المواقيت في الموقع (المكان، الطريقة، التسجيل، تنبيهات اليوم).
    public static void syncFromWeb(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            SharedPreferences.Editor e = prefs(c).edit();
            if (o.has("lat")) e.putFloat("lat", (float) o.optDouble("lat", 30.0444));
            if (o.has("lng")) e.putFloat("lng", (float) o.optDouble("lng", 31.2357));
            if (o.has("method")) e.putString("method", o.optString("method", "egypt"));
            if (o.has("tz")) e.putString("tz", o.optString("tz", ""));
            if (o.has("adhan")) e.putString("adhan", normalizeAdhan(o.optString("adhan", "cc0")));
            JSONObject rem = o.optJSONObject("reminders");
            if (rem != null) e.putString("reminders", rem.toString());
            JSONObject off = o.optJSONObject("offsets");
            if (off != null) e.putString("offsets", off.toString());
            JSONObject quiet = o.optJSONObject("quiet");
            if (quiet != null) e.putString("quiet", quiet.toString());
            JSONObject iftar = o.optJSONObject("iftar");
            if (iftar != null) e.putString("iftar", iftar.toString());
            e.putLong("synced_at", System.currentTimeMillis());
            e.apply();
            QuietScheduler.apply(c);
        } catch (Exception ignored) { }
        rescheduleAll(c);
    }

    public static String configJson(Context c) {
        SharedPreferences p = prefs(c);
        JSONObject o = new JSONObject();
        try {
            o.put("lat", p.getFloat("lat", 30.0444f));
            o.put("lng", p.getFloat("lng", 31.2357f));
            o.put("method", p.getString("method", "egypt"));
            o.put("adhan", normalizeAdhan(p.getString("adhan", "cc0")));
            o.put("exact", canExact(c));
            o.put("scheduled_at", p.getLong("scheduled_at", 0));
            o.put("voice_dua", p.getBoolean(Speech.KEY_DUA, true));
            o.put("voice_salawat", p.getBoolean(Speech.KEY_SALAWAT, true));
            o.put("voice_warn", p.getBoolean(Speech.KEY_WARN, true));
            o.put("voice_adhkar", p.getBoolean(Speech.KEY_ADHKAR, true));
            o.put("synced_at", p.getLong("synced_at", 0));
        } catch (Exception ignored) { }
        return o.toString();
    }

    public static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    public static void openExactSettings(Context c) {
        if (Build.VERSION.SDK_INT < 31) return;
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            i.setData(Uri.parse("package:" + c.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        } catch (Exception ignored) { }
    }

    // تجربة: أذان بعد عدد ثوانٍ من نفس المسار اللي بيشتغل بيه في الميعاد (منبه ← خدمة ← صوت).
    public static void testIn(Context c, int seconds) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        String adhan = normalizeAdhan(prefs(c).getString("adhan", "cc0"));
        long at = System.currentTimeMillis() + Math.max(5, seconds) * 1000L;
        set(c, am, canExact(c), 900, at, AlarmReceiver.KIND_ADHAN, 0, adhan, "", true);
        prefs(c).edit().putLong("test_at", at).apply();
    }

    public static void rescheduleIfStale(Context c) {
        long at = prefs(c).getLong("scheduled_at", 0);
        if (System.currentTimeMillis() - at > 12L * 3600L * 1000L) rescheduleAll(c);
    }

    // بيمسح المنبهات القديمة كلها ويكتب نافذة سبعة أيام جديدة.
    public static void rescheduleAll(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SharedPreferences p = prefs(c);
        double lat = p.getFloat("lat", 30.0444f);
        double lng = p.getFloat("lng", 31.2357f);
        String method = p.getString("method", "egypt");
        String adhan = normalizeAdhan(p.getString("adhan", "cc0"));
        boolean exact = canExact(c);
        JSONObject rem = null;
        try {
            String raw = p.getString("reminders", "");
            if (raw != null && raw.length() > 0) rem = new JSONObject(raw);
        } catch (Exception ignored) { }

        JSONObject iftar = null;
        try {
            String rawIftar = p.getString("iftar", "");
            if (rawIftar != null && rawIftar.length() > 0) iftar = new JSONObject(rawIftar);
        } catch (Exception ignored) { }

        for (int d = 0; d < DAYS; d++) {
            for (int k = 0; k < 70; k++) cancel(c, d * 100 + k);
        }

        int[] offMin = new int[5];
        try {
            String rawOff = p.getString("offsets", "");
            if (rawOff != null && rawOff.length() > 0) {
                JSONObject jo = new JSONObject(rawOff);
                String[] okeys = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
                for (int i = 0; i < 5; i++) offMin[i] = Math.max(-60, Math.min(60, jo.optInt(okeys[i], 0)));
            }
        } catch (Exception ignored) { }

        boolean cannonOn = p.getBoolean("cannon_on", false);
        boolean iqamaOn = p.getBoolean("iqama_on", true);
        int iqamaMins = Math.max(0, Math.min(60, p.getInt("iqama_mins", 15)));

        long now = System.currentTimeMillis();
        String tzName = p.getString("tz", "");
        TimeZone zone = (tzName == null || tzName.length() == 0) ? TimeZone.getDefault() : TimeZone.getTimeZone(tzName);
        Calendar base = Calendar.getInstance(zone);
        base.set(Calendar.HOUR_OF_DAY, 0);
        base.set(Calendar.MINUTE, 0);
        base.set(Calendar.SECOND, 0);
        base.set(Calendar.MILLISECOND, 0);

        for (int d = 0; d < DAYS; d++) {
            Calendar day = (Calendar) base.clone();
            day.add(Calendar.DAY_OF_YEAR, d);
            long midnight = day.getTimeInMillis();
            double tz = zone.getOffset(midnight + 12L * 3600L * 1000L) / 3600000.0;
            double[] h = PrayerTimes.hours(day.get(Calendar.YEAR), day.get(Calendar.MONTH) + 1,
                    day.get(Calendar.DAY_OF_MONTH), lat, lng, tz, method);
            for (int i = 0; i < h.length; i++) {
                if (Double.isNaN(h[i])) continue;
                long at = midnight + Math.round(h[i] * 3600000.0) + offMin[i] * 60000L;
                if (at > now) set(c, am, exact, d * 100 + i, at, AlarmReceiver.KIND_ADHAN, i, adhan, "");
                long warn = at - WARN_MINUTES * 60L * 1000L;
                if (warn > now) set(c, am, exact, d * 100 + 10 + i, warn, AlarmReceiver.KIND_WARN, i, adhan, "");
                // الإقامة: تنبيه بعد الأذان بعدد دقايق بيختاروها، على نفس منبهات الأذان الدقيقة
                if (iqamaOn && iqamaMins > 0) {
                    long iqAt = at + iqamaMins * 60000L;
                    if (iqAt > now) set(c, am, exact, d * 100 + 50 + i, iqAt, AlarmReceiver.KIND_IQAMA, i, adhan, "");
                }
            }
            if (iftar != null && iftar.optBoolean("on", true) && !Double.isNaN(h[3])) {
                int mins = Math.max(0, Math.min(60, iftar.optInt("mins", 10)));
                long maghribAt = midnight + Math.round(h[3] * 3600000.0) + offMin[3] * 60000L;
                long iftarAt = maghribAt - mins * 60000L;
                if (iftarAt > now) set(c, am, exact, d * 100 + 40, iftarAt, AlarmReceiver.KIND_IFTAR, mins, adhan, "");
            }
            // مدفع رمضان: إمساك قبل الفجر بعشر دقايق، وإفطار عند المغرب — في رمضان بس، وبينضرب قبل الأذان بـ15 ثانية عشان الصوتين ميتلخبطوش
            if (cannonOn && isRamadan(day)) {
                if (!Double.isNaN(h[0])) {
                    long imsakAt = midnight + Math.round(h[0] * 3600000.0) + offMin[0] * 60000L - 10 * 60000L - 15000L;
                    if (imsakAt > now) set(c, am, exact, d * 100 + 60, imsakAt, AlarmReceiver.KIND_CANNON, 0, adhan, "imsak");
                }
                if (!Double.isNaN(h[3])) {
                    long iftarAt = midnight + Math.round(h[3] * 3600000.0) + offMin[3] * 60000L - 15000L;
                    if (iftarAt > now) set(c, am, exact, d * 100 + 61, iftarAt, AlarmReceiver.KIND_CANNON, 3, adhan, "iftar");
                }
            }
            for (int i = 0; i < SALAWAT_HOURS.length; i++) {
                Calendar t = (Calendar) day.clone();
                t.set(Calendar.HOUR_OF_DAY, SALAWAT_HOURS[i]);
                long at = t.getTimeInMillis();
                if (at > now) set(c, am, exact, d * 100 + 30 + i, at, AlarmReceiver.KIND_SALAWAT, i, adhan, "");
            }
            for (int i = 0; i < ADHKAR_HOURS.length; i++) {
                String id = ADHKAR_IDS[i];
                if (rem != null && !rem.optBoolean(id, true)) continue;
                Calendar t = (Calendar) day.clone();
                t.set(Calendar.HOUR_OF_DAY, ADHKAR_HOURS[i]);
                long at = t.getTimeInMillis();
                if (at > now) set(c, am, exact, d * 100 + 20 + i, at, AlarmReceiver.KIND_ADHKAR, i, adhan, id);
            }
        }
        p.edit().putLong("scheduled_at", now).putBoolean("exact_granted", exact).apply();
        AtharWidget.refresh(c);
    }

    // هل اليوم ده في رمضان؟ بنحسبه بالتقويم الهجري على الجهاز
    static boolean isRamadan(Calendar day) {
        try {
            android.icu.util.IslamicCalendar h = new android.icu.util.IslamicCalendar();
            h.setTimeInMillis(day.getTimeInMillis());
            return h.get(android.icu.util.Calendar.MONTH) == 8; // رمضان = الشهر التاسع (٠-١١)
        } catch (Throwable t) {
            return false;
        }
    }

    private static PendingIntent intentFor(Context c, int req, String kind, int slot, String adhan, String reminder, long at) {
        return intentFor(c, req, kind, slot, adhan, reminder, at, false);
    }

    private static PendingIntent intentFor(Context c, int req, String kind, int slot, String adhan, String reminder, long at, boolean test) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("com.getyawmi.athar.ALARM");
        i.putExtra("kind", kind);
        i.putExtra("slot", slot);
        i.putExtra("test", test);
        i.putExtra("adhan", adhan);
        i.putExtra("reminder", reminder);
        i.putExtra("at", at);
        return PendingIntent.getBroadcast(c, req, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void set(Context c, AlarmManager am, boolean exact, int req, long at,
                            String kind, int slot, String adhan, String reminder) {
        set(c, am, exact, req, at, kind, slot, adhan, reminder, false);
    }

    private static void set(Context c, AlarmManager am, boolean exact, int req, long at,
                            String kind, int slot, String adhan, String reminder, boolean test) {
        PendingIntent pi = intentFor(c, req, kind, slot, adhan, reminder, at, test);
        try {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    private static void cancel(Context c, int req) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = intentFor(c, req, AlarmReceiver.KIND_ADHAN, 0, "", "", 0);
        pi.cancel();
        am.cancel(pi);
    }
}
