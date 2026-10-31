package com.example.miniapp;

import android.graphics.Bitmap;
import android.util.Base64;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Cliente REST mínimo para la API de Gemini usando HttpURLConnection.
 * No requiere librerías externas. Todas las llamadas son de red, por lo que
 * deben ejecutarse fuera del hilo principal (ver los métodos async).
 */
public final class GeminiClient {
    private static final String TAG = "GeminiClient";
    private static final int TIMEOUT_MS = 60000;

    public interface Callback {
        void onSuccess(String text);
        void onError(String message);
    }

    public interface ImageCallback {
        void onSuccess(Bitmap bitmap);
        void onError(String message);
    }

    private GeminiClient() {}

    /* ----------------------- Texto / Visión (clave GRATIS) ----------------------- */

    /**
     * Envía una imagen (nota escrita a mano) junto a un prompt al modelo de
     * visión y devuelve el texto reconocido. Usa la clave gratuita.
     */
    public static void readHandwriting(final Bitmap image, final String prompt, final Callback cb) {
        try {
            JSONArray parts = new JSONArray();
            // Buenas prácticas Gemini: primero la imagen, luego la instrucción.
            JSONObject inlineData = new JSONObject();
            inlineData.put("mime_type", "image/jpeg");
            inlineData.put("data", bitmapToBase64(image));
            parts.put(new JSONObject().put("inlineData", inlineData));
            parts.put(new JSONObject().put("text", prompt));

            JSONObject content = new JSONObject();
            content.put("role", "user");
            content.put("parts", parts);

            JSONObject body = new JSONObject();
            body.put("contents", new JSONArray().put(content));

            String url = GeminiConfig.BASE_URL + GeminiConfig.VISION_MODEL + ":generateContent";
            postJsonAsync(body, cb, "OCR");
        } catch (Exception e) {
            Log.e(TAG, "readHandwriting build error", e);
            cb.onError("No pude preparar la imagen: " + e.getMessage());
        }
    }

    /**
     * Igual que {@link #readHandwriting} pero con SALIDA ESTRUCTURADA (JSON) y
     * tolerante al rechazo: sirve para clasificar la imagen ANTES de intentar
     * leerla como nota. Si la imagen no es una nota/lista de ferretería, el
     * modelo debe decirlo en vez de inventar productos.
     */
    public static void analyzeNoteStructured(final Bitmap image, final String prompt, final Callback cb) {
        try {
            JSONArray parts = new JSONArray();
            JSONObject inlineData = new JSONObject();
            inlineData.put("mime_type", "image/jpeg");
            inlineData.put("data", bitmapToBase64(image));
            parts.put(new JSONObject().put("inlineData", inlineData));
            parts.put(new JSONObject().put("text", prompt));

            JSONObject content = new JSONObject().put("parts", parts);
            JSONObject body = new JSONObject();
            body.put("contents", new JSONArray().put(content));
            body.put("generationConfig", new JSONObject().put("responseMimeType", "application/json"));

            String url = GeminiConfig.BASE_URL + GeminiConfig.VISION_MODEL + ":generateContent";
            postJsonAsync(body, cb, "OCR-JSON");
        } catch (Exception e) {
            Log.e(TAG, "analyzeNoteStructured build error", e);
            cb.onError("No pude preparar la imagen: " + e.getMessage());
        }
    }

    /** Generación de texto simple con la clave gratuita. */
    public static void generateText(final String prompt, final Callback cb) {        try {
            JSONObject part = new JSONObject().put("text", prompt);
            JSONObject content = new JSONObject().put("parts", new JSONArray().put(part));
            JSONObject body = new JSONObject()
                    .put("contents", new JSONArray().put(content));
            String url = GeminiConfig.BASE_URL + GeminiConfig.VISION_MODEL + ":generateContent";
            postJsonAsync(body, cb, "TEXTO");
        } catch (Exception e) {
            Log.e(TAG, "generateText build error", e);
            cb.onError("No pude preparar la petición: " + e.getMessage());
        }
    }

