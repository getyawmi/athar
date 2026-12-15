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

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (intent == null) return;
        String kind = intent.getStringExtra("kind");
        int slot = intent.getIntExtra("slot", 0);
        long at = intent.getLongExtra("at", System.currentTimeMillis());
        Notify.ensureChannels(ctx);

        if (KIND_ADHAN.equals(kind)) {
            Intent svc = new Intent(ctx, AdhanService.class);
            svc.setAction(AdhanService.ACTION_PLAY);
            svc.putExtra("slot", slot);
            svc.putExtra("adhan", intent.getStringExtra("adhan"));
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
                Speech.say(ctx, Speech.warnLine(slot), "اقتربت صلاة", "prayer");
            }
        } else if (KIND_ADHKAR.equals(kind)) {
            String id = intent.getStringExtra("reminder");
            String line = Speech.adhkarLine(id);
            boolean voiceAdhkar = line.length() > 0 && Speech.enabled(ctx, Speech.KEY_ADHKAR);
            Notify.adhkar(ctx, id, slot, voiceAdhkar);
            if (voiceAdhkar) {
                Speech.say(ctx, line, "morning".equals(id) ? "أذكار الصباح" : "أذكار المساء",
                        "morning".equals(id) ? "dhikr/morning" : "dhikr/evening");
            }
        } else if (KIND_SALAWAT.equals(kind)) {
            if (Speech.enabled(ctx, Speech.KEY_SALAWAT)) {
                Speech.say(ctx, Speech.SALAWAT, "الصلاة على النبي", "daily");
            }
        }

        AdhanScheduler.rescheduleIfStale(ctx);
    }
}
