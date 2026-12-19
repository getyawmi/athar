package com.getyawmi.athar;

import android.content.Context;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// بيانات التلاوة: اسم السورة (من ملف تنزيل الموجود جوه التطبيق) واسم القارئ، من رابط everyayah.
public final class Quran {

    // نفس قايمة القرّاء اللي في الموقع، مربوطة بمجلدات everyayah
    private static final String[][] RECITERS = {
            {"Alafasy_128kbps", "مشاري العفاسي"},
            {"Husary_128kbps", "محمود خليل الحصري"},
            {"Minshawy_Murattal_128kbps", "محمد صديق المنشاوي (مرتّل)"},
            {"Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد (مرتّل)"},
            {"Abdurrahmaan_As-Sudais_192kbps", "عبد الرحمن السديس"},
            {"Minshawy_Mujawwad_192kbps", "المنشاوي (مجوّد)"},
            {"Husary_Mujawwad_64kbps", "الحصري (مجوّد)"},
            {"Yasser_Ad-Dussary_128kbps", "ياسر الدوسري"}
    };

    private static final Pattern LINK = Pattern.compile("/data/([^/]+)/(\\d{3})(\\d{3})\\.mp3");

    private static volatile String[] names;

    private Quran() { }

    // اسم السورة من ملف تنزيل: assets/www/assets/tanzil-metadata.xml
    public static String suraName(Context c, int n) {
        String[] list = names;
        if (list == null) {
            list = load(c);
            names = list;
        }
        if (n < 1 || n > list.length) return "";
        return list[n - 1];
    }

    private static String[] load(Context c) {
        String[] out = new String[114];
        InputStream in = null;
        try {
            in = c.getAssets().open("www/assets/tanzil-metadata.xml");
            byte[] buf = new byte[8192];
            StringBuilder sb = new StringBuilder();
            int k;
            while ((k = in.read(buf)) > 0) sb.append(new String(buf, 0, k, "UTF-8"));
            String xml = sb.toString();
            Pattern tag = Pattern.compile("<sura\\s[^>]*>");
            Matcher m = tag.matcher(xml);
            while (m.find()) {
                String t = m.group();
                int idx = attr(t, "index");
                String name = attrText(t, "name");
                if (idx >= 1 && idx <= 114 && name.length() > 0) out[idx - 1] = name;
            }
        } catch (Exception ignored) {
        } finally {
            if (in != null) try { in.close(); } catch (Exception ignored) { }
        }
        return out;
    }

    private static int attr(String tag, String key) {
        try { return Integer.parseInt(attrText(tag, key)); } catch (Exception e) { return 0; }
    }

    private static String attrText(String tag, String key) {
        Matcher m = Pattern.compile(key + "=\"([^\"]*)\"").matcher(tag);
        return m.find() ? m.group(1) : "";
    }

    public static int suraNumber(String url) {
        Matcher m = LINK.matcher(url == null ? "" : url);
        return m.find() ? Integer.parseInt(m.group(2)) : 0;
    }

    public static int ayahNumber(String url) {
        Matcher m = LINK.matcher(url == null ? "" : url);
        return m.find() ? Integer.parseInt(m.group(3)) : 0;
    }

    public static String reciterName(String url) {
        Matcher m = LINK.matcher(url == null ? "" : url);
        if (!m.find()) return "";
        String folder = m.group(1);
        for (int i = 0; i < RECITERS.length; i++) {
            if (RECITERS[i][0].equals(folder)) return RECITERS[i][1];
        }
        return folder.replace('_', ' ');
    }

    // "سورة الكهف" — ولو الرابط مش مفهوم بنرجع نص عام
    public static String suraTitle(Context c, String url) {
        int n = suraNumber(url);
        String name = n > 0 ? suraName(c, n) : "";
        return name.length() > 0 ? "سورة " + name : "تلاوة قرآنية";
    }

    // سطر الإشعار الصغير: "الآية ١٠ · مشاري العفاسي"
    public static String subtitle(Context c, String url) {
        int a = ayahNumber(url);
        String reciter = reciterName(url);
        StringBuilder sb = new StringBuilder();
        if (a > 0) sb.append("الآية ").append(arabic(a));
        if (reciter.length() > 0) {
            if (sb.length() > 0) sb.append(" · ");
            sb.append(reciter);
        }
        if (sb.length() == 0) sb.append("تلاوة");
        return sb.toString();
    }

    // أرقام عربية-هندية زي بقية التطبيق
    public static String arabic(int n) {
        String s = String.valueOf(n);
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch >= '0' && ch <= '9') b.append((char) ('٠' + (ch - '0')));
            else b.append(ch);
        }
        return b.toString();
    }
}
