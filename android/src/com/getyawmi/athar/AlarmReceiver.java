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
            Notify.warn(ctx, slot, at);
        } else if (KIND_ADHKAR.equals(kind)) {
            Notify.adhkar(ctx, intent.getStringExtra("reminder"), slot);
        }

        AdhanScheduler.rescheduleIfStale(ctx);
    }
}
