package com.getyawmi.athar;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.Calendar;
import java.util.TimeZone;

// الصلاة الجاية: بنحسب مواعيد النهاردة، ولو عدّت كلها بنروح لتاني يوم.
// بيستخدمها الودجت عشان يعرف يعرض إيه.
public final class NextPrayer {

    public static final class Item {
        public final int slot;
        public final String name;
        public final long at;

        Item(int slot, String name, long at) {
            this.slot = slot;
            this.name = name;
            this.at = at;
        }
    }

    private NextPrayer() { }

    public static Item next(Context c) {
        return next(c, System.currentTimeMillis());
    }

    // نفس الحساب بس بوقت محدد (عشان الاختبار)
    static Item next(Context c, long now) {
        SharedPreferences p = AdhanScheduler.prefs(c);
        double lat = p.getFloat("lat", 30.0444f);
        double lng = p.getFloat("lng", 31.2357f);
        String method = p.getString("method", "egypt");
        String tzName = p.getString("tz", "");
        TimeZone zone = (tzName == null || tzName.length() == 0) ? TimeZone.getDefault() : TimeZone.getTimeZone(tzName);
        int[] offMin = offsets(p);

        for (int d = 0; d < 2; d++) {
            Calendar day = Calendar.getInstance(zone);
            day.set(Calendar.HOUR_OF_DAY, 0);
            day.set(Calendar.MINUTE, 0);
            day.set(Calendar.SECOND, 0);
            day.set(Calendar.MILLISECOND, 0);
            day.add(Calendar.DAY_OF_YEAR, d);
            long midnight = day.getTimeInMillis();
            double tz = zone.getOffset(midnight + 12L * 3600L * 1000L) / 3600000.0;
            double[] h = PrayerTimes.hours(day.get(Calendar.YEAR), day.get(Calendar.MONTH) + 1,
                    day.get(Calendar.DAY_OF_MONTH), lat, lng, tz, method);
            for (int i = 0; i < h.length; i++) {
                if (Double.isNaN(h[i])) continue;
                long at = midnight + Math.round(h[i] * 3600000.0) + offMin[i] * 60000L;
                if (at > now) return new Item(i, PrayerTimes.NAMES[i], at);
            }
        }
        return null;
    }

    static int[] offsets(SharedPreferences p) {
        int[] offMin = new int[5];
        try {
            String raw = p.getString("offsets", "");
            if (raw != null && raw.length() > 0) {
                org.json.JSONObject jo = new org.json.JSONObject(raw);
                for (int i = 0; i < 5; i++) {
                    offMin[i] = Math.max(-60, Math.min(60, jo.optInt(PrayerTimes.KEYS[i], 0)));
                }
            }
        } catch (Exception ignored) { }
        return offMin;
    }
}
