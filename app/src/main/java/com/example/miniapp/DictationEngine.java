package com.example.miniapp;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import androidx.core.content.ContextCompat;

import java.util.ArrayList;
import java.util.Locale;

/**
 * Motor de dictado CONTINUO sobre el SpeechRecognizer de Android.
 *
 * El problema del reconocedor nativo es que Android cierra la sesión en la
 * primera pausa. Esta clase lo relanza automáticamente, acumulando todo lo
 * dictado en varios tramos, de modo que una pausa de unos segundos NO corta
 * la grabación.
 *
 * También distingue las pausas normales (ERROR_NO_MATCH / ERROR_SPEECH_TIMEOUT)
 * de los errores reales, y solo avisa al usuario de estos últimos.
 *
 * Uso típico:
 * <pre>
 *   DictationEngine engine = new DictationEngine(context, new DictationEngine.Listener() {
 *       public void onPartial(String accumulated) { ... }   // mientras habla
 *       public void onSentence(String accumulated) { ... }  // al cerrar un tramo
 *       public void onState(int state, String message) { ... }
 *   });
 *   engine.start();   // ▶
 *   engine.pause();   // ⏸
 *   engine.stop();    // detener y limpiar
 *   String texto = engine.text();
 * </pre>
 */
public class DictationEngine {

    /* ------------------------------- Estados ------------------------------- */
    public static final int STATE_IDLE = 0;
    public static final int STATE_LISTENING = 1;
    public static final int STATE_PAUSED = 2;
    public static final int STATE_PROCESSING = 3;
    public static final int STATE_ERROR = 4;

    /** Silencio tolerado antes de considerar que terminó una frase (ms). */
    private static final long SILENCE_MS = 4000L;
    /** Espera antes de relanzar el reconocedor tras una pausa (ms). */
    private static final long RESTART_DELAY_MS = 300L;

    public interface Listener {
        /** Texto parcial (lo acumulado + lo que va reconociendo ahora). */
        void onPartial(String accumulated);

        /** Se cerró un tramo: lo acumulado completo hasta el momento. */
        void onSentence(String accumulated);

        /** Cambio de estado para pintar el HUD. */
        void onState(int state, String message);
    }

    private final Context context;
    private final Listener listener;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final StringBuilder accumulated = new StringBuilder();

    private SpeechRecognizer recognizer;
    private boolean running = false;

    public DictationEngine(Context context, Listener listener) {
        this.context = context.getApplicationContext();
        this.listener = listener;
    }

    /* ------------------------------ Consultas ------------------------------ */

    /** ¿El dispositivo tiene reconocimiento de voz? */
    public static boolean isAvailable(Context ctx) {
        return SpeechRecognizer.isRecognitionAvailable(ctx);
    }

