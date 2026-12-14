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

        NotificationChannel warn = new NotificationChannel(CH_WARN, "اقتربت صلاة", NotificationManager.IMPORTANCE_HIGH);
        warn.setDescription("تنبيه قبل الأذان بخمس دقائق");
        warn.enableVibration(true);
        m.createNotificationChannel(warn);

        NotificationChannel adhkar = new NotificationChannel(CH_ADHKAR, "أذكار اليوم", NotificationManager.IMPORTANCE_HIGH);
        adhkar.setDescription("أذكار الصباح والمساء وتنبيهات اليوم");
        adhkar.enableVibration(true);
        m.createNotificationChannel(adhkar);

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

    static PendingIntent stopAdhan(Context c) {
        Intent i = new Intent(c, AdhanService.class);
        i.setAction(AdhanService.ACTION_STOP);
        return PendingIntent.getService(c, 99, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // إشعار الأذان اللي بيفضل شغال طول ما الصوت شغال، وفيه زر إيقاف.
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

    static void warn(Context c, int slot, long at) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String name = PrayerTimes.NAMES[Math.max(0, Math.min(PrayerTimes.NAMES.length - 1, slot))];
        String time = DateFormat.getTimeFormat(c).format(new Date(at));
        Notification n = new Notification.Builder(c, CH_WARN)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("اقتربت صلاة " + name)
                .setContentText("باقي خمس دقائق على الأذان · " + time)
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(open(c, "prayer"))
                .build();
        m.notify(2 + slot, n);
    }

    static void adhkar(Context c, String id, int slot) {
        NotificationManager m = nm(c);
        if (m == null) return;
        String[] row = ADHKAR[Math.max(0, Math.min(ADHKAR.length - 1, slot))];
        if (id != null) {
            for (String[] r : ADHKAR) if (r[0].equals(id)) { row = r; break; }
        }
        Notification n = new Notification.Builder(c, CH_ADHKAR)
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
