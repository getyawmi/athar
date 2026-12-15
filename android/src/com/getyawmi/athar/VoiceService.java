package com.getyawmi.athar;

import android.app.Notification;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import java.util.Locale;

// بينطق التنبيه بالعربي على قناة المنبه، في خدمة أمامية، فبيشتغل والتطبيق مقفول.
// لو الجهاز مفيهوش صوت عربي، بيرجع لإشعار عادي بالنص بدل ما يسكت.
public class VoiceService extends Service {

    public static final String ACTION_SPEAK = "com.getyawmi.athar.SPEAK";
    public static final String ACTION_STOP = "com.getyawmi.athar.STOP_VOICE";
    static final int NOTIF_ID = 2;
    static final long TIMEOUT_MS = 45000L;

    private TextToSpeech tts;
    private PowerManager.WakeLock lock;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String text = "", title = "تنبيه من أثر", route = "prayer";
    private boolean spoken = false;

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) { stopSelf(); return START_NOT_STICKY; }
        if (ACTION_STOP.equals(intent.getAction())) { finish(false); return START_NOT_STICKY; }
        text = intent.getStringExtra(Speech.EXTRA_TEXT);
        if (text == null) text = "";
        title = intent.getStringExtra(Speech.EXTRA_TITLE);
        if (title == null) title = "تنبيه من أثر";
        route = intent.getStringExtra(Speech.EXTRA_ROUTE);
        if (route == null) route = "prayer";

        Notification n = Notify.voicePlaying(this, title, text);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) {
            lock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "athar:voice");
            lock.acquire(TIMEOUT_MS + 15000L);
        }
        handler.postDelayed(new Runnable() {
            @Override public void run() { finish(false); }
        }, TIMEOUT_MS);
        start();
        return START_NOT_STICKY;
    }

    private void start() {
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                if (status != TextToSpeech.SUCCESS) { finish(true); return; }
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                try { tts.setAudioAttributes(attrs); } catch (Exception ignored) { }
                int ok = tts.setLanguage(new Locale("ar", "EG"));
                if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ok = tts.setLanguage(new Locale("ar"));
                }
                if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) {
                    finish(true); // مفيش صوت عربي على الجهاز
                    return;
                }
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { finish(false); }
                    @Override public void onError(String id) { finish(false); }
                });
                int said = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "athar-voice");
                if (said != TextToSpeech.SUCCESS) finish(true);
                else spoken = true;
            }
        });
    }

    // fallback=true معناها إن مفيش نطق: بنسيب إشعار بالنص بدل الصوت
    private void finish(boolean fallback) {
        handler.removeCallbacksAndMessages(null);
        if (fallback && !spoken) Notify.voiceFallback(this, title, text, route);
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) { }
            try { tts.shutdown(); } catch (Exception ignored) { }
            tts = null;
        }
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
        handler.removeCallbacksAndMessages(null);
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) { }
            try { tts.shutdown(); } catch (Exception ignored) { }
            tts = null;
        }
        if (lock != null && lock.isHeld()) {
            try { lock.release(); } catch (Exception ignored) { }
        }
        lock = null;
        super.onDestroy();
    }
}
