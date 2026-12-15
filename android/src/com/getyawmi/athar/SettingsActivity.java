package com.getyawmi.athar;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

import java.util.Locale;

// إعدادات التنبيهات الصوتية: كل تنبيه ليه مفتاح، والافتراضي شغال.
public class SettingsActivity extends Activity {

    private TextToSpeech probe;
    private TextView status;

    private static final String[][] ROWS = {
            {Speech.KEY_DUA, "الدعاء بعد الأذان", Speech.DUA, "دعاء بعد الأذان", "prayer"},
            {Speech.KEY_WARN, "«اقتربت صلاة …» قبل كل صلاة", "اقتربت صلاة الفجر.", "اقتربت صلاة", "prayer"},
            {Speech.KEY_SALAWAT, "الصلاة على النبي كل ٣ ساعات", Speech.SALAWAT, "الصلاة على النبي", "daily"},
            {Speech.KEY_ADHKAR, "أذكار الصباح والمساء", "حان موعد أذكار الصباح.", "أذكار الصباح", "dhikr/morning"}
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
            final String sample = ROWS[i][2];
            final String sampleTitle = ROWS[i][3];
            final String route = ROWS[i][4];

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
                    Speech.say(SettingsActivity.this, sample, sampleTitle, route);
                }
            });
            card.addView(tryBtn);

            root.addView(card);
        }

        status = new TextView(this);
        status.setTextSize(12);
        status.setTextColor(0xFF5C6B62);
        status.setPadding(0, dp(6), 0, dp(4));
        status.setText("بنتحقق من صوت الجهاز…");
        root.addView(status);

        TextView note = new TextView(this);
        note.setTextSize(12);
        note.setTextColor(0xFF5C6B62);
        note.setText("الصلاة على النبي بتتنبه ٦ صباحًا و٩ و١٢ و٣ و٦ و٩ مساءً. تنبيه «اقتربت صلاة» بييجي قبل الأذان بخمس دقايق. لو الجهاز مفيهوش صوت عربي، التنبيه بيوصل مكتوب بدل الصوت.");
        note.setPadding(0, dp(6), 0, 0);
        root.addView(note);

        setContentView(scroll);
        checkTts();
    }

    private void checkTts() {
        probe = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int st) {
                if (status == null) return;
                if (st != TextToSpeech.SUCCESS) {
                    status.setText("مفيش محرّك صوت على الجهاز. التنبيهات هتوصل مكتوبة.");
                    return;
                }
                int ar = probe.setLanguage(new Locale("ar", "EG"));
                if (ar == TextToSpeech.LANG_MISSING_DATA || ar == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ar = probe.setLanguage(new Locale("ar"));
                }
                if (ar == TextToSpeech.LANG_MISSING_DATA || ar == TextToSpeech.LANG_NOT_SUPPORTED) {
                    status.setText("مفيش صوت عربي على الجهاز. التنبيهات هتوصل مكتوبة. تقدري تنزّلي صوت عربي من إعدادات الجهاز ← اللغة والإدخال ← تحويل النص لكلام.");
                } else {
                    status.setText("صوت الجهاز العربي شغّال. التنبيهات هتتقال بصوت واضح.");
                }
            }
        });
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onDestroy() {
        if (probe != null) {
            try { probe.shutdown(); } catch (Exception ignored) { }
            probe = null;
        }
        super.onDestroy();
    }
}