    /**
     * Igual que generateText pero forzando una clave concreta.
     * Útil para diagnosticar (p. ej. probar solo la clave de pago).
     * No hace fallback: usa exactamente la clave indicada.
     */
    public static void generateTextWithKey(final String prompt, final String apiKey, final Callback cb) {
        try {
            JSONObject part = new JSONObject().put("text", prompt);
            JSONObject content = new JSONObject().put("parts", new JSONArray().put(part));
            JSONObject body = new JSONObject()
                    .put("contents", new JSONArray().put(content));
            String url = GeminiConfig.BASE_URL + GeminiConfig.VISION_MODEL + ":generateContent";
            postJsonSingleKey(url, apiKey, body, cb, "TEXTO");
        } catch (Exception e) {
            Log.e(TAG, "generateTextWithKey build error", e);
            cb.onError("No pude preparar la petición: " + e.getMessage());
        }
    }

    /**
     * Llamada con SALIDA ESTRUCTURADA (JSON) usando la clave GRATIS.
     * Si pasas un Bitmap, la analiza (visión); si es null, solo procesa texto.
     * El modelo devuelve JSON garantizado gracias a responseMimeType=application/json.
     */
    public static void generateStructured(final String prompt, final Bitmap image, final Callback cb) {
        try {
            JSONArray parts = new JSONArray();
            if (image != null) {
                JSONObject inlineData = new JSONObject();
                inlineData.put("mime_type", "image/jpeg");
                inlineData.put("data", bitmapToBase64(image));
                parts.put(new JSONObject().put("inlineData", inlineData));
            }
            parts.put(new JSONObject().put("text", prompt));

            JSONObject content = new JSONObject().put("parts", parts);
            JSONObject body = new JSONObject();
            body.put("contents", new JSONArray().put(content));
            // Salida estructurada: el modelo DEBE responder JSON válido.
            body.put("generationConfig", new JSONObject().put("responseMimeType", "application/json"));

            String url = GeminiConfig.BASE_URL + GeminiConfig.VISION_MODEL + ":generateContent";
            // Con foto es visión (OCR); sin foto, texto. Se marca en la operación
            // para que el reporte de consumo caiga en la columna correcta.
            postJsonAsync(body, cb, image != null ? "JSON-IMG" : "JSON");
        } catch (Exception e) {
            Log.e(TAG, "generateStructured build error", e);
            cb.onError("No pude preparar la petición: " + e.getMessage());
        }
    }

    /* ------------------- Generación de imágenes (clave de PAGO) ------------------- */

    /**
     * Genera una imagen a partir de un prompt de texto (gemini-3.1-flash-lite-image).
     * Usa la clave de PAGO. Devuelve un Bitmap.
     */
    public static void generateImage(final String prompt, final ImageCallback cb) {
        try {
            JSONObject part = new JSONObject().put("text", prompt);
            JSONObject content = new JSONObject().put("parts", new JSONArray().put(part));
            JSONObject body = new JSONObject();
            body.put("contents", new JSONArray().put(content));
            body.put("generationConfig", imageGenConfig());
            String url = GeminiConfig.BASE_URL + GeminiConfig.IMAGE_MODEL + ":generateContent";
            postImageAsync(url, GeminiConfig.PAID_API_KEY, body, cb, "IMG");
        } catch (Exception e) {
            Log.e(TAG, "generateImage build error", e);
            cb.onError("No pude preparar la petición: " + e.getMessage());
        }
    }

    /**
     * Genera una IMAGEN DE CATÁLOGO a partir de una foto del producto + un prompt.
     * Envía la foto como referencia y pide al modelo de imagen (clave de PAGO) una
     * versión limpia, de estudio, con fondo uniforme. Devuelve un Bitmap.
     */
    public static void generateImageFromImage(final Bitmap reference, final String prompt, final ImageCallback cb) {
        try {
            JSONObject textPart = new JSONObject().put("text", prompt);
            JSONObject inlineData = new JSONObject();
            inlineData.put("mime_type", "image/jpeg");
            inlineData.put("data", bitmapToBase64(reference));
            JSONObject imagePart = new JSONObject().put("inlineData", inlineData);

            JSONArray parts = new JSONArray();
            parts.put(imagePart);   // primero la imagen de referencia
            parts.put(textPart);    // luego la instrucción

            JSONObject content = new JSONObject().put("parts", parts);
            JSONObject body = new JSONObject();
            body.put("contents", new JSONArray().put(content));
            body.put("generationConfig", imageGenConfig());

            String url = GeminiConfig.BASE_URL + GeminiConfig.IMAGE_MODEL + ":generateContent";
            postImageAsync(url, GeminiConfig.PAID_API_KEY, body, cb, "IMG_CAT");
        } catch (Exception e) {
            Log.e(TAG, "generateImageFromImage build error", e);
            cb.onError("No pude preparar la imagen: " + e.getMessage());
        }
    }

