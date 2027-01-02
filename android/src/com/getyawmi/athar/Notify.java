package com.getyawmi.athar;

import android.app.Notification;
import android.app.NotificationChannel;
import android.graphics.drawable.Icon;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.text.format.DateFormat;

import java.util.Date;

// الإشعارات والقنوات. الأذان بيمشي على قناة المنبه، فالصامت وعدم الإزعاج بيحكموا زي أي منبه.
public final class Notify {

    public static final String CH_PLAY = "adhan_play";
    public static final String CH_FALLBACK = "adhan_fallback";
    public static final String CH_WARN = "prayer_warn";
    public static final String CH_ADHKAR = "adhkar";
    public static final String CH_VOICE = "voice_play";
    public static final String CH_ANNOUNCE = "announce";
    public static final String CH_WARN_SILENT = "prayer_warn_silent";
    public static final String CH_ADHKAR_SILENT = "adhkar_silent";
    public static final String CH_QUIET = "quiet_cards";
    public static final String CH_IFTAR = "iftar_warn";
    public static final String CH_IQAMA = "iqama_media";
    static final String CH_IQAMA_OLD = "iqama_warn";
    public static final String CH_IQAMA_SILENT = "iqama_silent";

    // نفس عناوين تنبيهات اليوم اللي في الموقع
    static final String[][] ADHKAR = {
            {"morning", "أذكار الصباح", "أذكار الصباح جاهزة، ابدأ بيها يومك.", "dhikr/morning"},
            {"dhikr", "ذكر في نص اليوم", "دقيقة ذكر في نص اليوم.", "dhikr"},
            {"salawat", "هل صليت على النبي اليوم؟", "سؤال بسيط قبل ما اليوم يكمل.", "daily"},
            {"verse", "آية العصر", "آية قصيرة تقراها وتفكّر فيها.", "quran"},
            {"evening", "أذكار المساء", "أذكار المساء جاهزة.", "dhikr/evening"}
    };

    private Notify() { }

