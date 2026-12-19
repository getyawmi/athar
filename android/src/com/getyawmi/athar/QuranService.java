package com.getyawmi.athar;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

// تشغيل التلاوة في خدمة أمامية: بيفضل شغال والشاشة مقفولة والتطبيق في الخلفية،
// وله إشعار فيه تشغيل/وقف وأزرار السماعة والبلوتوث، وبيبلّغ الصفحة بحالته.
public class QuranService extends Service {

    public static final String ACTION_PLAY = "com.getyawmi.athar.QURAN_PLAY";
    public static final String ACTION_PAUSE = "com.getyawmi.athar.QURAN_PAUSE";
    public static final String ACTION_RESUME = "com.getyawmi.athar.QURAN_RESUME";
    public static final String ACTION_TOGGLE = "com.getyawmi.athar.QURAN_TOGGLE";
    public static final String ACTION_STOP = "com.getyawmi.athar.QURAN_STOP";
    public static final String EXTRA_URL = "quran_url";

    static final String CHANNEL = "quran_playback";
    static final int NOTIF_ID = 3;
    // لو السورة خلصت وما جاش طلب للآية اللي بعدها، بنقفل الخدمة بعد المهلة دي
    static final long IDLE_AFTER_END_MS = 30000L;

    public interface Listener { void onQuranEvent(String kind); }

    private static Listener listener;
    private static volatile boolean playing = false;
    private static volatile String currentUrl = "";

    private MediaPlayer player;
    private MediaSession session;
    private AudioManager audio;
    private AudioFocusRequest focusRequest;
    private PowerManager.WakeLock lock;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String url = "";
    private boolean pausedByFocus = false;
    // حارس التعليق: لو الصوت مش بيتقدّم (نت قطع في نص الآية) بنبلّغ الصفحة تجرّب تاني
    private long lastPos = -1L;
    private int stalled = 0;
    private final Runnable watchdog = new Runnable() {
        @Override public void run() {
            if (!playing || player == null) return;
            long pos = -1L;
            try { pos = player.getCurrentPosition(); } catch (Exception ignored) { }
            if (pos > 0 && pos == lastPos) stalled++;
            else { stalled = 0; lastPos = pos; }
            if (stalled >= 4) { fail(); return; }
            handler.postDelayed(this, 5000L);
        }
    };

    public static void setListener(Listener l) { listener = l; }

    public static boolean isPlaying() { return playing; }

    public static String currentUrl() { return currentUrl; }

    // "playing" / "paused" / "" — بتتقرا من الصفحة عند الفتح عشان تعرف الحالة
    public static String state(Context c) {
        if (playing) return "playing";
        String last = AdhanScheduler.prefs(c).getString("quran_url", "");
        return last == null || last.length() == 0 ? "" : "paused";
    }

    private static void emit(String kind) {
        final Listener l = listener;
        if (l == null) return;
        try { l.onQuranEvent(kind); } catch (Exception ignored) { }
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        if (action == null) { stopIfIdle(); return START_NOT_STICKY; }
        if (ACTION_STOP.equals(action)) { stopAll(); return START_NOT_STICKY; }
        if (ACTION_PAUSE.equals(action)) { pause(true); return START_STICKY; }
        if (ACTION_TOGGLE.equals(action)) {
            if (playing) pause(true); else resume();
            return START_STICKY;
        }
        if (ACTION_RESUME.equals(action)) { resume(); return START_STICKY; }
        if (ACTION_PLAY.equals(action)) {
            String u = intent.getStringExtra(EXTRA_URL);
            if (u == null) u = "";
            play(u);
            return START_STICKY;
        }
        stopIfIdle();
        return START_NOT_STICKY;
    }

