package com.getyawmi.athar;

import android.content.Context;
import android.content.Intent;
import android.os.Build;

// التنبيهات الصوتية: النصوص اللي بتتقال، ومفاتيح تشغيلها، وطريقة تشغيلها من غير ما التطبيق يكون مفتوح.
public final class Speech {

    public static final String EXTRA_TEXT = "speak_text";
    public static final String EXTRA_TITLE = "speak_title";
    public static final String EXTRA_ROUTE = "speak_route";
    public static final String EXTRA_RAW = "speak_raw";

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
        return "اقتربت صلاة " + PrayerTimes.NAMES[i] + ".";
    }

    // أذكار الصباح والمساء بس اللي ليها تنبيه صوتي
    public static String adhkarLine(String id) {
        if ("morning".equals(id)) return "حان موعد أذكار الصباح.";
        if ("evening".equals(id)) return "حان موعد أذكار المساء.";
        return "";
    }

    // الدعاء بعد الأذان: تسجيل الشيخ سليمان الشويهي جوه التطبيق، ولو التشغيل فشل بيرجع للنطق الآلي.
    public static void sayDua(Context c) {
        Intent i = new Intent(c, VoiceService.class);
        i.setAction(VoiceService.ACTION_SPEAK);
        i.putExtra(EXTRA_TEXT, DUA);
        i.putExtra(EXTRA_TITLE, "دعاء بعد الأذان");
        i.putExtra(EXTRA_ROUTE, "prayer");
        i.putExtra(EXTRA_RAW, R.raw.dua_shuwaish);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception ignored) { }
    }

    public static void say(Context c, String text, String title, String route) {
        if (text == null || text.length() == 0) return;
        Intent i = new Intent(c, VoiceService.class);
        i.setAction(VoiceService.ACTION_SPEAK);
        i.putExtra(EXTRA_TEXT, text);
        i.putExtra(EXTRA_TITLE, title == null ? "تنبيه من أثر" : title);
        i.putExtra(EXTRA_ROUTE, route == null ? "prayer" : route);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        } catch (Exception ignored) { }
    }
}
