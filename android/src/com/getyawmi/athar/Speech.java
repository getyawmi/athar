package com.getyawmi.athar;

import android.content.Context;
import android.content.Intent;
import android.os.Build;

// التنبيهات الصوتية: تسجيلات جاهزة بصوت واحد لكل تنبيه، ومفاتيح تشغيلها،
// وطريقة تشغيلها من غير ما التطبيق يكون مفتوح. لو التسجيل ما اشتغلش، بيرجع للنطق الآلي.
public final class Speech {

    public static final String EXTRA_TEXT = "speak_text";
    public static final String EXTRA_TITLE = "speak_title";
    public static final String EXTRA_ROUTE = "speak_route";
    public static final String EXTRA_RAW = "speak_raw";
    public static final String EXTRA_VOICE = "speak_voice";

    // مفاتيح الإعدادات (الافتراضي شغال)
    public static final String KEY_DUA = "voice_dua";
    public static final String KEY_SALAWAT = "voice_salawat";
    public static final String KEY_WARN = "voice_warn";
    public static final String KEY_ADHKAR = "voice_adhkar";

    public static final String DUA = "اللهم رب هذه الدعوة التامة والصلاة القائمة، آت محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته.";
    public static final String SALAWAT = "اللهم صل وسلم على نبينا محمد.";

    private Speech() { }

    public static boolean enabled(Context c, String key) {
        return AdhanScheduler.prefs(c).getBoolean(key, true);
    }

    public static String warnLine(int slot) {
        int i = Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot));
        // الفجر هو آخر وقت السحور، فالتنبيه بيذكر الإمساك كمان.
        if (i == 0) return "اقترب الإمساك، آخر وقت السحور، وصلاة الفجر.";
        return "اقتربت صلاة " + PrayerTimes.NAMES[i] + ".";
    }

    // أذكار الصباح والمساء بس اللي ليها تنبيه صوتي
    public static String adhkarLine(String id) {
        if ("morning".equals(id)) return "حان موعد أذكار الصباح.";
        if ("evening".equals(id)) return "حان موعد أذكار المساء.";
        return "";
    }

    // مقطع «اقتربت صلاة …» حسب الصلاة
    public static int warnClip(int slot) {
        switch (slot) {
            case 0: return R.raw.warn_fajr;
            case 1: return R.raw.warn_dhuhr;
            case 2: return R.raw.warn_asr;
            case 3: return R.raw.warn_maghrib;
            case 4: return R.raw.warn_isha;
            default: return 0;
        }
    }

    public static void sayWarn(Context c, int slot) {
        play(c, warnClip(slot), warnLine(slot), "اقتربت صلاة", "prayer");
    }

    public static void saySalawat(Context c) {
        play(c, R.raw.salawat, SALAWAT, "الصلاة على النبي", "daily");
    }

    public static void sayAdhkar(Context c, String id) {
        String line = adhkarLine(id);
        if (line.length() == 0) return;
        boolean morning = "morning".equals(id);
        play(c, morning ? R.raw.adhkar_sabah : R.raw.adhkar_masa, line,
                morning ? "أذكار الصباح" : "أذكار المساء",
                morning ? "dhikr/morning" : "dhikr/evening");
    }

    // الدعاء بعد الأذان: تسجيل الشيخ سليمان الشويهي
    public static void sayDua(Context c) {
        play(c, R.raw.dua_shuwaish, DUA, "دعاء بعد الأذان", "prayer");
    }

    // النطق الآلي — بيتستخدم بس لو التسجيل ما اشتغلش
    public static void say(Context c, String text, String title, String route) {
        say(c, text, title, route, null);
    }

    public static void say(Context c, String text, String title, String route, String voiceName) {
        if (text == null || text.length() == 0) return;
        Intent i = new Intent(c, VoiceService.class);
        i.setAction(VoiceService.ACTION_SPEAK);
        i.putExtra(EXTRA_TEXT, text);
        i.putExtra(EXTRA_TITLE, title == null ? "تنبيه من أثر" : title);
        i.putExtra(EXTRA_ROUTE, route == null ? "prayer" : route);
        if (voiceName != null) i.putExtra(EXTRA_VOICE, voiceName);
        start(c, i);
    }

    // بيشغّل تسجيل جاهز، ومعاه النص اللي يتقال لو التشغيل فشل
    private static void play(Context c, int rawId, String fallbackText, String title, String route) {
        Intent i = new Intent(c, VoiceService.class);
        i.setAction(VoiceService.ACTION_SPEAK);
        i.putExtra(EXTRA_TEXT, fallbackText == null ? "" : fallbackText);
        i.putExtra(EXTRA_TITLE, title == null ? "تنبيه من أثر" : title);
        i.putExtra(EXTRA_ROUTE, route == null ? "prayer" : route);
        if (rawId != 0) i.putExtra(EXTRA_RAW, rawId);
        start(c, i);
    }

    private static void start(Context c, Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception ignored) { }
    }
}