    /** Configuración de generación de imágenes (según la API de Gemini). */
    private static JSONObject imageGenConfig() throws Exception {
        JSONObject imageCfg = new JSONObject();
        imageCfg.put("aspectRatio", "1:1");
        imageCfg.put("imageSize", "1K");

        JSONObject cfg = new JSONObject();
        // Solo imagen, sin texto para agilizar y evitar texto innecesario.
        cfg.put("responseModalities", new JSONArray().put("IMAGE"));
        cfg.put("imageConfig", imageCfg);
        return cfg;
    }

    private static void postImageAsync(final String url, final String apiKey,
                                       final JSONObject body, final ImageCallback cb, String op) {
        AiLog.request(op, url, body.toString());
        new Thread(() -> {
            final int attempts = 2;
            String lastError = "Error desconocido";
            for (int attempt = 1; attempt <= attempts; attempt++) {
                HttpURLConnection conn = null;
                try {
                    conn = (HttpURLConnection) new URL(url).openConnection();
                    long start = System.currentTimeMillis();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(TIMEOUT_MS);
                    conn.setReadTimeout(TIMEOUT_MS);
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json");
                    applyAuth(conn, apiKey);
                    byte[] out = body.toString().getBytes(StandardCharsets.UTF_8);
                    OutputStream os = conn.getOutputStream();
                    os.write(out);
                    os.close();

                    int code = conn.getResponseCode();
                    InputStream is = (code >= 200 && code < 300)
                            ? conn.getInputStream() : conn.getErrorStream();
                    String resp = readAll(is);
                    if (code < 200 || code >= 300) {
                        lastError = "Error " + code + ": " + resp;
                        AiLog.error(op, "HTTP " + code + " (intento " + attempt + "): " + resp);
                        if (recoverable(code) && attempt < attempts) {
                            try { Thread.sleep(1500L * attempt); } catch (InterruptedException ignored) {}
                            continue;
                        }
                        cb.onError(lastError);
                        return;
                    }
                    Bitmap bmp = extractInlineImage(resp);
                    AiLog.response(op, code, System.currentTimeMillis() - start, resp);
                    if (bmp != null) {
                        registrarImagenGenerada(resp);
                        cb.onSuccess(bmp);
                    } else {
                        cb.onError("La respuesta no traía imagen. " + resp);
                    }
                    return;
                } catch (final Exception e) {
                    lastError = "Error de red: " + e.getMessage();
                    Log.e(TAG, "generateImage error", e);
                    AiLog.error(op, lastError + " (intento " + attempt + ")");
                    if (attempt < attempts) {
                        try { Thread.sleep(1500L * attempt); } catch (InterruptedException ignored) {}
                        continue;
                    }
                    cb.onError(lastError);
                    return;
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }
        }).start();
    }


    /* --------------------------------- Internos --------------------------------- */

    /**
     * Reporta la imagen recién generada con su costo real.
     *
     * Se llama solo cuando la respuesta trajo imagen: una petición que falló no
     * se le cobra al cliente. Los tokens salen de `usageMetadata`, que es lo
     * único que dice cuánto costó de verdad esa imagen; si el modelo no los
     * devuelve, TarifaGemini usa el tamaño de una imagen de 1K.
     */
    private static void registrarImagenGenerada(String respuesta) {
        int[] tokens = tokensDeUso(respuesta);
        double costo = TarifaGemini.costo(
                GeminiConfig.IMAGE_MODEL, tokens[0], tokens[1], tokens[2]);
        ReporteConsumo.registrar("gemini", GeminiConfig.IMAGE_MODEL, "imagen", "pago",
                1, tokens[0] + tokens[1] + tokens[2], costo);
    }

    /**
     * Lee el consumo que reporta Gemini.
     *
     * Devuelve {entrada, salida de texto, salida de imagen}. El desglose por
     * modalidad es lo que permite separar los tokens de imagen de los de texto:
     * `candidatesTokenCount` los suma todos, y una imagen cuesta ~20 veces más
     * por token que el texto del mismo modelo.
     */
    static int[] tokensDeUso(String respuesta) {
        int[] tokens = new int[]{0, 0, 0};
        try {
            JSONObject uso = new JSONObject(respuesta).optJSONObject("usageMetadata");
            if (uso == null) return tokens;

            tokens[0] = Math.max(0, uso.optInt("promptTokenCount", 0));
            int salida = Math.max(0, uso.optInt("candidatesTokenCount", 0));

            int imagenes = 0;
            JSONArray detalles = uso.optJSONArray("candidatesTokensDetails");
            if (detalles != null) {
                for (int i = 0; i < detalles.length(); i++) {
                    JSONObject detalle = detalles.optJSONObject(i);
                    if (detalle == null) continue;
                    if ("IMAGE".equalsIgnoreCase(detalle.optString("modality", ""))) {
                        imagenes += Math.max(0, detalle.optInt("tokenCount", 0));
                    }
                }
            }

            tokens[2] = imagenes;
            tokens[1] = Math.max(0, salida - imagenes);
        } catch (Exception e) {
            Log.w(TAG, "No pude leer usageMetadata: " + e.getMessage());
        }
        return tokens;
    }

    /**
     * Aplica el header de autenticación. Probado con claves reales (Python):
     * TANTO las claves "AIza" COMO las nuevas "AQ." funcionan con x-goog-api-key.
     * El formato "AQ." NO debe ir como Authorization: Bearer (da 401).
     */
    private static void applyAuth(HttpURLConnection conn, String apiKey) {
        if (apiKey == null) return;
        conn.setRequestProperty("x-goog-api-key", apiKey.trim());
    }

    /** Códigos HTTP que justifican reintentar o pasar a la clave de pago. */
    /**
     * Traduce el nombre de la operación al tipo de consumo que reporta la app.
     * OCR y cualquier operación con imagen cuentan como visión: el panel del
     * backoffice separa texto de OCR, y una llamada con foto no es texto.
     */
    private static String tipoDeOperacion(String op) {
        if (op == null) return "texto";
        String operacion = op.toUpperCase();
        return (operacion.startsWith("OCR") || operacion.contains("IMG")) ? "vision" : "texto";
    }

    private static boolean recoverable(int code) {
        return code == 429 || code == 500 || code == 502 || code == 503 || code == 504;
    }

    /**
     * ¿Debemos pasar de la clave GRATIS a la de PAGO con este código?
     *  - 401/403: la clave no es válida / no autorizada.
     *  - 429: cuota agotada.
     *  - 5xx: saturación del servicio.
     */
    private static boolean shouldFallbackToPaid(int code) {
        return code == 401 || code == 403 || code == 429 || code >= 500;
    }

    /** Envía una petición JSON usando UNA sola clave, sin fallback (diagnóstico). */
    private static void postJsonSingleKey(final String url, final String apiKey,
                                          final JSONObject body, final Callback cb, final String op) {
        AiLog.request(op, url, body.toString());
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(url).openConnection();
                long start = System.currentTimeMillis();
                conn.setRequestMethod("POST");
                conn.setConnectTimeout(TIMEOUT_MS);
                conn.setReadTimeout(TIMEOUT_MS);
                conn.setDoOutput(true);
                conn.setRequestProperty("Content-Type", "application/json");
                applyAuth(conn, apiKey);
                byte[] out = body.toString().getBytes(StandardCharsets.UTF_8);
                OutputStream os = conn.getOutputStream();
                os.write(out);
                os.close();

                int code = conn.getResponseCode();
                InputStream is = (code >= 200 && code < 300)
                        ? conn.getInputStream() : conn.getErrorStream();
                String resp = readAll(is);
                if (code < 200 || code >= 300) {
                    AiLog.error(op, "HTTP " + code + ": " + resp);
                    cb.onError("Error " + code + ": " + resp);
                    return;
                }
                String text = extractText(resp);
                AiLog.response(op, code, System.currentTimeMillis() - start, resp);
                if (text != null) {
                    String clave = (apiKey != null && apiKey.equals(GeminiConfig.FREE_API_KEY)) ? "gratis" : "pago";
                    int[] tokens = tokensDeUso(resp);
                    // Con la clave de pago esta llamada sí factura: el costo se
                    // calcula con los tokens que devolvió el modelo.
                    double costo = "pago".equals(clave)
                            ? TarifaGemini.costo(GeminiConfig.VISION_MODEL,
                                    tokens[0], tokens[1], tokens[2])
                            : 0;
                    ReporteConsumo.registrar("gemini", GeminiConfig.VISION_MODEL,
                            tipoDeOperacion(op), clave, 1,
                            tokens[0] + tokens[1] + tokens[2], costo);
                    cb.onSuccess(text);
                }
                else cb.onError("Respuesta vacía. " + resp);
            } catch (final Exception e) {
                Log.e(TAG, "postJsonSingleKey error", e);
                AiLog.error(op, e.getMessage());
                cb.onError("Error de red: " + e.getMessage());
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    /**
     * Llamada de texto o visión con cadena de respaldo.
     *
     * Orden: los modelos GRATIS de Gemini (gemini-3.5-flash-lite, luego
     * gemini-3.1-flash-lite y, en texto, los Gemma) y, si todos fallan, Groq.
     * Cada modelo se reintenta una vez ante saturación (429/5xx) antes de caer
     * al siguiente. La clave de PAGO no participa en texto: se agota el nivel
     * gratuito primero, como pidió CEA GROUP.
     */
    private static void postJsonAsync(final JSONObject body, final Callback cb, final String op) {
        // Las llamadas con foto (OCR y análisis de producto) solo pueden ir a
        // modelos con visión: Gemma es de texto y no acepta imágenes.
        final boolean conImagen = tipoDeOperacion(op).equals("vision");
        final String[] modelos = conImagen ? GeminiConfig.MODELOS_VISION : GeminiConfig.MODELOS_TEXTO;

        new Thread(() -> {
            AiLog.request(op, GeminiConfig.BASE_URL + modelos[0] + ":generateContent", body.toString());

            String lastError = "Error desconocido";
            for (final String modelo : modelos) {
                final String urlModelo = GeminiConfig.BASE_URL + modelo + ":generateContent";
                for (int attempt = 1; attempt <= 2; attempt++) {
                    HttpURLConnection conn = null;
                    try {
                        conn = (HttpURLConnection) new URL(urlModelo).openConnection();
                        long start = System.currentTimeMillis();
                        conn.setRequestMethod("POST");
                        conn.setConnectTimeout(TIMEOUT_MS);
                        conn.setReadTimeout(TIMEOUT_MS);
                        conn.setDoOutput(true);
                        conn.setRequestProperty("Content-Type", "application/json");
                        applyAuth(conn, GeminiConfig.CLAVE_PRINCIPAL);
                        byte[] out = body.toString().getBytes(StandardCharsets.UTF_8);
                        OutputStream os = conn.getOutputStream();
                        os.write(out);
                        os.close();

                        int code = conn.getResponseCode();
                        InputStream is = (code >= 200 && code < 300)
                                ? conn.getInputStream() : conn.getErrorStream();
                        String resp = readAll(is);

                        if (code >= 200 && code < 300) {
                            String text = extractText(resp);
                            AiLog.response(op, code, System.currentTimeMillis() - start, resp);
                            if (text != null) {
                                // La app trabaja con la clave de pago: cada
                                // llamada se reporta con su costo real, calculado
                                // con los tokens que devolvió el modelo.
                                int[] tokens = tokensDeUso(resp);
                                int totalTokens = tokens[0] + tokens[1] + tokens[2];
                                String clave = GeminiConfig.USA_CLAVE_DE_PAGO ? "pago" : "gratis";
                                double costo = "pago".equals(clave)
                                        ? TarifaGemini.costo(modelo, tokens[0], tokens[1], tokens[2])
                                        : 0;
                                ReporteConsumo.registrar("gemini", modelo,
                                        tipoDeOperacion(op), clave, 1, totalTokens, costo);
                                cb.onSuccess(text);
                            } else {
                                cb.onError("Respuesta vacía. " + resp);
                            }
                            return;
                        }

                        lastError = "Error " + code + ": " + resp;
                        AiLog.error(op, "HTTP " + code + " (modelo " + modelo
                                + ", intento " + attempt + "): " + resp);

                        if (recoverable(code) && attempt < 2) {
                            try { Thread.sleep(1200L * attempt); } catch (InterruptedException ignored) {}
                            continue;
                        }
                        break; // este modelo no respondió: pasa al siguiente
                    } catch (final Exception e) {
                        lastError = "Error de red: " + e.getMessage();
                        Log.e(TAG, "postJson error", e);
                        AiLog.error(op, lastError + " (modelo " + modelo + ", intento " + attempt + ")");
                        if (attempt < 2) {
                            try { Thread.sleep(1200L * attempt); } catch (InterruptedException ignored) {}
                            continue;
                        }
                        break;
                    } finally {
                        if (conn != null) conn.disconnect();
                    }
                }
            }

            // Respaldo gratuito: Groq. Solo texto, porque no acepta imágenes.
            if (!conImagen && GroqCliente.estaConfigurado()) {
                AiLog.add(op, "INFO", "Gemini falló. Probando el respaldo de Groq…");
                final String detalle = lastError;
                GroqCliente.responder(body, new GroqCliente.Callback() {
                    @Override public void onSuccess(String text, String modelo) {
                        ReporteConsumo.registrarLlamadaGratuita("groq", modelo,
                                tipoDeOperacion(op), 0);
                        cb.onSuccess(text);
                    }
                    @Override public void onError(String mensaje) {
                        cb.onError(detalle + " | Groq: " + mensaje);
                    }
                });
                return;
            }

            cb.onError(lastError);
        }).start();
    }

    private static String extractText(String resp) {
        try {
            JSONObject root = new JSONObject(resp);
            JSONArray candidates = root.optJSONArray("candidates");
            if (candidates == null || candidates.length() == 0) return null;
            JSONObject content = candidates.getJSONObject(0).optJSONObject("content");
            if (content == null) return null;
            JSONArray parts = content.optJSONArray("parts");
            if (parts == null) return null;
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < parts.length(); i++) {
                JSONObject p = parts.getJSONObject(i);
                if (p.has("text")) sb.append(p.getString("text"));
            }
            return sb.length() == 0 ? null : sb.toString();
        } catch (Exception e) {
            return null;
        }
    }

    private static Bitmap extractInlineImage(String resp) {
        try {
            JSONObject root = new JSONObject(resp);
            JSONArray candidates = root.optJSONArray("candidates");
            if (candidates == null || candidates.length() == 0) return null;
            JSONObject content = candidates.getJSONObject(0).optJSONObject("content");
            if (content == null) return null;
            JSONArray parts = content.optJSONArray("parts");
            if (parts == null) return null;
            for (int i = 0; i < parts.length(); i++) {
                JSONObject p = parts.getJSONObject(i);
                JSONObject inline = p.optJSONObject("inlineData");
                if (inline != null && inline.has("data")) {
                    byte[] bytes = Base64.decode(inline.getString("data"), Base64.DEFAULT);
                    Bitmap bmp = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                    if (bmp != null && (bmp.getWidth() > 512 || bmp.getHeight() > 512)) {
                        Bitmap scaled = Bitmap.createScaledBitmap(bmp, 512, 512, true);
                        if (scaled != bmp) {
                            bmp.recycle();
                            bmp = scaled;
                        }
                    }
                    return bmp;
                }
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    private static String bitmapToBase64(Bitmap image) {
        Bitmap scaled = image;
        // Limitamos el tamaño para no exceder el límite de la petición inline.
        int max = 1280;
        if (Math.max(image.getWidth(), image.getHeight()) > max) {
            float ratio = max / (float) Math.max(image.getWidth(), image.getHeight());
            scaled = Bitmap.createScaledBitmap(image,
                    Math.round(image.getWidth() * ratio),
                    Math.round(image.getHeight() * ratio), true);
        }
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        scaled.compress(Bitmap.CompressFormat.JPEG, 90, bos);
        return Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
    }

    private static String readAll(InputStream is) throws Exception {
        if (is == null) return "";
        java.io.BufferedReader r = new java.io.BufferedReader(
                new java.io.InputStreamReader(is, StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = r.readLine()) != null) sb.append(line);
        r.close();
        return sb.toString();
    }
}




