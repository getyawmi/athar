package com.getyawmi.athar;

// مواقيت الصلاة: نفس معادلات prayer.js في الموقع، محسوبة على الجهاز.
// الطريقة: مواضع الشمس (الميل والانحراف) ثم تحويل الزوايا إلى ساعات محلية.
public final class PrayerTimes {

    // ترتيب الأوقات المستخدم في كل التطبيق: الفجر، الظهر، العصر، المغرب، العشاء
    public static final String[] KEYS = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
    public static final String[] NAMES = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"};

    private static double sin(double x) { return Math.sin(Math.toRadians(x)); }
    private static double cos(double x) { return Math.cos(Math.toRadians(x)); }
    private static double tan(double x) { return Math.tan(Math.toRadians(x)); }
    private static double asin(double x) { return Math.toDegrees(Math.asin(x)); }
    private static double acos(double x) { return Math.toDegrees(Math.acos(x)); }
    private static double atan2(double y, double x) { return Math.toDegrees(Math.atan2(y, x)); }
    private static double acot(double x) { return Math.toDegrees(Math.atan(1.0 / x)); }

    private PrayerTimes() { }

    // زوايا الفجر والعشاء لكل طريقة؛ العشاء -1 معناها "بعد المغرب بتسعين دقيقة".
    static double[] methodAngles(String id) {
        if ("mwl".equals(id)) return new double[]{18.0, 17.0};
        if ("igbd".equals(id)) return new double[]{18.0, 17.0};
        if ("diyanet".equals(id)) return new double[]{18.0, 17.0};
        if ("makkah".equals(id)) return new double[]{18.5, -1.0};
        if ("karachi".equals(id)) return new double[]{18.0, 18.0};
        if ("isna".equals(id)) return new double[]{15.0, 15.0};
        if ("dubai".equals(id)) return new double[]{18.2, 18.2};
        return new double[]{19.5, 17.5}; // الهيئة المصرية العامة للمساحة
    }

    static double julian(int y, int m, int day) {
        if (m <= 2) { y -= 1; m += 12; }
        double a = Math.floor(y / 100.0);
        double b = 2 - a + Math.floor(a / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
    }

    // يرجع {decl, eqt}
    static double[] sunPosition(double jd) {
        double d = jd - 2451545.0;
        double g = 357.529 + 0.98560028 * d;
        double q = 280.459 + 0.98564736 * d;
        double l = q + 1.915 * sin(g) + 0.020 * sin(2 * g);
        double e = 23.439 - 0.00000036 * d;
        double ra = atan2(cos(e) * sin(l), cos(l)) / 15.0;
        double decl = asin(sin(e) * sin(l));
        double eqt = q / 15.0 - ra;
        eqt = ((eqt + 12) % 24 + 24) % 24 - 12;
        return new double[]{decl, eqt};
    }

    static double hourAngle(double angle, double lat, double decl) {
        double c = (-sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
        if (c > 1 || c < -1) return Double.NaN;
        return acos(c) / 15.0;
    }

    // ساعات اليوم الخمس [الفجر، الظهر، العصر، المغرب، العشاء] بحسب خط العرض والطول والمنطقة الزمنية.
    public static double[] hours(int y, int m, int day, double lat, double lng, double tz, String method) {
        // قرار ديانت: فوق خط ٦٢ تُستعمل مواقيت خط ٦٢.
        if ("diyanet".equals(method) && Math.abs(lat) > 62) lat = lat > 0 ? 62 : -62;
        double[] ang = methodAngles(method);
        double jd = julian(y, m, day);
        double[] sp = sunPosition(jd);
        double decl = sp[0];
        double eqt = sp[1];
        double dhuhr = 12 + tz - lng / 15.0 - eqt;
        double asrAngle = -acot(1.0 + tan(Math.abs(lat - decl)));
        double horizon = hourAngle(0.833, lat, decl);
        double haFajr = hourAngle(ang[0], lat, decl);
        double haAsr = hourAngle(asrAngle, lat, decl);
        double haIsha = ang[1] < 0 ? Double.NaN : hourAngle(ang[1], lat, decl);
        double[] out = new double[5];
        out[0] = Double.isNaN(haFajr) ? Double.NaN : dhuhr - haFajr;
        out[1] = dhuhr;
        out[2] = Double.isNaN(haAsr) ? Double.NaN : dhuhr + haAsr;
        out[3] = Double.isNaN(horizon) ? Double.NaN : dhuhr + horizon;
        if (ang[1] < 0) out[4] = Double.isNaN(horizon) ? Double.NaN : dhuhr + horizon + 1.5;
        else out[4] = Double.isNaN(haIsha) ? Double.NaN : dhuhr + haIsha;
        if ("diyanet".equals(method)) diyanetHighLat(out, dhuhr - horizon);
        return out;
    }

    // قاعدة خطوط العرض العالية عند ديانت: قرار هيئة الشؤون الدينية العليا رقم ٦١ بتاريخ ١٠ يونيو ٢٠٠٩.
    // العشاء ثلث الليل الشرعي وبحد أقصى ساعة وعشرين بعد المغرب، والإمساك = الشروق ناقص (مدة المغرب-العشاء + ١٠ دقايق).
    private static void diyanetHighLat(double[] out, double sunrise) {
        double maghrib = out[3];
        if (Double.isNaN(maghrib) || Double.isNaN(sunrise)) return;
        boolean needIsha = Double.isNaN(out[4]);
        boolean needFajr = Double.isNaN(out[0]);
        if (!needIsha && !needFajr) return;
        double cap = 80.0 / 60.0, ten = 10.0 / 60.0;
        double isha = needIsha ? 0 : out[4];
        double fajr = needFajr ? 0 : out[0];
        double interval = needIsha ? cap : (isha - maghrib);
        for (int k = 0; k < 3; k++) {
            double imsak = needFajr ? (sunrise - (interval + ten)) : fajr;
            double night = (imsak + 24.0) - maghrib;
            double ishaIv = Math.min(night / 3.0, cap);
            if (needIsha) isha = maghrib + ishaIv;
            if (needFajr) fajr = sunrise - ((isha - maghrib) + ten);
            interval = isha - maghrib;
        }
        out[0] = fajr;
        out[4] = isha;
    }
}
