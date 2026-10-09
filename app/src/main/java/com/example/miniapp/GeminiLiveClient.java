package com.example.miniapp;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.AudioTrack;
import android.media.MediaRecorder;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

import okio.ByteString;

/**
 * Cliente de la <b>Gemini Live API</b> (BidiGenerateContent por WebSocket).
 *
 * Implementa el flujo completo del cookbook oficial:
 *   1. Abre wss://generativelanguage.googleapis.com/ws/
 *      google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent
 *   2. Envía el mensaje "setup" con el modelo real ({@link GeminiConfig#LIVE_MODEL},
 *      p. ej. "models/gemini-3.8-live"), responseModalities=["AUDIO"] y la voz
 *      elegida en speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName.
 *   3. Captura el micrófono en PCM 16 bits · 16 000 Hz · mono y lo manda en
 *      mensajes "realtimeInput" con mimeType "audio/pcm;rate=16000".
 *   4. Recibe el audio del modelo (PCM 16 bits · 24 000 Hz) y lo reproduce,
 *      y también las transcripciones de entrada y salida.
 *
 * Requiere el permiso RECORD_AUDIO (ya está en el manifest).
 * NO usa ThinkingConfig: la doc indica que thinking_level NO se admite en
 * gemini-3.8-live.
 */
public final class GeminiLiveClient {

    /** Muestreo de ENVÍO exigido por la Live API. */
    public static final int SEND_SAMPLE_RATE = 16000;
    /** Muestreo de RECEPCIÓN del audio del modelo. */
    public static final int RECEIVE_SAMPLE_RATE = 24000;

    /** Endpoint oficial de la Live API (v1beta). */
    private static final String WS_URL =
            "wss://generativelanguage.googleapis.com/ws/"
            + "google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";

    /** Instrucción de sistema: la app es un asistente de ferretería. */
    private static final String SYSTEM_INSTRUCTION =
            "Eres el asistente de voz de 'Manos a la Obra', una ferretería en Chiclayo, Perú. "
            + "Hablas en español neutro, cálido y breve (máximo 2 frases por respuesta). "
            + "Ayudas a Don José a registrar ventas, consultar inventario y entender sus reportes. "
            + "Si te dictan una venta, repite el resumen en voz alta para confirmar. "
            + "Usa soles peruanos (S/) y sé directo.";

    /** Callbacks hacia la UI (se invocan en el hilo que llama a runOnUiThread). */
    public interface Listener {
        /** La sesión quedó configurada y lista (llegó setupComplete). */
        void onReady();

        /** Texto que dijo el usuario (transcripción de entrada). */
        void onUserSaid(String text);

        /** Texto que respondió el modelo (transcripción de salida). */
        void onModelSaid(String text);

        /** Estado legible para el HUD (Conectando…, Escuchando…, etc.). */
        void onStatus(String status);

        /** El modelo interrumpió su respuesta (barge-in). */
        void onInterrupted();

        /** Error fatal de la sesión (conexión, setup, etc.). */
        void onError(String message);

        /** La sesión se cerró. */
        void onClosed();
    }

    private final Listener listener;
    private final String apiKey;
    private final String voiceName;

    private OkHttpClient http;
    private WebSocket ws;
    private volatile boolean connected = false;
    private volatile boolean closedByUser = false;
    private volatile boolean setupDone = false;

    /* -------- Audio: captura (mic) y reproducción (PCM 24 kHz) -------- */
    private AudioRecord recorder;
    private AudioTrack player;
    private Thread captureThread;
    private volatile boolean capturing = false;
    /** true mientras el modelo está hablando: pausa el envío para evitar eco. */
    private volatile boolean modelSpeaking = false;
    /** Buffer de reproducción acumulado en bytes. */
    private final Object playLock = new Object();
    private ByteArrayOutputStream playBuffer = new ByteArrayOutputStream();
    private Thread playThread;