    public static NotificationManager nm(Context c) {
        return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    public static void ensureChannels(Context c) {
        NotificationManager m = nm(c);
        if (m == null) return;

        NotificationChannel play = new NotificationChannel(CH_PLAY, "الأذان شغال", NotificationManager.IMPORTANCE_LOW);
        play.setShowBadge(false);
        play.setSound(null, null);
        m.createNotificationChannel(play);

        // الإقامة: صوت الإشعار على ستريم الميديا، عشان أزرار الصوت في الموبايل تتحكم فيه
        // زي الأذان والتنبيهات. القناة القديمة بتتشال لأن صوت القناة ما بيتغيّرش بعد إنشائها.
        try { m.deleteNotificationChannel(CH_IQAMA_OLD); } catch (Exception ignored) { }
        NotificationChannel iqama = new NotificationChannel(CH_IQAMA, "الإقامة", NotificationManager.IMPORTANCE_HIGH);
        iqama.setDescription("تنبيه بعد الأذان بدقايق، لما الصلاة تقام (صوته بيتظبط بأزرار الصوت)");
        iqama.enableVibration(true);
        iqama.setSound(android.provider.Settings.System.DEFAULT_NOTIFICATION_URI,
                new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
        m.createNotificationChannel(iqama);

        NotificationChannel iqamaSilent = new NotificationChannel(CH_IQAMA_SILENT, "الإقامة (صوت)", NotificationManager.IMPORTANCE_HIGH);
        iqamaSilent.setDescription("الإقامة لما التسجيل الصوتي بينطق «قد قامت الصلاة»");
        iqamaSilent.setSound(null, null);
        iqamaSilent.enableVibration(true);
        m.createNotificationChannel(iqamaSilent);

        NotificationChannel warn = new NotificationChannel(CH_WARN, "اقتربت صلاة", NotificationManager.IMPORTANCE_HIGH);
        warn.setDescription("تنبيه قبل الأذان بخمس دقائق");
        warn.enableVibration(true);
        m.createNotificationChannel(warn);

        NotificationChannel adhkar = new NotificationChannel(CH_ADHKAR, "أذكار اليوم", NotificationManager.IMPORTANCE_HIGH);
        adhkar.setDescription("أذكار الصباح والمساء وتنبيهات اليوم");
        adhkar.enableVibration(true);
        m.createNotificationChannel(adhkar);

        NotificationChannel voice = new NotificationChannel(CH_VOICE, "تنبيه صوتي شغّال", NotificationManager.IMPORTANCE_LOW);
        voice.setShowBadge(false);
        voice.setSound(null, null);
        m.createNotificationChannel(voice);

        // نسخ صامتة بتتستخدم لما الصوت نفسه بينطق التنبيه، عشان مفيش صوتين ورا بعض
        NotificationChannel ws = new NotificationChannel(CH_WARN_SILENT, "اقتربت صلاة (صوت)", NotificationManager.IMPORTANCE_DEFAULT);
        ws.setSound(null, null);
        ws.enableVibration(false);
        m.createNotificationChannel(ws);

        NotificationChannel as = new NotificationChannel(CH_ADHKAR_SILENT, "أذكار اليوم (صوت)", NotificationManager.IMPORTANCE_DEFAULT);
        as.setSound(null, null);
        as.enableVibration(false);
        m.createNotificationChannel(as);

        // التنبيهات الهادية: من غير صوت ومن غير اهتزاز ولا شارة
        NotificationChannel quiet = new NotificationChannel(CH_QUIET, "على الشاشة بهدوء", NotificationManager.IMPORTANCE_LOW);
        quiet.setDescription("ذكر وآية وحديث بيظهروا بهدوء من غير صوت");
        quiet.setSound(null, null);
        quiet.enableVibration(false);
        quiet.setShowBadge(false);
        m.createNotificationChannel(quiet);

        NotificationChannel ift = new NotificationChannel(CH_IFTAR, "تنبيه قبل الإفطار", NotificationManager.IMPORTANCE_HIGH);
        ift.setDescription("تنبيه قبل المغرب وفيه دعاء الإفطار");
        ift.enableVibration(true);
        m.createNotificationChannel(ift);

        NotificationChannel ann = new NotificationChannel(CH_ANNOUNCE, "تنبيهات صوتية", NotificationManager.IMPORTANCE_HIGH);
        ann.setDescription("بتستخدم لو الجهاز مفيهوش صوت عربي");
        ann.enableVibration(true);
        m.createNotificationChannel(ann);

        NotificationChannel fb = new NotificationChannel(CH_FALLBACK, "أذان (بديل)", NotificationManager.IMPORTANCE_HIGH);
        fb.setDescription("يستخدم لو النظام منع تشغيل الأذان في الخلفية");
        fb.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.adhan_cc0),
                new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
        m.createNotificationChannel(fb);
    }

    static PendingIntent open(Context c, String route) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        i.putExtra("route", route == null ? "" : route);
        int code = 1000 + (route == null ? 0 : Math.abs(route.hashCode() % 1000));
        return PendingIntent.getActivity(c, code, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent stopVoice(Context c) {
        Intent i = new Intent(c, VoiceService.class);
        i.setAction(VoiceService.ACTION_STOP);
        return PendingIntent.getService(c, 98, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // إشعار هادي بيبان طول ما التنبيه بيتقال، وفيه النص مكتوب كمان
    static Notification voicePlaying(Context c, String title, String text) {
        return new Notification.Builder(c, CH_VOICE)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, "prayer"))
                .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_stat), "إيقاف", stopVoice(c)).build())
                .build();
    }

    // لو مفيش صوت عربي على الجهاز: إشعار بالنص بدل ما التنبيه يضيع
    static void voiceFallback(Context c, String title, String text, String route) {
        NotificationManager m = nm(c);
        if (m == null) return;
        Notification n = new Notification.Builder(c, CH_ANNOUNCE)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, route))
                .build();
        m.notify(30, n);
    }

    // تحويل الأرقام لعربية عشان الإشعار يبقى زي باقي التطبيق
    static String ar(String s) {
        StringBuilder b = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (ch >= '0' && ch <= '9') b.append((char) ('\u0660' + (ch - '0')));
            else b.append(ch);
        }
        return b.toString();
    }

    // تنبيه قبل الإفطار: فاضل كام دقيقة، ومعاه دعاء الإفطار الثابت (أبو داود ٢٣٥٧).
    static void iftar(Context c, int minutes, long at) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String time = DateFormat.getTimeFormat(c).format(new Date(at));
        String dua = "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ";
        String line = "فاضل " + ar(String.valueOf(minutes)) + " دقيقة للمغرب · " + time;
        Notification n = new Notification.Builder(c, CH_IFTAR)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("قرّب الإفطار")
                .setContentText(line)
                .setStyle(new Notification.BigTextStyle().bigText(line + "\n\nدعاء الإفطار بعد الفطر:\n" + dua))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, "prayer"))
                .build();
        m.notify(41, n);
    }

    // تنبيه الإقامة: بعد الأذان بدقايق، بيقول إن الصلاة قامت.
    static void iqama(Context c, int slot, long at) {
        iqama(c, slot, at, false);
    }

    static void iqama(Context c, int slot, long at, boolean voice) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String name = PrayerTimes.NAMES[Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot))];
        String time = DateFormat.getTimeFormat(c).format(new Date(at));
        String line = "صلاة " + name + " · " + time;
        Notification n = new Notification.Builder(c, voice ? CH_IQAMA_SILENT : CH_IQAMA)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("الإقامة — " + name)
                .setContentText(line)
                .setStyle(new Notification.BigTextStyle().bigText("حان وقت الإقامة لصلاة " + name + ".\n" + line))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, "prayer"))
                .build();
        m.notify(50 + slot, n);
    }

    static PendingIntent stopAdhan(Context c) {
        Intent i = new Intent(c, AdhanService.class);
        i.setAction(AdhanService.ACTION_STOP);
        return PendingIntent.getService(c, 99, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // إشعار الأذان اللي بيفضل شغال طول ما الصوت شغال، وفيه زر إيقاف.
    // تجربة الأذان من صفحة المواقيت: بنعرض عنوان محايد بدل اسم صلاة معيّنة
    static Notification testPlaying(Context c) {
        return new Notification.Builder(c, CH_PLAY)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("تجربة الأذان")
                .setContentText("التسجيل المختار شغال الآن")
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_ALARM)
                .setContentIntent(open(c, "prayer"))
                .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_stat), "إيقاف", stopAdhan(c)).build())
                .build();
    }

    static Notification playing(Context c, int slot) {
        String name = PrayerTimes.NAMES[Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot))];
        return new Notification.Builder(c, CH_PLAY)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("أذان " + name)
                .setContentText("الأذان شغال الآن")
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_ALARM)
                .setContentIntent(open(c, "prayer"))
                .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_stat), "إيقاف", stopAdhan(c)).build())
                .build();
    }

    static void warn(Context c, int slot, long at, boolean silent) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String name = PrayerTimes.NAMES[Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot))];
        String time = DateFormat.getTimeFormat(c).format(new Date(at));
        Notification n = new Notification.Builder(c, silent ? CH_WARN_SILENT : CH_WARN)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(slot == 0 ? "الإمساك (آخر وقت السحور) وصلاة الفجر" : "اقتربت صلاة " + name)
                .setContentText(slot == 0 ? "باقي خمس دقائق · " + time : "باقي خمس دقائق على الأذان · " + time)
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, "prayer"))
                .build();
        m.notify(2 + slot, n);
    }

    static void adhkar(Context c, String id, int slot, boolean silent) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String[] row = ADHKAR[Math.max(0, Math.min(ADHKAR.length - 1, slot))];
        if (id != null) {
            for (String[] r : ADHKAR) if (r[0].equals(id)) { row = r; break; }
        }
        Notification n = new Notification.Builder(c, silent ? CH_ADHKAR_SILENT : CH_ADHKAR)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(row[1])
                .setContentText(row[2])
                .setStyle(new Notification.BigTextStyle().bigText(row[2]))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, row[3]))
                .build();
        m.notify(10 + slot, n);
    }

    // كارت هادي: بيظهر من غير صوت، والدوس عليه بيقفله ومش بيفتح أي حاجة.
    static void quietCard(Context c, String title, String text, String note) {
        NotificationManager m = nm(c);
        if (m == null) return;
        Intent dismiss = new Intent(c, AlarmReceiver.class);
        dismiss.setAction("com.getyawmi.athar.QUIET_DISMISS");
        PendingIntent tap = PendingIntent.getBroadcast(c, 700, dismiss,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(c, CH_QUIET)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(note == null || note.isEmpty() ? text : text + "\n" + note))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(tap);
        m.notify(40, b.build());
    }

    // لو النظام رفض تشغيل الخدمة في الخلفية: إشعار بصوت الأذان نفسه.
    static void adhanFallback(Context c, int slot, String adhan) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String name = PrayerTimes.NAMES[Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot))];
        Notification n = new Notification.Builder(c, CH_FALLBACK)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("أذان " + name)
                .setContentText("اضغطي لفتح أثر")
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_ALARM)
                .setContentIntent(open(c, "prayer"))
                .build();
        m.notify(1, n);
    }
}
