package com.getyawmi.athar;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

// بيتنادى في ميعاد كل صلاة وكل تنبيه، وبيشغّل الأذان من غير ما التطبيق يكون مفتوح.
public class AlarmReceiver extends BroadcastReceiver {

    public static final String KIND_ADHAN = "adhan";
    public static final String KIND_WARN = "warn";
    public static final String KIND_ADHKAR = "adhkar";
    public static final String KIND_SALAWAT = "salawat";
    public static final String KIND_QUIET = "quiet";
    public static final String KIND_IFTAR = "iftar";
    public static final String KIND_IQAMA = "iqama";
    public static final String KIND_CANNON = "cannon";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (intent == null) return;
        // دوس على الكارت الهادي: بيتقفل ومش بيفتح أي حاجة
        if ("com.getyawmi.athar.QUIET_DISMISS".equals(intent.getAction())) {
            if (Notify.nm(ctx) != null) Notify.nm(ctx).cancel(40);
            return;
        }
        String kind = intent.getStringExtra("kind");
        int slot = intent.getIntExtra("slot", 0);
        long at = intent.getLongExtra("at", System.currentTimeMillis());
        Notify.ensureChannels(ctx);

        if (KIND_ADHAN.equals(kind)) {
            Intent svc = new Intent(ctx, AdhanService.class);
            svc.setAction(AdhanService.ACTION_PLAY);
            svc.putExtra("slot", slot);
            svc.putExtra("adhan", intent.getStringExtra("adhan"));
            svc.putExtra("test", intent.getBooleanExtra("test", false));
            try {
                if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(svc);
                else ctx.startService(svc);
            } catch (Exception e) {
                Notify.adhanFallback(ctx, slot, intent.getStringExtra("adhan"));
            }
        } else if (KIND_WARN.equals(kind)) {
            boolean voiceWarn = Speech.enabled(ctx, Speech.KEY_WARN);
            Notify.warn(ctx, slot, at, voiceWarn);
            if (voiceWarn) {
                Speech.sayWarn(ctx, slot);
            }
        } else if (KIND_ADHKAR.equals(kind)) {
            String id = intent.getStringExtra("reminder");
            String line = Speech.adhkarLine(id);
            boolean voiceAdhkar = line.length() > 0 && Speech.enabled(ctx, Speech.KEY_ADHKAR);
            Notify.adhkar(ctx, id, slot, voiceAdhkar);
            if (voiceAdhkar) {
                Speech.sayAdhkar(ctx, id);
            }
        } else if (KIND_QUIET.equals(kind)) {
            // الكارت الهادي: آية اليوم بنجيبها من الموقع لو فيه نت، وإلا من قائمة التطبيق.
            // goAsync عشان العملية تفضل حية لحد ما الطلب يخلص (بحد أقصى ثواني قليلة).
            final PendingResult pending = goAsync();
            final Context appCtx = ctx.getApplicationContext();
            final String what = intent.getStringExtra("what");
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String[] card = null;
                        if ("ayah".equals(what)) card = QuietScheduler.ayahToday(appCtx);
                        if (card == null) card = QuietScheduler.content(appCtx, what);
                        Notify.quietCard(appCtx, card[0], card[1], card[2]);
                        QuietScheduler.apply(appCtx);
                    } catch (Exception ignored) {
                    } finally {
                        pending.finish();
                    }
                }
            }).start();
        } else if (KIND_CANNON.equals(kind)) {
            String which = intent.getStringExtra("which");
            Speech.sayCannon(ctx, which == null ? "iftar" : which);
        } else if (KIND_IQAMA.equals(kind)) {
            boolean iqamaVoice = AdhanScheduler.prefs(ctx).getBoolean("iqama_voice", true);
            Notify.iqama(ctx, slot, at, iqamaVoice);
            if (iqamaVoice) Speech.sayIqama(ctx);
        } else if (KIND_IFTAR.equals(kind)) {
            Notify.iftar(ctx, intent.getIntExtra("slot", 10), at);
        } else if (KIND_SALAWAT.equals(kind)) {
            if (Speech.enabled(ctx, Speech.KEY_SALAWAT)) {
                Speech.saySalawat(ctx);
            }
        }

        AdhanScheduler.rescheduleIfStale(ctx);
        AtharWidget.refresh(ctx);
    }
}