    public GeminiLiveClient(String apiKey, String voiceName, Listener listener) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.voiceName = VoiceOption.isValid(voiceName) ? voiceName : VoiceOption.DEFAULT_ID;
        this.listener = listener;
    }

    /* ============================== Ciclo de vida ============================== */

    /** Abre la conexión y arranca la sesión conversacional. */
    public void connect() {
        status("Conectando con Gemini Live…");

        http = new OkHttpClient.Builder()
                .connectTimeout(20, TimeUnit.SECONDS)
                .readTimeout(0, TimeUnit.MILLISECONDS)   // sin timeout: sesión larga
                .writeTimeout(20, TimeUnit.SECONDS)
                .pingInterval(20, TimeUnit.SECONDS)
                .build();

        Request req = new Request.Builder()
                .url(WS_URL)
                // La Live API acepta la clave por query (?key=) y también por header.
                // Usamos el header oficial x-goog-api-key (mismo que el resto de la app).
                .addHeader("x-goog-api-key", apiKey)
                .build();

        AiLog.add("LIVE", "INFO", "Conectando a BidiGenerateContent · modelo "
                + GeminiConfig.LIVE_MODEL + " · voz " + voiceName);

        ws = http.newWebSocket(req, new WebSocketListener() {

            @Override public void onOpen(WebSocket webSocket, Response response) {
                connected = true;
                AiLog.add("LIVE", "OK", "WebSocket abierto (HTTP " + response.code() + "). Enviando setup…");
                sendSetup(webSocket);
            }

            @Override public void onMessage(WebSocket webSocket, String text) {
                handleServerMessage(text);
            }

            @Override public void onMessage(WebSocket webSocket, ByteString bytes) {
                // Algunos servidores envían el JSON como binario.
                handleServerMessage(bytes.utf8());
            }

            @Override public void onFailure(WebSocket webSocket, Throwable t, Response response) {
                connected = false;
                stopAudio();
                String detail = t == null ? "desconocido" : t.getMessage();
                int code = response == null ? -1 : response.code();
                String body = "";
                try {
                    if (response != null && response.body() != null) body = response.body().string();
                } catch (Exception ignored) {}
                AiLog.error("LIVE", "Fallo de WebSocket" + (code > 0 ? " (HTTP " + code + ")" : "")
                        + ": " + detail + (body.isEmpty() ? "" : "\n" + body));
                if (!closedByUser) {
                    listener.onError("No se pudo conectar con la voz en vivo"
                            + (code > 0 ? " (HTTP " + code + ")" : "") + ": " + detail
                            + (body.isEmpty() ? "" : "\n" + body));
                }
                listener.onClosed();
            }

            @Override public void onClosing(WebSocket webSocket, int code, String reason) {
                webSocket.close(1000, null);
            }

            @Override public void onClosed(WebSocket webSocket, int code, String reason) {
                connected = false;
                setupDone = false;
                stopAudio();
                AiLog.add("LIVE", "INFO", "Sesión cerrada (" + code + " " + reason + ")");
                listener.onClosed();
            }
        });
    }

    /** Cierra la sesión y libera el audio. */
    public void close() {
        closedByUser = true;
        stopAudio();
        try { if (ws != null) ws.close(1000, "user closed"); } catch (Exception ignored) {}
        ws = null;
        connected = false;
        setupDone = false;
        try { if (http != null) http.dispatcher().executorService().shutdown(); } catch (Exception ignored) {}
    }

    public boolean isConnected() { return connected && setupDone; }

    /* ================================ Setup =================================== */

    private void sendSetup(WebSocket webSocket) {
        try {
            JSONObject cfg = new JSONObject();
            // El audio es la única modalidad de respuesta soportada por gemini-3.8-live.
            cfg.put("responseModalities", new JSONArray().put("AUDIO"));

            // Voz elegida por el usuario (NO la predefinida del sistema).
            JSONObject prebuilt = new JSONObject().put("voiceName", voiceName);
            JSONObject voiceConfig = new JSONObject().put("prebuiltVoiceConfig", prebuilt);
            JSONObject speechConfig = new JSONObject()
                    .put("voiceConfig", voiceConfig)
                    .put("languageCode", "es-US");   // español neutro (Latinoamérica)
            cfg.put("speechConfig", speechConfig);

            // NO se envía thinkingConfig: no está soportado en gemini-3.8-live.

            JSONObject systemInstruction = new JSONObject()
                    .put("parts", new JSONArray().put(new JSONObject().put("text", SYSTEM_INSTRUCTION)));

            JSONObject setup = new JSONObject();
            setup.put("model", "models/" + GeminiConfig.LIVE_MODEL);
            setup.put("generationConfig", cfg);
            setup.put("systemInstruction", systemInstruction);
            // Transcripciones: permiten mostrar en pantalla lo que se dice y se responde.
            setup.put("inputAudioTranscription", new JSONObject().put("languageCodes",
                    new JSONArray().put("es-US")));
            setup.put("outputAudioTranscription", new JSONObject());

            JSONObject msg = new JSONObject().put("setup", setup);
            boolean ok = webSocket.send(msg.toString());
            AiLog.add("LIVE", ok ? "OK" : "ERROR", "Setup enviado: " + truncate(msg.toString(), 800));
        } catch (Exception e) {
            AiLog.error("LIVE", "No se pudo armar el setup: " + e.getMessage());
            listener.onError("No pude configurar la sesión de voz: " + e.getMessage());
        }
    }

    /* ========================= Procesar el servidor ========================== */

    private void handleServerMessage(String raw) {
        try {
            JSONObject msg = new JSONObject(raw);

            if (msg.has("setupComplete")) {
                setupDone = true;
                AiLog.add("LIVE", "OK", "setupComplete: sesión lista. Voz " + voiceName
                        + ", modelo " + GeminiConfig.LIVE_MODEL);
                listener.onReady();
                status("Escuchando… habla con naturalidad");
                startAudio();
                return;
            }

            JSONObject sc = msg.optJSONObject("serverContent");
            if (sc != null) {
                // Transcripción de lo que dice el usuario.
                JSONObject inT = sc.optJSONObject("inputTranscription");
                if (inT != null && inT.has("text")) listener.onUserSaid(inT.getString("text"));

                // Transcripción de lo que responde el modelo.
                JSONObject outT = sc.optJSONObject("outputTranscription");
                if (outT != null && outT.has("text")) listener.onModelSaid(outT.getString("text"));

                if (sc.optBoolean("interrupted", false)) {
                    AiLog.add("LIVE", "INFO", "El usuario interrumpió al modelo");
                    playBuffer = new ByteArrayOutputStream();
                    modelSpeaking = false;
                    listener.onInterrupted();
                }

                // Audio del modelo (PCM 16 bits · 24 000 Hz).
                JSONObject modelTurn = sc.optJSONObject("modelTurn");
                if (modelTurn != null) {
                    JSONArray parts = modelTurn.optJSONArray("parts");
                    if (parts != null) {
                        for (int i = 0; i < parts.length(); i++) {
                            JSONObject p = parts.optJSONObject(i);
                            if (p == null) continue;
                            JSONObject inline = p.optJSONObject("inlineData");
                            if (inline == null) continue;
                            String mime = inline.optString("mimeType", "");
                            String data = inline.optString("data", "");
                            if (data.isEmpty()) continue;
                            if (mime.startsWith("audio/")) {
                                queueAudio(Base64.decode(data, Base64.DEFAULT));
                            }
                        }
                    }
                }

                if (sc.optBoolean("turnComplete", false)) {
                    modelSpeaking = false;
                    status("Escuchando… habla con naturalidad");
                }
                return;
            }

            if (msg.has("toolCall")) {
                // No usamos herramientas en esta versión: respondemos vacío para no cortar.
                AiLog.add("LIVE", "INFO", "toolCall recibido (no implementado): "
                        + truncate(msg.optJSONObject("toolCall").toString(), 300));
                return;
            }

            if (msg.has("goAway")) {
                AiLog.add("LIVE", "INFO", "El servidor cerrará la sesión pronto (goAway)");
                status("La sesión se cerrará pronto…");
                return;
            }
        } catch (Exception e) {
            AiLog.error("LIVE", "Mensaje ilegible: " + truncate(raw, 300));
        }
    }

    /* ================================ Audio =================================== */

    private void startAudio() {
        startCapture();
        startPlayer();
    }

    private void stopAudio() {
        capturing = false;
        try {
            if (captureThread != null) { captureThread.interrupt(); captureThread = null; }
        } catch (Exception ignored) {}
        try {
            if (recorder != null) { recorder.stop(); recorder.release(); recorder = null; }
        } catch (Exception ignored) {}
        try {
            if (player != null) { player.pause(); player.flush(); player.stop(); player.release(); player = null; }
        } catch (Exception ignored) {}
        playThread = null;
        modelSpeaking = false;
        synchronized (playLock) { playBuffer = new ByteArrayOutputStream(); }
    }

    /** Captura el micrófono en PCM 16 kHz mono y lo envía por el WebSocket. */
    private void startCapture() {
        int minBuf = AudioRecord.getMinBufferSize(SEND_SAMPLE_RATE,
                AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
        if (minBuf <= 0) minBuf = SEND_SAMPLE_RATE * 2;
        final int bufSize = Math.max(minBuf * 2, SEND_SAMPLE_RATE); // ~1 s

        try {
            recorder = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,
                    SEND_SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT, bufSize);
            if (recorder.getState() != AudioRecord.STATE_INITIALIZED) {
                throw new IllegalStateException("micrófono no inicializado");
            }
            recorder.startRecording();
        } catch (Exception e) {
            AiLog.error("LIVE", "No pude abrir el micrófono: " + e.getMessage());
            listener.onError("No pude abrir el micrófono: " + e.getMessage());
            return;
        }

        capturing = true;
        captureThread = new Thread(() -> {
            byte[] buf = new byte[bufSize / 2];
            AiLog.add("LIVE", "INFO", "Micrófono activo: PCM 16 kHz mono");
            while (capturing && connected) {
                int n;
                try {
                    n = recorder.read(buf, 0, buf.length);
                } catch (Exception e) {
                    break;
                }
                if (n <= 0) continue;
                // Mientras el modelo habla NO enviamos: evita que se escuche a sí mismo.
                if (modelSpeaking) continue;
                try {
                    String b64 = Base64.encodeToString(buf, 0, n, Base64.NO_WRAP);
                    JSONObject audio = new JSONObject()
                            .put("data", b64)
                            .put("mimeType", "audio/pcm;rate=" + SEND_SAMPLE_RATE);
                    JSONObject msg = new JSONObject()
                            .put("realtimeInput", new JSONObject().put("audio", audio));
                    WebSocket w = ws;
                    if (w != null && setupDone) w.send(msg.toString());
                } catch (Exception ignored) {}
            }
            AiLog.add("LIVE", "INFO", "Micrófono detenido");
        }, "live-mic");
        captureThread.start();
    }

    /** Encola un bloque de PCM 24 kHz recibido del modelo. */
    private void queueAudio(byte[] pcm) {
        if (pcm == null || pcm.length == 0) return;
        modelSpeaking = true;
        status("El asistente está hablando…");
        synchronized (playLock) {
            try { playBuffer.write(pcm); } catch (Exception ignored) {}
        }
    }

    /** Reproduce en bucle continuo el PCM 24 kHz que va llegando. */
    private void startPlayer() {
        if (playThread != null) return;
        int minBuf = AudioTrack.getMinBufferSize(RECEIVE_SAMPLE_RATE,
                AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
        if (minBuf <= 0) minBuf = RECEIVE_SAMPLE_RATE * 2;
        final int trackBuf = Math.max(minBuf * 2, RECEIVE_SAMPLE_RATE);

        try {
            player = new AudioTrack.Builder()
                    .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build())
                    .setAudioFormat(new AudioFormat.Builder()
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setSampleRate(RECEIVE_SAMPLE_RATE)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build())
                    .setBufferSizeInBytes(trackBuf)
                    .setTransferMode(AudioTrack.MODE_STREAM)
                    .build();
            player.play();
        } catch (Exception e) {
            AiLog.error("LIVE", "No pude abrir el altavoz: " + e.getMessage());
            listener.onError("No pude reproducir el audio: " + e.getMessage());
            return;
        }

        playThread = new Thread(() -> {
            AiLog.add("LIVE", "INFO", "Altavoz activo: PCM 24 kHz mono");
            while (connected) {
                byte[] chunk = null;
                synchronized (playLock) {
                    if (playBuffer.size() > 0) {
                        chunk = playBuffer.toByteArray();
                        playBuffer = new ByteArrayOutputStream();
                    }
                }
                if (chunk != null) {
                    try { player.write(chunk, 0, chunk.length); } catch (Exception e) { break; }
                } else {
                    try { Thread.sleep(15); } catch (InterruptedException e) { break; }
                }
            }
        }, "live-spk");
        playThread.start();
    }

    /* ================================ Utils =================================== */

    private void status(String s) { try { listener.onStatus(s); } catch (Exception ignored) {} }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "…";
    }
}