    /** ¿Tenemos permiso de micrófono? */
    public static boolean hasPermission(Context ctx) {
        return ContextCompat.checkSelfPermission(ctx, android.Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED;
    }

    /** Todo lo dictado hasta ahora. */
    public String text() {
        return accumulated.toString().trim();
    }

    /** ¿Está escuchando en este momento? */
    public boolean isListening() {
        return running;
    }

    /** ¿Hay algo dictado? */
    public boolean hasText() {
        return accumulated.length() > 0;
    }

    /* -------------------------------- Control ------------------------------ */

    /** ▶ Empieza a escuchar (o continúa donde quedó). */
    public void start() {
        if (running) return;
        if (!isAvailable(context)) {
            emit(STATE_ERROR, "Este teléfono no tiene reconocimiento de voz");
            return;
        }
        if (!hasPermission(context)) {
            emit(STATE_ERROR, "Falta el permiso de micrófono");
            return;
        }
        running = true;
        emit(STATE_LISTENING, "Conectando el micrófono…");
        launch();
    }

    /** ⏸ Deja de escuchar sin perder lo dictado. */
    public void pause() {
        if (!running) return;
        running = false;
        main.removeCallbacksAndMessages(null);
        releaseRecognizer();
        emit(STATE_PAUSED, "En pausa · lo dicho se conserva");
    }

    /** ⏹ Detiene y libera recursos (no borra el texto). */
    public void stop() {
        running = false;
        main.removeCallbacksAndMessages(null);
        releaseRecognizer();
        emit(STATE_IDLE, "Detenido");
    }

    /** Limpia el texto acumulado. */
    public void clear() {
        accumulated.setLength(0);
    }

    /** Detiene y olvida todo. */
    public void reset() {
        stop();
        clear();
    }

    /* -------------------------------- Interno ------------------------------ */

    private void launch() {
        if (!running) return;
        releaseRecognizer();

        recognizer = SpeechRecognizer.createSpeechRecognizer(context);
        recognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle b) {
                emit(STATE_LISTENING, "🔴 Escuchando… habla con calma");
            }
            @Override public void onBeginningOfSpeech() {}
            @Override public void onRmsChanged(float r) {}
            @Override public void onBufferReceived(byte[] b) {}
            @Override public void onEndOfSpeech() {
                emit(STATE_PROCESSING, "⏳ Procesando…");
            }
            @Override public void onError(int e) {
                if (!running) return;
                // 6 = SPEECH_TIMEOUT y 7 = NO_MATCH son PAUSAS normales, no errores.
                if (e == SpeechRecognizer.ERROR_NO_MATCH
                        || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                    emit(STATE_LISTENING, "⏸ Pausa · sigo escuchando…");
                } else if (e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) {
                    emit(STATE_LISTENING, "El micrófono está ocupado · reintentando…");
                } else {
                    emit(STATE_LISTENING, "⚠️ Reintentando… (" + e + ")");
                }
                // Relanza solo: así una pausa NO termina el dictado.
                scheduleRestart();
            }
            @Override public void onResults(Bundle b) {
                ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty()) {
                    String trozo = r.get(0).trim();
                    if (!trozo.isEmpty()) {
                        if (accumulated.length() > 0) accumulated.append(", ");
                        accumulated.append(trozo);
                        emit(STATE_LISTENING, accumulated.toString());
                    }
                }
                // Sigue escuchando: el usuario decide cuándo parar.
                scheduleRestart();
            }
            @Override public void onPartialResults(Bundle b) {
                ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty()) {
                    String parcial = r.get(0).trim();
                    if (parcial.isEmpty()) return;
                    String base = accumulated.length() > 0 ? accumulated + " " : "";
                    emit(STATE_LISTENING, base + parcial);
                }
            }
            @Override public void onEvent(int t, Bundle b) {}
        });

        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-PE");
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "es-PE");
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        // Tolerancia alta al silencio: no corta si dejas de hablar unos segundos.
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, SILENCE_MS);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, SILENCE_MS);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        try {
            recognizer.startListening(i);
        } catch (Exception ignored) {
            scheduleRestart();
        }
    }

    private void scheduleRestart() {
        if (!running) return;
        main.postDelayed(() -> {
            if (running) launch();
        }, RESTART_DELAY_MS);
    }

    private void releaseRecognizer() {
        if (recognizer != null) {
            try { recognizer.cancel(); } catch (Exception ignored) {}
            try { recognizer.destroy(); } catch (Exception ignored) {}
            recognizer = null;
        }
    }

    private void emit(int state, String message) {
        if (listener == null) return;
        if (state == STATE_PAUSED || state == STATE_IDLE) {
            listener.onSentence(accumulated.toString().trim());
        } else {
            listener.onPartial(accumulated.toString().trim().isEmpty()
                    ? message : accumulated.toString().trim());
        }
        listener.onState(state, message);
    }

    /** Formatea un texto dictado a nombre de producto (primera letra en mayúscula). */
    public static String capitalize(String s) {
        if (s == null || s.isEmpty()) return "";
        StringBuilder sb = new StringBuilder();
        for (String w : s.split(" ")) {
            if (w.isEmpty()) continue;
            sb.append(Character.toUpperCase(w.charAt(0)));
            if (w.length() > 1) sb.append(w.substring(1));
            sb.append(" ");
        }
        return sb.toString().trim();
    }

    /** Normaliza a minúsculas con locale peruano. */
    public static String lower(String s) {
        return s == null ? "" : s.toLowerCase(new Locale("es", "PE")).trim();
    }
}
