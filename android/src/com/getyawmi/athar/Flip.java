package com.getyawmi.athar;

// قرار «الموبايل على وشه» من قراءة حساس التسارع.
// الموبايل على وشه: الجاذبية على المحور z بالسالب، والمحورين التانيين قريبين من الصفر.
public final class Flip {

    static final float DOWN = -8.5f;
    static final float FLAT = 3.5f;

    private Flip() { }

    public static boolean isFaceDown(float x, float y, float z) {
        return z < DOWN && Math.abs(x) < FLAT && Math.abs(y) < FLAT;
    }
}
