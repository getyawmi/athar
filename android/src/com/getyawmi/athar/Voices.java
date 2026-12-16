package com.getyawmi.athar;

import android.content.Context;
import android.content.SharedPreferences;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

// أصوات التنبيهات: بنختار من أصوات الجهاز العربية، والافتراضي صوت مذكر لو الجهاز فيه واحد.
public final class Voices {

    // اسم الصوت المختار زي ما المحرّك بيسميه. فاضي = تلقائي (أفضل صوت عربي متاح).
    public static final String KEY_VOICE = "tts_voice";

    // أسماء شائعة عند محرّكات النطق بتدل على النوع. المؤنث بيتفحص الأول لأن female فيها male.
    private static final String FEMALE_WORDS =
            "female|woman|girl|أنثى|امرأة|hoda|salma|layla|laila|zeina|amira|fatima|sana|hana|maryam|noura|zariyah|sara|nour";
    private static final String MALE_WORDS =
            "male|man|رجل|ذكر|maged|majed|tariq|hazem|naayf|shakir|hamza|ahmad|ahmed|ali|omar|khalid|fahad|yousef|yusuf|youssef|mohamed|muhammad|mohammad|bassel|adel|amr|shuwaish";

    private Voices() { }

    public static String chosen(Context c) {
        SharedPreferences p = AdhanScheduler.prefs(c);
        String v = p.getString(KEY_VOICE, "");
        return v == null ? "" : v;
    }

    public static void setChosen(Context c, String name) {
        AdhanScheduler.prefs(c).edit().putString(KEY_VOICE, name == null ? "" : name).apply();
    }

    // كل الأصوات العربية اللي المحرّك بيعلنها، الأعلى رتبة الأول (مذكر ومحلي الأول).
    public static List<Voice> arabic(TextToSpeech tts) {
        List<Voice> out = new ArrayList<Voice>();
        if (tts == null) return out;
        Set<Voice> all;
        try { all = tts.getVoices(); } catch (Exception e) { return out; }
        if (all == null) return out;
        for (Voice v : all) {
            if (v == null) continue;
            Locale l = v.getLocale();
            if (l == null || !"ar".equals(l.getLanguage())) continue;
            out.add(v);
        }
        Collections.sort(out, new Comparator<Voice>() {
            @Override public int compare(Voice a, Voice b) {
                int d = rank(b) - rank(a);
                if (d != 0) return d;
                return nameOf(a).compareToIgnoreCase(nameOf(b));
            }
        });
        return out;
    }

    // الأصوات المذكرة بس — دي اللي بتتعرض في الإعدادات.
    public static List<Voice> males(TextToSpeech tts) {
        List<Voice> out = new ArrayList<Voice>();
        for (Voice v : arabic(tts)) {
            if (isMale(v)) out.add(v);
        }
        return out;
    }

    public static Voice find(TextToSpeech tts, String name) {
        if (name == null || name.length() == 0) return null;
        for (Voice v : arabic(tts)) {
            if (name.equals(v.getName())) return v;
        }
        return null;
    }

    // الصوت اللي هنستخدمه فعلًا: مذكر دايمًا لو الجهاز فيه صوت مذكر، وإلا المتاح بدل ما نسكت.
    public static Voice best(TextToSpeech tts, Context c) {
        List<Voice> ar = arabic(tts);
        if (ar.isEmpty()) return null;
        Voice want = find(tts, chosen(c));
        if (want != null && isMale(want)) return want;
        List<Voice> males = males(tts);
        if (!males.isEmpty()) return males.get(0);
        // مفيش صوت مذكر متسطّب خالص: بنشتغل بالصوت العربي المتاح
        if (want != null) return want;
        return ar.get(0);
    }

    // بيثبّت الصوت على محرّك النطق. بيرجع false لو الجهاز مفيهوش عربي خالص.
    public static boolean apply(TextToSpeech tts, Context c) {
        if (tts == null) return false;
        Voice v = best(tts, c);
        if (v != null) {
            try {
                if (tts.setVoice(v) == TextToSpeech.SUCCESS) return true;
            } catch (Exception ignored) { }
        }
        int ok = tts.setLanguage(new Locale("ar", "EG"));
        if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) {
            ok = tts.setLanguage(new Locale("ar"));
        }
        return !(ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED);
    }

    // 1 مذكر، -1 مؤنث، 0 مش معروف — من خصائص الصوت أو من اسمه.
    public static int gender(Voice v) {
        if (v == null) return 0;
        String name = nameOf(v).toLowerCase(Locale.ROOT);
        Set<String> feats = null;
        try { feats = v.getFeatures(); } catch (Exception ignored) { }
        if (feats != null) {
            for (String s : feats) {
                String f = s == null ? "" : s.toLowerCase(Locale.ROOT);
                if (f.indexOf("female") >= 0 || f.indexOf("أنثى") >= 0 || f.indexOf("gender=f") >= 0) return -1;
                if (f.indexOf("male") >= 0 || f.indexOf("ذكر") >= 0 || f.indexOf("gender=m") >= 0) return 1;
            }
        }
        if (hasWord(name, FEMALE_WORDS)) return -1;
        if (hasWord(name, MALE_WORDS)) return 1;
        // بعض المحرّكات بتحط الجنس كجزء لوحده في الاسم، زي ...-m-... أو ..._f_... أو ...-egm-...
        String[] parts = name.split("[-_.]");
        for (int i = 0; i < parts.length; i++) {
            String part = parts[i];
            if ("m".equals(part) || "man".equals(part)) return 1;
            if ("f".equals(part) || "woman".equals(part)) return -1;
            if (part.length() == 3) {
                if (part.endsWith("m")) return 1;
                if (part.endsWith("f")) return -1;
            }
        }
        return 0;
    }

    // مطابقة كلمة كاملة جوه الاسم، عشان ali ما تتطابقش مع talia
    private static boolean hasWord(String haystack, String words) {
        String[] list = words.split("\\|");
        for (int i = 0; i < list.length; i++) {
            String w = list[i];
            int at = 0;
            while (true) {
                int idx = haystack.indexOf(w, at);
                if (idx < 0) break;
                int end = idx + w.length();
                boolean leftOk = idx == 0 || !Character.isLetter(haystack.charAt(idx - 1));
                boolean rightOk = end >= haystack.length() || !Character.isLetter(haystack.charAt(end));
                if (leftOk && rightOk) return true;
                at = idx + 1;
            }
        }
        return false;
    }

    public static boolean isMale(Voice v) { return gender(v) == 1; }

    public static String nameOf(Voice v) {
        if (v == null) return "";
        String n = v.getName();
        return n == null ? "" : n;
    }

    private static boolean local(Voice v) {
        try { return !v.isNetworkConnectionRequired(); } catch (Exception e) { return true; }
    }

    private static int rank(Voice v) {
        int r = 0;
        if (isMale(v)) r += 2;
        if (local(v)) r += 1;
        return r;
    }

    // اسم مقروء للصوت: النوع + البلد.
    public static String label(Voice v) {
        if (v == null) return "الصوت الافتراضي";
        String kind;
        int g = gender(v);
        if (g == 1) kind = "صوت مذكر";
        else if (g == -1) kind = "صوت مؤنث";
        else kind = "صوت عربي";
        String place = "";
        Locale l = v.getLocale();
        if (l != null) {
            try { place = l.getDisplayCountry(new Locale("ar")); } catch (Exception ignored) { }
            if (place == null || place.length() == 0 || place.equals("غير معروف")) place = "";
        }
        if (place.length() == 0) return kind;
        return kind + " — " + place;
    }
}
