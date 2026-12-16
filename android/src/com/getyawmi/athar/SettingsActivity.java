package com.getyawmi.athar;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

// إعدادات التنبيهات الصوتية: كل تنبيه ليه مفتاح، والافتراضي شغال.
// كل تنبيه بيشغّل تسجيل جاهز بصوت واحد، ومفيش اختيار أصوات هنا.
public class SettingsActivity extends Activity {

    private static final String[][] ROWS = {
            {Speech.KEY_DUA, "الدعاء بعد الأذان", "recording"},
            {Speech.KEY_WARN, "«اقتربت صلاة …» قبل كل صلاة", "warn"},
            {Speech.KEY_SALAWAT, "الصلاة على النبي كل ٣ ساعات", "salawat"},
            {Speech.KEY_ADHKAR, "أذكار الصباح والمساء", "adhkar"}
    };

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Notify.ensureChannels(this);

        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(0xFFF8F3E8);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        int pad = dp(18);
        root.setPadding(pad, dp(22), pad, dp(28));
        scroll.addView(root, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView title = new TextView(this);
        title.setText("التنبيهات الصوتية");
        title.setTextSize(23);
        title.setTextColor(0xFF1B2A24);
        root.addView(title);

        TextView sub = new TextView(this);
        sub.setText("تنبيهات بالعربي بتشتغل والتطبيق مقفول، وبتفضل بعد إعادة تشغيل الموبايل وبعد ما النظام ينام.");
        sub.setTextSize(13);
        sub.setTextColor(0xFF5C6B62);
        sub.setPadding(0, dp(6), 0, dp(16));
        root.addView(sub);

        SharedPreferences p = AdhanScheduler.prefs(this);
        for (int i = 0; i < ROWS.length; i++) {
            final String key = ROWS[i][0];
            final String label = ROWS[i][1];
            final String kind = ROWS[i][2];

            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.VERTICAL);
            card.setBackgroundColor(Color.WHITE);
            card.setPadding(dp(14), dp(12), dp(14), dp(12));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lp.bottomMargin = dp(10);
            card.setLayoutParams(lp);

            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

            final Switch sw = new Switch(this);
            sw.setChecked(p.getBoolean(key, true));
            sw.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
                @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                    AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean(key, checked).apply();
                }
            });

            TextView name = new TextView(this);
            name.setText(label);
            name.setTextSize(15);
            name.setTextColor(0xFF1B2A24);
            LinearLayout.LayoutParams nlp = new LinearLayout.LayoutParams(0,
                    ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            name.setLayoutParams(nlp);
            name.setPadding(dp(10), 0, 0, 0);

            row.addView(name);
            row.addView(sw);
            card.addView(row);

            Button tryBtn = new Button(this);
            tryBtn.setText("جرّب الصوت");
            tryBtn.setTextSize(13);
            tryBtn.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    SettingsActivity.this.playSample(kind);
                }
            });
            card.addView(tryBtn);

            root.addView(card);
        }

        TextView note = new TextView(this);
        note.setTextSize(12);
        note.setTextColor(0xFF5C6B62);
        note.setText("الصلاة على النبي بتتنبه ٦ صباحًا و٩ و١٢ و٣ و٦ و٩ مساءً. تنبيه «اقتربت صلاة» بييجي قبل الأذان بخمس دقايق. التنبيهات كلها بتتقال بتسجيلات جاهزة، ولو تسجيل ما اشتغلش عندك، التنبيه بيوصل مكتوب.");
        note.setPadding(0, dp(6), 0, 0);
        root.addView(note);

        TextView credit = new TextView(this);
        credit.setTextSize(11);
        credit.setTextColor(0xFF7A857D);
        credit.setText("الدعاء بعد الأذان — قراءة الشيخ سليمان الشويهي، من حصن المسلم الصوتي. المصدر: IslamHouse.com");
        credit.setPadding(0, dp(10), 0, 0);
        root.addView(credit);

        setContentView(scroll);
    }

    // عيّنة من نفس التسجيل اللي هيوصل في التنبيه
    private void playSample(String kind) {
        if ("warn".equals(kind)) Speech.sayWarn(this, 0);
        else if ("salawat".equals(kind)) Speech.saySalawat(this);
        else if ("adhkar".equals(kind)) Speech.sayAdhkar(this, "morning");
        else Speech.sayDua(this);
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
