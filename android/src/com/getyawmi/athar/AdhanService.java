package com.getyawmi.athar;

import android.app.Notification;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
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
        Notification n = Notify.playing(this, slot);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
        play(adhan);
        return START_NOT_STICKY;
    }

    private int rawFor(String adhan) {
        if ("aqib".equals(adhan)) return R.raw.adhan_aqib;
        if ("commons".equals(adhan)) return R.raw.adhan_commons;
        if ("azan".equals(adhan)) return R.raw.adhan_azan;
        if ("madinah".equals(adhan)) return R.raw.adhan_madinah;
        return R.raw.adhan_cc0;
    }

    private void play(String adhan) {
        releasePlayer();
        AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
        try {
            player = MediaPlayer.create(this, rawFor(adhan), attrs, AudioManager.AUDIO_SESSION_ID_GENERATE);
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
                    Speech.say(AdhanService.this, Speech.DUA, "دعاء بعد الأذان", "prayer");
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
        }
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) { }
            try { player.release(); } catch (Exception ignored) { }
            player = null;
        }
    }

    private void finish() {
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
        releasePlayer();
        if (lock != null && lock.isHeld()) {
            try { lock.release(); } catch (Exception ignored) { }
        }
        lock = null;
        super.onDestroy();
    }
}
