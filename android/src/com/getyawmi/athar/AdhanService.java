package com.getyawmi.athar;

import android.app.Notification;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

// بيشغّل صوت الأذان كامل على قناة المنبه: بيشتغل والتطبيق مقفول، وبيمشي مع قواعد عدم الإزعاج.
public class AdhanService extends Service {

    public static final String ACTION_PLAY = "com.getyawmi.athar.PLAY";
    public static final String ACTION_STOP = "com.getyawmi.athar.STOP";
    static final int NOTIF_ID = 1;

    private MediaPlayer player;
    private PowerManager.WakeLock lock;
    private MediaSession session;
    private SensorManager sensors;
    private SensorEventListener flipListener;
    private long faceDownSince = 0;

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        if (ACTION_STOP.equals(action)) {
            finish();
            return START_NOT_STICKY;
        }
        int slot = intent == null ? 0 : intent.getIntExtra("slot", 0);
        String adhan = intent == null ? "cc0" : intent.getStringExtra("adhan");
        // تجربة الأذان بتشغّل التسجيل المختار نفسه (slot صفر معناه الفجر، وله تسجيله الخاص)
        boolean test = intent != null && intent.getBooleanExtra("test", false);
        int playSlot = test ? 1 : slot;
        Notification n = test ? Notify.testPlaying(this) : Notify.playing(this, slot);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
        play(adhan, playSlot);
        return START_NOT_STICKY;
    }

    // الفجر له تسجيل فيه «الصلاة خير من النوم» (من مكتبة IslamHouse)، وباقي الصلوات بالتسجيل المختار
    private int rawFor(String adhan, int slot) {
        if (slot == 0) return R.raw.adhan_fajr;
        if ("aqib".equals(adhan)) return R.raw.adhan_aqib;
        if ("commons".equals(adhan)) return R.raw.adhan_commons;
        if ("azan".equals(adhan)) return R.raw.adhan_azan;
        if ("madinah".equals(adhan)) return R.raw.adhan_madinah;
        return R.raw.adhan_cc0;
    }

    private void play(String adhan, int slot) {
        releasePlayer();
        // على ستريم الميديا: أزرار الصوت في الموبايل بتتحكم فيه فعلًا (فوق وتحت)،
        // والوضع الصامت مش بيكتم الميديا (بيكتم الرنين والتنبيهات بس).
        AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
        try {
            player = MediaPlayer.create(this, rawFor(adhan, slot), attrs, AudioManager.AUDIO_SESSION_ID_GENERATE);
        } catch (Exception e) {
            player = null;
        }
        if (player == null) {
            Notify.adhanFallback(this, 0, adhan);
            finish();
            return;
        }
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) {
            lock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "athar:adhan");
            lock.acquire(15L * 60L * 1000L);
        }
        player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override public void onCompletion(MediaPlayer mp) {
                if (Speech.enabled(AdhanService.this, Speech.KEY_DUA)) {
                    Speech.sayDua(AdhanService.this);
                }
                finish();
            }
        });
        player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override public boolean onError(MediaPlayer mp, int what, int extra) { finish(); return true; }
        });
        try {
            player.start();
        } catch (Exception e) {
            finish();
            return;
        }
        startFlipWatch();
        ensureAudible();
        startSession();
    }

    // جلسة ميديا محلية على ستريم الميديا: أزرار الصوت في الموبايل بتتحكم في صوت الأذان،
    // وأزرار السماعة بتوقف الأذان.
    // لو صوت الميديا على صفر، بنرفعه لمستوى مسموع عشان الأذان ما يطلعش ساكت،
    // وبعد كده أزرار الصوت بترجّعه زي ما هي عايزة.
    private void ensureAudible() {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (am == null) return;
            int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            int now = am.getStreamVolume(AudioManager.STREAM_MUSIC);
            if (now > 0) return;
            int target = Math.max(1, Math.round(max * 0.45f));
            am.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0);
        } catch (Exception ignored) { }
    }

    private void startSession() {
        try {
            session = new MediaSession(this, "athar-adhan");
            session.setPlaybackToLocal(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build());
            session.setCallback(new MediaSession.Callback() {
                @Override public void onStop() { finish(); }
                @Override public void onPause() { finish(); }
            });
            session.setPlaybackState(new PlaybackState.Builder()
                    .setActions(PlaybackState.ACTION_STOP | PlaybackState.ACTION_PAUSE
                            | PlaybackState.ACTION_PLAY_PAUSE)
                    .setState(PlaybackState.STATE_PLAYING, 0, 1f)
                    .build());
            session.setActive(true);
        } catch (Exception ignored) { }
    }

    private void stopSession() {
        if (session != null) {
            try { session.setActive(false); } catch (Exception ignored) { }
            try { session.release(); } catch (Exception ignored) { }
            session = null;
        }
    }

    // الموبايل على وشه = الجاذبية على المحور z بالسالب، والمحورين التانيين قريبين من الصفر.
    // بنستنى حوالي نص ثانية عشان ما يتقفلش من رجّة عابرة.
    private void startFlipWatch() {
        if (!AdhanScheduler.prefs(this).getBoolean("flip_silence", true)) return;
        try {
            sensors = (SensorManager) getSystemService(SENSOR_SERVICE);
            if (sensors == null) return;
            Sensor accel = sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            if (accel == null) return;
            flipListener = new SensorEventListener() {
                @Override public void onSensorChanged(SensorEvent e) {
                    if (e == null || e.values == null || e.values.length < 3) return;
                    boolean faceDown = Flip.isFaceDown(e.values[0], e.values[1], e.values[2]);
                    if (!faceDown) { faceDownSince = 0; return; }
                    if (faceDownSince == 0) { faceDownSince = System.currentTimeMillis(); return; }
                    if (System.currentTimeMillis() - faceDownSince > 450) {
                        stopFlipWatch();
                        finish();
                    }
                }
                @Override public void onAccuracyChanged(Sensor s, int a) { }
            };
            sensors.registerListener(flipListener, accel, SensorManager.SENSOR_DELAY_NORMAL);
        } catch (Exception ignored) { }
    }

    private void stopFlipWatch() {
        if (sensors != null && flipListener != null) {
            try { sensors.unregisterListener(flipListener); } catch (Exception ignored) { }
        }
        flipListener = null;
        faceDownSince = 0;
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) { }
            try { player.release(); } catch (Exception ignored) { }
            player = null;
        }
    }

    private void finish() {
        stopSession();
        stopFlipWatch();
        releasePlayer();
        if (lock != null && lock.isHeld()) {
            try { lock.release(); } catch (Exception ignored) { }
        }
        lock = null;
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        else stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        stopSession();
        stopFlipWatch();
        releasePlayer();
        if (lock != null && lock.isHeld()) {
            try { lock.release(); } catch (Exception ignored) { }
        }
        lock = null;
        super.onDestroy();
    }
}
