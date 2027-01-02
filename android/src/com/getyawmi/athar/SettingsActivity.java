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
        // نفس الحكاية: أزرار الصوت على صوت الأذان/التنبيه مش على الرنة
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);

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

        // تنبيه الإقامة: بعد الأذان بكام دقيقة
        final LinearLayout iqamaCard = new LinearLayout(this);
        iqamaCard.setOrientation(LinearLayout.VERTICAL);
        iqamaCard.setBackgroundColor(Color.WHITE);
        iqamaCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams ilp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        ilp.bottomMargin = dp(10);
        iqamaCard.setLayoutParams(ilp);

        LinearLayout iqamaRow = new LinearLayout(this);
        iqamaRow.setOrientation(LinearLayout.HORIZONTAL);
        iqamaRow.setGravity(Gravity.CENTER_VERTICAL);
        iqamaRow.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        final Switch iqamaSwitch = new Switch(this);
        iqamaSwitch.setChecked(p.getBoolean("iqama_on", true));
        iqamaSwitch.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean("iqama_on", checked).apply();
                rescheduleLater();
            }
        });

        TextView iqamaName = new TextView(this);
        iqamaName.setText("تنبيه الإقامة بعد الأذان");
        iqamaName.setTextSize(15);
        iqamaName.setTextColor(0xFF1B2A24);
        iqamaName.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        iqamaName.setPadding(dp(10), 0, 0, 0);

        iqamaRow.addView(iqamaName);
        iqamaRow.addView(iqamaSwitch);
        iqamaCard.addView(iqamaRow);

        TextView iqamaSub = new TextView(this);
        iqamaSub.setText("بعد الأذان بكام دقيقة تحب ننبّهك إن الصلاة قامت؟");
        iqamaSub.setTextSize(12);
        iqamaSub.setTextColor(0xFF5C6B62);
        iqamaSub.setPadding(0, dp(4), 0, dp(6));
        iqamaCard.addView(iqamaSub);

        final LinearLayout chips = new LinearLayout(this);
        chips.setOrientation(LinearLayout.HORIZONTAL);
        chips.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        final int[] minutes = {5, 10, 15, 20, 25, 30};
        final TextView[] chipViews = new TextView[minutes.length];
        int current = Math.max(0, Math.min(60, p.getInt("iqama_mins", 15)));
        for (int i = 0; i < minutes.length; i++) {
            final int mins = minutes[i];
            final TextView chip = new TextView(this);
            chip.setText(Notifies(mins));
            chip.setTextSize(13);
            chip.setPadding(dp(10), dp(6), dp(10), dp(6));
            LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            clp.leftMargin = dp(4);
            clp.rightMargin = dp(4);
            chip.setLayoutParams(clp);
            chipViews[i] = chip;
            chip.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    AdhanScheduler.prefs(SettingsActivity.this).edit().putInt("iqama_mins", mins).apply();
                    paintChips(chipViews, minutes, mins);
                    rescheduleLater();
                }
            });
            chips.addView(chip);
        }
        paintChips(chipViews, minutes, current);
        iqamaCard.addView(chips);

        LinearLayout voiceRow = new LinearLayout(this);
        voiceRow.setOrientation(LinearLayout.HORIZONTAL);
        voiceRow.setGravity(Gravity.CENTER_VERTICAL);
        voiceRow.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        final Switch voiceSwitch = new Switch(this);
        voiceSwitch.setChecked(p.getBoolean("iqama_voice", true));
        voiceSwitch.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean("iqama_voice", checked).apply();
            }
        });

        TextView voiceName = new TextView(this);
        voiceName.setText("صوت «قد قامت الصلاة»");
        voiceName.setTextSize(14);
        voiceName.setTextColor(0xFF1B2A24);
        voiceName.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        voiceName.setPadding(dp(10), dp(6), 0, 0);

        voiceRow.addView(voiceName);
        voiceRow.addView(voiceSwitch);
        iqamaCard.addView(voiceRow);

        Button iqamaTry = new Button(this);
        iqamaTry.setText("جرّب صوت الإقامة");
        iqamaTry.setTextSize(13);
        iqamaTry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                Speech.sayIqama(SettingsActivity.this);
            }
        });
        iqamaCard.addView(iqamaTry);

        root.addView(iqamaCard);

        // سكوت الأذان لما تقلب الموبايل على وشه
        LinearLayout flipCard = new LinearLayout(this);
        flipCard.setOrientation(LinearLayout.VERTICAL);
        flipCard.setBackgroundColor(Color.WHITE);
        flipCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        flp.bottomMargin = dp(10);
        flipCard.setLayoutParams(flp);

        LinearLayout flipRow = new LinearLayout(this);
        flipRow.setOrientation(LinearLayout.HORIZONTAL);
        flipRow.setGravity(Gravity.CENTER_VERTICAL);
        flipRow.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        final Switch flipSwitch = new Switch(this);
        flipSwitch.setChecked(p.getBoolean("flip_silence", true));
        flipSwitch.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean("flip_silence", checked).apply();
            }
        });

        TextView flipName = new TextView(this);
        flipName.setText("اسكت الأذان لما أقلب الموبايل على وشه");
        flipName.setTextSize(15);
        flipName.setTextColor(0xFF1B2A24);
        flipName.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        flipName.setPadding(dp(10), 0, 0, 0);

        flipRow.addView(flipName);
        flipRow.addView(flipSwitch);
        flipCard.addView(flipRow);

        TextView flipSub = new TextView(this);
        flipSub.setText("لو الأذان شغال وقلبتي الموبايل على وشه، الصوت بيسكت لوحده.");
        flipSub.setTextSize(12);
        flipSub.setTextColor(0xFF5C6B62);
        flipSub.setPadding(0, dp(4), 0, 0);
        flipCard.addView(flipSub);
        root.addView(flipCard);

        // مدفع رمضان
        LinearLayout cannonCard = new LinearLayout(this);
        cannonCard.setOrientation(LinearLayout.VERTICAL);
        cannonCard.setBackgroundColor(Color.WHITE);
        cannonCard.setPadding(dp(14), dp(12), dp(14), dp(12));
        LinearLayout.LayoutParams clp2 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        clp2.bottomMargin = dp(10);
        cannonCard.setLayoutParams(clp2);

        LinearLayout cannonRow = new LinearLayout(this);
        cannonRow.setOrientation(LinearLayout.HORIZONTAL);
        cannonRow.setGravity(Gravity.CENTER_VERTICAL);
        cannonRow.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        final Switch cannonSwitch = new Switch(this);
        cannonSwitch.setChecked(p.getBoolean("cannon_on", false));
        cannonSwitch.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean("cannon_on", checked).apply();
                rescheduleLater();
            }
        });

        TextView cannonName = new TextView(this);
        cannonName.setText("مدفع رمضان (إمساك وإفطار)");
        cannonName.setTextSize(15);
        cannonName.setTextColor(0xFF1B2A24);
        cannonName.setLayoutParams(new LinearLayout.LayoutParams(0,
                ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        cannonName.setPadding(dp(10), 0, 0, 0);

        cannonRow.addView(cannonName);
        cannonRow.addView(cannonSwitch);
        cannonCard.addView(cannonRow);

        TextView cannonSub = new TextView(this);
        cannonSub.setText("بيضرب مرة عند الفجر (الإمساك) ومرة عند المغرب (الإفطار)، في رمضان بس، وقبل الأذان بثواني عشان ميتلخبطش مع صوت الأذان.");
        cannonSub.setTextSize(12);
        cannonSub.setTextColor(0xFF5C6B62);
        cannonSub.setPadding(0, dp(4), 0, dp(6));
        cannonCard.addView(cannonSub);

        LinearLayout cannonVoiceRow = new LinearLayout(this);
        cannonVoiceRow.setOrientation(LinearLayout.HORIZONTAL);
        cannonVoiceRow.setGravity(Gravity.CENTER_VERTICAL);
        cannonVoiceRow.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        final Switch cannonVoice = new Switch(this);
        cannonVoice.setChecked(p.getBoolean("cannon_voice", true));
        cannonVoice.setOnCheckedChangeListener(new android.widget.CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(android.widget.CompoundButton b, boolean checked) {
                AdhanScheduler.prefs(SettingsActivity.this).edit().putBoolean("cannon_voice", checked).apply();
            }
        });
        TextView cannonVoiceName = new TextView(this);
        cannonVoiceName.setText("نطق «اضرب» قبل الضربة");
        cannonVoiceName.setTextSize(14);
        cannonVoiceName.setTextColor(0xFF1B2A24);
        cannonVoiceName.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        cannonVoiceName.setPadding(dp(10), 0, 0, 0);
        cannonVoiceRow.addView(cannonVoiceName);
        cannonVoiceRow.addView(cannonVoice);
        cannonCard.addView(cannonVoiceRow);

        LinearLayout cannonBtns = new LinearLayout(this);
        cannonBtns.setOrientation(LinearLayout.HORIZONTAL);
        cannonBtns.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

        Button tryImsak = new Button(this);
        tryImsak.setText("جرّب مدفع الإمساك");
        tryImsak.setTextSize(12);
        tryImsak.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { Speech.sayCannon(SettingsActivity.this, "imsak"); }
        });
        Button tryIftar = new Button(this);
        tryIftar.setText("جرّب مدفع الإفطار");
        tryIftar.setTextSize(12);
        tryIftar.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { Speech.sayCannon(SettingsActivity.this, "iftar"); }
        });
        cannonBtns.addView(tryImsak);
        cannonBtns.addView(tryIftar);
        cannonCard.addView(cannonBtns);

        root.addView(cannonCard);

        TextView note = new TextView(this);
        note.setTextSize(12);
        note.setTextColor(0xFF5C6B62);
        note.setText("الصلاة على النبي بتتنبه ٦ صباحًا و٩ و١٢ و٣ و٦ و٩ مساءً. تنبيه «اقتربت صلاة» بييجي قبل الأذان بخمس دقايق. أذان الفجر بيتشغّل بتسجيل فيه «الصلاة خير من النوم»، وباقي الصلوات بالتسجيل اللي تختاريه. ولو تسجيل ما اشتغلش عندك، التنبيه بيوصل مكتوب.");
        note.setPadding(0, dp(6), 0, 0);
        root.addView(note);

        TextView credit = new TextView(this);
        credit.setTextSize(11);
        credit.setTextColor(0xFF7A857D);
        credit.setText("الدعاء بعد الأذان — قراءة الشيخ سليمان الشويهي، من حصن المسلم الصوتي. المصدر: IslamHouse.com\n" +
                "صوت الإقامة: «Iqama during Ramadan» لـdaSupremo من ويكيميديا كومنز، رخصة CC BY-SA 4.0، بعد معالجة صوتية (رفع الصوت وتوضيح النطق).\n" +
                "أذان الفجر (بالتثويب): من مكتبة «الأذان بأصوات متعددة» — IslamHouse.com\n" +
                "أصوات المدفع: Red Library: Guns Artillery من archive.org، ملكية عامة CC0 1.0.");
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

    private void paintChips(TextView[] chips, int[] minutes, int selected) {
        for (int i = 0; i < chips.length; i++) {
            boolean on = minutes[i] == selected;
            chips[i].setTextColor(on ? 0xFFFFFFFF : 0xFF1B2A24);
            chips[i].setBackgroundColor(on ? 0xFF225046 : 0xFFF1E4C9);
        }
    }

    private static String Notifies(int mins) {
        return Quran.arabic(mins) + " دقيقة";
    }

    // إعادة الجدولة في الخلفية عشان الشاشة ما تتعلّقش
    private void rescheduleLater() {
        final SettingsActivity self = this;
        new Thread(new Runnable() {
            @Override public void run() {
                try { AdhanScheduler.rescheduleAll(self); } catch (Exception ignored) { }
            }
        }).start();
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
