package com.getyawmi.athar;

import android.app.Notification;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

// بينطق التنبيه بالعربي على قناة المنبه، في خدمة أمامية، فبيشتغل والتطبيق مقفول.
// لو الجهاز مفيهوش صوت عربي، بيرجع لإشعار عادي بالنص بدل ما يسكت.
public class VoiceService extends Service {

    public static final String ACTION_SPEAK = "com.getyawmi.athar.SPEAK";
    public static final String ACTION_STOP = "com.getyawmi.athar.STOP_VOICE";
    static final int NOTIF_ID = 2;
    static final long TIMEOUT_MS = 45000L;

    private TextToSpeech tts;
    private MediaPlayer player;
    private MediaSession session;
    private int rawId = 0;
    private int nextRaw = 0;   // تسجيل بيتشغل بعد النطق على طول (ضربة المدفع)
    private boolean chained = false;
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
        rawId = intent.getIntExtra(Speech.EXTRA_RAW, 0);
        nextRaw = intent.getIntExtra(Speech.EXTRA_NEXT_RAW, 0);
        chained = false;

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
        ensureAudible();
        startSession();
        armTimeout(TIMEOUT_MS);
        // لو معانا تسجيل جاهز (زي الدعاء بعد الأذان) بنشغّله، وإلا بننطق بالصوت المختار
        if (rawId != 0) playRaw();
        else start();
        return START_NOT_STICKY;
    }

    // جلسة ميديا محلية على ستريم المنبه: أزرار الصوت بتتحكم في صوت التنبيه، والسماعة بتوقفه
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
            session = new MediaSession(this, "athar-voice");
            session.setPlaybackToLocal(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());
            session.setCallback(new MediaSession.Callback() {
                @Override public void onStop() { finish(false); }
                @Override public void onPause() { finish(false); }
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

    private void armTimeout(long ms) {
        handler.removeCallbacksAndMessages(null);
        handler.postDelayed(new Runnable() {
            @Override public void run() { finish(false); }
        }, ms);
    }

    // تشغيل تسجيل صوتي من أصول التطبيق. لو فشل لأي سبب، بنرجع للنطق الآلي بدل ما التنبيه يسكت.
    private void playRaw() {
        // على ستريم الميديا عشان أزرار الصوت تتحكم في التسجيل الجاهز
        AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build();
        try {
            player = MediaPlayer.create(this, rawId, attrs, AudioManager.AUDIO_SESSION_ID_GENERATE);
        } catch (Exception e) {
            player = null;
        }
        if (player == null) { if (chained) finish(false); else start(); return; }
        int dur = 0;
        try { dur = player.getDuration(); } catch (Exception ignored) { }
        if (dur > 0) armTimeout(dur + 15000L);
        player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override public void onCompletion(MediaPlayer mp) { finish(false); }
        });
        player.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                releasePlayer();
                if (chained) finish(false); else start();
                return true;
            }
        });
        try {
            player.start();
            spoken = true;
        } catch (Exception e) {
            releasePlayer();
            start();
        }
    }

    // بعد النطق: لو فيه تسجيل متسلسل (ضربة المدفع) بنشغّله فورًا، وإلا بنقفل
    private void afterSpeech() {
        if (nextRaw == 0) { finish(false); return; }
        chained = true;
        if (player != null) {
            startBoom();
            return;
        }
        rawId = nextRaw;
        nextRaw = 0;
        playRaw();
    }

    private MediaPlayer preload(int raw) {
        AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
        try {
            return MediaPlayer.create(this, raw, attrs, AudioManager.AUDIO_SESSION_ID_GENERATE);
        } catch (Exception e) {
            return null;
        }
    }

    private void startBoom() {
        final MediaPlayer mp = player;
        nextRaw = 0;
        int dur = 0;
        try { dur = mp.getDuration(); } catch (Exception ignored) { }
        if (dur > 0) armTimeout(dur + 15000L);
        mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override public void onCompletion(MediaPlayer m) { finish(false); }
        });
        mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override public boolean onError(MediaPlayer m, int what, int extra) { finish(false); return true; }
        });
        try { mp.start(); spoken = true; }
        catch (Exception e) { finish(false); }
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) { }
            try { player.release(); } catch (Exception ignored) { }
            player = null;
        }
    }

    private void start() {
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                if (status != TextToSpeech.SUCCESS) { finish(true); return; }
                // على ستريم الميديا عشان أزرار الصوت تتحكم في التنبيه الصوتي
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                try { tts.setAudioAttributes(attrs); } catch (Exception ignored) { }
                // الصوت المختار من إعدادات التنبيهات الصوتية، والافتراضي صوت مذكر عربي لو الجهاز فيه واحد
                if (!Voices.apply(tts, VoiceService.this)) {
                    finish(true); // مفيش صوت عربي على الجهاز
                    return;
                }
                // نجهّز ضربة المدفع قبل النطق، فتبدأ في نفس اللحظة اللي النطق يخلص
                if (nextRaw != 0) player = preload(nextRaw);
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { afterSpeech(); }
                    @Override public void onError(String id) { afterSpeech(); }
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
        stopSession();
        releasePlayer();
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
        stopSession();
        releasePlayer();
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
