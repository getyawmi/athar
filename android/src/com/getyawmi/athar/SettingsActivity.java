package com.getyawmi.athar;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

// إعدادات التنبيهات الصوتية: كل تنبيه ليه مفتاح، والافتراضي شغال.
public class SettingsActivity extends Activity {

    private TextToSpeech probe;
    private TextView status;
    private LinearLayout voiceList;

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

        // اختيار صوت التنبيهات من أصوات الجهاز العربية
        LinearLayout vcard = new LinearLayout(this);
        vcard.setOrientation(LinearLayout.VERTICAL);
        vcard.setBackgroundColor(Color.WHITE);
        vcard.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams vlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        vlp.bottomMargin = dp(10);
        vcard.setLayoutParams(vlp);

        TextView vtitle = new TextView(this);
        vtitle.setText("صوت التنبيهات");
        vtitle.setTextSize(17);
        vtitle.setTextColor(0xFF1B2A24);
        vcard.addView(vtitle);

        TextView vsub = new TextView(this);
        vsub.setText("اختاري الصوت اللي بينطق التنبيهات. الافتراضي صوت مذكر عربي لو الجهاز فيه واحد، وإلا أول صوت عربي متاح.");
        vsub.setTextSize(12);
        vsub.setTextColor(0xFF5C6B62);
        vsub.setPadding(0, dp(4), 0, dp(6));
        vcard.addView(vsub);

        voiceList = new LinearLayout(this);
        voiceList.setOrientation(LinearLayout.VERTICAL);
        vcard.addView(voiceList);

        Button tryVoice = new Button(this);
        tryVoice.setText("جرّبي الصوت");
        tryVoice.setTextSize(13);
        tryVoice.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                Speech.say(SettingsActivity.this, Speech.SALAWAT, "الصلاة على النبي", "daily");
            }
        });
        vcard.addView(tryVoice);

        root.addView(vcard);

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
                    // الدعاء بعد الأذان بقى تسجيل جاهز، والباقي بالصوت المختار
                    if (Speech.KEY_DUA.equals(key)) Speech.sayDua(SettingsActivity.this);
                    else Speech.say(SettingsActivity.this, sample, sampleTitle, route);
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

        TextView credit = new TextView(this);
        credit.setTextSize(11);
        credit.setTextColor(0xFF7A857D);
        credit.setText("الدعاء بعد الأذان — قراءة الشيخ سليمان الشويهي، من حصن المسلم الصوتي. المصدر: IslamHouse.com");
        credit.setPadding(0, dp(10), 0, 0);
        root.addView(credit);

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
                fillVoices();
                updateStatus();
            }
        });
    }

    // قايمة الأصوات المذكرة بس، ومعاها اختيار «تلقائي»
    private void fillVoices() {
        if (voiceList == null) return;
        voiceList.removeAllViews();
        List<Voice> list = Voices.males(probe);
        if (list.isEmpty()) {
            int av;
            try { av = probe == null ? TextToSpeech.LANG_NOT_SUPPORTED : probe.isLanguageAvailable(new Locale("ar", "EG")); }
            catch (Exception e) { av = TextToSpeech.LANG_NOT_SUPPORTED; }
            boolean arabic = av != TextToSpeech.LANG_MISSING_DATA && av != TextToSpeech.LANG_NOT_SUPPORTED;
            TextView none = new TextView(this);
            none.setTextSize(13);
            none.setTextColor(0xFF7A4B2A);
            none.setPadding(dp(6), dp(4), dp(6), dp(8));
            none.setText(arabic
                    ? "مفيش صوت مذكر عربي متسطّب على الجهاز. التنبيهات هتشتغل بالصوت العربي المتاح. لو عايزة صوت مذكر، نزّليه من إعدادات الجهاز ← اللغة والإدخال ← تحويل النص لكلام ← إعدادات المحرّك ← تثبيت بيانات صوتية."
                    : "مفيش صوت عربي على الجهاز، فالتنبيهات هتوصل مكتوبة. تقدري تنزّلي صوت عربي من إعدادات الجهاز ← اللغة والإدخال ← تحويل النص لكلام.");
            voiceList.addView(none);
            // أسماء الأصوات زي ما المحرّك بيسميها، عشان لو احتجنا نضيف صوت معيّن بالاسم
            List<Voice> all = Voices.arabic(probe);
            if (!all.isEmpty()) {
                StringBuilder sb = new StringBuilder("الأصوات الموجودة على الجهاز: ");
                for (int i = 0; i < all.size(); i++) {
                    if (i > 0) sb.append("، ");
                    sb.append(Voices.nameOf(all.get(i)));
                }
                TextView diag = new TextView(this);
                diag.setTextSize(10);
                diag.setTextColor(0xFF9AA39C);
                diag.setPadding(dp(6), dp(2), dp(6), dp(8));
                diag.setText(sb.toString());
                voiceList.addView(diag);
            }
            return;
        }
        addVoiceRow("تلقائي — أفضل صوت مذكر على الجهاز", "");
        Map<String, Integer> seen = new HashMap<String, Integer>();
        for (int i = 0; i < list.size(); i++) {
            Voice v = list.get(i);
            String label = Voices.label(v);
            Integer prev = seen.get(label);
            int count = prev == null ? 1 : prev.intValue() + 1;
            seen.put(label, Integer.valueOf(count));
            addVoiceRow(count > 1 ? label + " (" + count + ")" : label, v.getName());
        }
    }

    private void addVoiceRow(String text, final String voiceName) {
        boolean selected = Voices.chosen(this).equals(voiceName);
        TextView row = new TextView(this);
        row.setText((selected ? "✓  " : "•  ") + text);
        row.setTextSize(15);
        row.setTextColor(selected ? 0xFF1B5E43 : 0xFF1B2A24);
        row.setPadding(dp(6), dp(9), dp(6), dp(9));
        row.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                Voices.setChosen(SettingsActivity.this, voiceName);
                fillVoices();
                updateStatus();
            }
        });
        voiceList.addView(row);
    }

    private void updateStatus() {
        if (status == null || probe == null) return;
        Voice best = Voices.best(probe, this);
        if (best == null) {
            int av;
            try { av = probe.isLanguageAvailable(new Locale("ar", "EG")); }
            catch (Exception e) { av = TextToSpeech.LANG_NOT_SUPPORTED; }
            if (av == TextToSpeech.LANG_MISSING_DATA || av == TextToSpeech.LANG_NOT_SUPPORTED) {
                status.setText("مفيش صوت عربي على الجهاز. التنبيهات هتوصل مكتوبة. تقدري تنزّلي صوت عربي من إعدادات الجهاز ← اللغة والإدخال ← تحويل النص لكلام.");
            } else {
                status.setText("الجهاز مش بيعلن أصواته، فهيستخدم الصوت العربي الافتراضي.");
            }
            return;
        }
        String what = Voices.label(best);
        String sel = Voices.chosen(this);
        if (Voices.males(probe).isEmpty()) {
            status.setText("مفيش صوت مذكر متسطّب، فهينطق بالصوت المتاح: " + what + ".");
            return;
        }
        if (sel.length() > 0 && sel.equals(Voices.nameOf(best))) {
            status.setText("هينطق بالصوت المختار: " + what + ".");
        } else if (sel.length() > 0) {
            status.setText("الصوت اللي اخترتيه مش متاح، فبنستخدم: " + what + ".");
        } else {
            status.setText("هينطق تلقائيًا بـ: " + what + ".");
        }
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
