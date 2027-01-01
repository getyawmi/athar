package com.getyawmi.athar;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.SystemClock;
import android.text.format.DateFormat;
import android.widget.RemoteViews;

import java.util.Date;

// ودجت الشاشة الرئيسية: الصلاة الجاية ووقتها وعدّاد تنازلي بيمشي لوحده.
// بيتحدّث عند كل أذان، وعند فتح التطبيق، وكل نص ساعة كتأمين.
public class AtharWidget extends AppWidgetProvider {

    public static final String ACTION_REFRESH = "com.getyawmi.athar.WIDGET_REFRESH";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        if (m == null || ids == null) return;
        for (int id : ids) m.updateAppWidget(id, build(c));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        if (i != null && ACTION_REFRESH.equals(i.getAction())) refresh(c);
    }

    public static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (m == null) return;
            ComponentName cn = new ComponentName(c, AtharWidget.class);
            int[] ids = m.getAppWidgetIds(cn);
            if (ids == null || ids.length == 0) return;
            RemoteViews v = build(c);
            m.updateAppWidget(ids, v);
        } catch (Exception ignored) { }
    }

    private static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_next);
        NextPrayer.Item it = NextPrayer.next(c);
        if (it == null) {
            v.setTextViewText(R.id.w_name, "أثر");
            v.setTextViewText(R.id.w_time, "--:--");
            v.setChronometer(R.id.w_count, SystemClock.elapsedRealtime(), null, false);
        } else {
            v.setTextViewText(R.id.w_name, it.name);
            v.setTextViewText(R.id.w_time, DateFormat.getTimeFormat(c).format(new Date(it.at)));
            long left = Math.max(0L, it.at - System.currentTimeMillis());
            long base = SystemClock.elapsedRealtime() + left;
            v.setChronometer(R.id.w_count, base, "بعد %s", true);
            v.setChronometerCountDown(R.id.w_count, true);
        }
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        return v;
    }
}