    private void play(String newUrl) {
        url = newUrl;
        currentUrl = newUrl;
        AdhanScheduler.prefs(this).edit().putString("quran_url", newUrl).putBoolean("quran_playing", true).apply();
        startForegroundNow();
        releasePlayer();
        handler.removeCallbacksAndMessages(null);
        if (newUrl.length() == 0) { stopAll(); return; }
        requestFocus();
        MediaPlayer mp = new MediaPlayer();
        player = mp;
        try {
            mp.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build());
            mp.setDataSource(newUrl);
            mp.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                @Override public void onPrepared(MediaPlayer p) {
                    try { p.start(); } catch (Exception e) { fail(); return; }
                    playing = true;
                    lastPos = -1L; stalled = 0;
                    acquireLock();
                    updateNotification();
                    updateSession(true);
                    emit("play");
                    handler.removeCallbacks(watchdog);
                    handler.postDelayed(watchdog, 5000L);
                }
            });
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override public void onCompletion(MediaPlayer p) {
                    playing = false;
                    AdhanScheduler.prefs(QuranService.this).edit().putBoolean("quran_playing", false).apply();
                    updateNotification();
                    updateSession(false);
                    // الصفحة هي اللي بتقرر: آية بعدها، تكرار، أو خلاص
                    emit("ended");
                    handler.postDelayed(new Runnable() {
                        @Override public void run() { stopIfIdle(); }
                    }, IDLE_AFTER_END_MS);
                }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override public boolean onError(MediaPlayer p, int what, int extra) {
                    fail();
                    return true;
                }
            });
            mp.prepareAsync();
        } catch (Exception e) {
            fail();
        }
    }

    private void fail() {
        handler.removeCallbacks(watchdog);
        playing = false;
        AdhanScheduler.prefs(this).edit().putBoolean("quran_playing", false).apply();
        emit("error");
        stopAll();
    }

    private void pause(boolean tellPage) {
        if (player == null) { stopAll(); return; }
        handler.removeCallbacksAndMessages(null);
        if (player != null) {
            try { if (player.isPlaying()) player.pause(); } catch (Exception ignored) { }
        }
        playing = false;
        AdhanScheduler.prefs(this).edit().putBoolean("quran_playing", false).apply();
        updateNotification();
        updateSession(false);
        if (tellPage) emit("pause");
        releaseLock();
    }

    private void resume() {
        if (player == null) {
            if (url.length() > 0) play(url);
            return;
        }
        requestFocus();
        try { player.start(); } catch (Exception e) { fail(); return; }
        playing = true;
        lastPos = -1L; stalled = 0;
        AdhanScheduler.prefs(this).edit().putBoolean("quran_playing", true).apply();
        acquireLock();
        updateNotification();
        updateSession(true);
        emit("play");
        handler.removeCallbacks(watchdog);
        handler.postDelayed(watchdog, 5000L);
    }

    private void stopAll() {
        handler.removeCallbacksAndMessages(null);
        playing = false;
        AdhanScheduler.prefs(this).edit().putBoolean("quran_playing", false).apply();
        releasePlayer();
        releaseLock();
        abandonFocus();
        updateSession(false);
        if (session != null) {
            try { session.setActive(false); } catch (Exception ignored) { }
        }
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        else stopForeground(true);
        stopSelf();
    }

    private void stopIfIdle() {
        if (!playing) stopAll();
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.reset(); } catch (Exception ignored) { }
            try { player.release(); } catch (Exception ignored) { }
            player = null;
        }
    }

    // ---------- الخدمة الأمامية والإشعار ----------

    private void startForegroundNow() {
        ensureChannel();
        ensureSession();
        Notification n = buildNotification();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
    }

    private void ensureChannel() {
        NotificationManager m = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (m == null) return;
        if (Build.VERSION.SDK_INT >= 26 && m.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "تشغيل التلاوة", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            ch.setSound(null, null);
            ch.enableVibration(false);
            m.createNotificationChannel(ch);
        }
    }

    private PendingIntent action(String a, int code) {
        Intent i = new Intent(this, QuranService.class);
        i.setAction(a);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, code, i, flags);
    }

    private Notification buildNotification() {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pflags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pflags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent content = PendingIntent.getActivity(this, 10, open, pflags);

        String title = Quran.suraTitle(this, url);
        String sub = Quran.subtitle(this, url);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(sub)
                .setContentIntent(content)
                .setOngoing(playing)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setDeleteIntent(action(ACTION_STOP, 11))
                .addAction(new Notification.Action.Builder(R.drawable.ic_stat, playing ? "إيقاف مؤقت" : "تشغيل",
                        action(ACTION_TOGGLE, 13)).build())
                .addAction(new Notification.Action.Builder(R.drawable.ic_stat, "إيقاف", action(ACTION_STOP, 14)).build());
        if (Build.VERSION.SDK_INT >= 21 && session != null) {
            b.setStyle(new Notification.MediaStyle()
                    .setMediaSession(session.getSessionToken())
                    .setShowActionsInCompactView(0, 1));
        }
        return b.build();
    }

    private void updateNotification() {
        try {
            NotificationManager m = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (m != null) m.notify(NOTIF_ID, buildNotification());
        } catch (Exception ignored) { }
    }

    // ---------- MediaSession: أزرار السماعة والبلوتوث وشاشة القفل ----------

    private void ensureSession() {
        if (session != null) return;
        session = new MediaSession(this, "athar-quran");
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { resume(); }
            @Override public void onPause() { pause(true); }
            @Override public void onStop() { stopAll(); }
        });
        session.setActive(true);
    }

    private void updateSession(boolean isPlaying) {
        if (session == null) return;
        try {
            MediaMetadata.Builder md = new MediaMetadata.Builder()
                    .putString(MediaMetadata.METADATA_KEY_TITLE, Quran.suraTitle(this, url))
                    .putString(MediaMetadata.METADATA_KEY_ARTIST, Quran.reciterName(url));
            session.setMetadata(md.build());
            long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                    | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP;
            PlaybackState.Builder st = new PlaybackState.Builder()
                    .setActions(actions)
                    .setState(isPlaying ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED,
                            player == null ? 0 : safePos(), isPlaying ? 1f : 0f);
            session.setPlaybackState(st.build());
        } catch (Exception ignored) { }
    }

    private long safePos() {
        try { return player.getCurrentPosition(); } catch (Exception e) { return 0; }
    }

    // ---------- صوت وخيط التشغيل ----------

    private void requestFocus() {
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (audio == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                AudioFocusRequest req = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                                .build())
                        .setOnAudioFocusChangeListener(new AudioManager.OnAudioFocusChangeListener() {
                            @Override public void onAudioFocusChange(int change) {
                                if (change == AudioManager.AUDIOFOCUS_LOSS) {
                                    pausedByFocus = true;
                                    pause(true);
                                } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                                    pausedByFocus = true;
                                    pause(true);
                                }
                            }
                        })
                        .build();
                focusRequest = req;
                audio.requestAudioFocus(req);
            } else {
                audio.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
            }
        } catch (Exception ignored) { }
    }

    private void abandonFocus() {
        if (audio == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26 && focusRequest != null) audio.abandonAudioFocusRequest(focusRequest);
            else audio.abandonAudioFocus(null);
        } catch (Exception ignored) { }
        focusRequest = null;
    }

    private void acquireLock() {
        if (lock != null && lock.isHeld()) return;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm == null) return;
        lock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "athar:quran");
        lock.setReferenceCounted(false);
        lock.acquire(60L * 60L * 1000L);
    }

    private void releaseLock() {
        if (lock != null && lock.isHeld()) {
            try { lock.release(); } catch (Exception ignored) { }
        }
        lock = null;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // التطبيق اتقفل من قايمة التطبيقات: لو لسه بيشغّل تلاوة، نكمّل (ده المطلوب)
        if (!playing) stopAll();
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        releasePlayer();
        releaseLock();
        abandonFocus();
        if (session != null) {
            try { session.setActive(false); } catch (Exception ignored) { }
            try { session.release(); } catch (Exception ignored) { }
            session = null;
        }
        playing = false;
        super.onDestroy();
    }
}
