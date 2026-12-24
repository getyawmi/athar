package com.getyawmi.athar;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// بعد إعادة تشغيل الموبايل أو تغيير الساعة أو المنطقة الزمنية، المنبهات بتتكتب من جديد.
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        Notify.ensureChannels(ctx);
        AdhanScheduler.rescheduleAll(ctx);
        QuietScheduler.apply(ctx);
    }
}
