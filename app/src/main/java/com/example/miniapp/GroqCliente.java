package com.example.miniapp;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Respaldo GRATUITO de texto contra Groq.
 *
 * Groq habla el formato de OpenAI, no el de Gemini: el cuerpo y la respuesta son
 * distintos. Esta clase hace la traducción: extrae el texto del cuerpo de Gemini
 * y lo envía como mensajes de chat.
 *
 * Solo sirve para TEXTO: Groq no acepta imágenes, así que OCR y análisis de foto
 * no tienen este respaldo.
 */
public final class GroqCliente {

    private static final String BASE = "https://api.groq.com/openai/v1/chat/completions";
    private static final int TIMEOUT_MS = 45000;
    /** Modelo por defecto si no se configura GROQ_MODEL en local.properties. */
    private static final String MODELO_DEFECTO = "qwen/qwen3.8-27b";

    public interface Callback {
        void onSuccess(String texto, String modelo);
        void onError(String mensaje);
    }

    private GroqCliente() {}

    public static boolean estaConfigurado() {
        return !BuildConfig.GROQ_API_KEY.isEmpty();
    }

    private static String modelo() {
        String configurado = BuildConfig.GROQ_MODEL;
        return configurado == null || configurado.isEmpty() ? MODELO_DEFECTO : configurado;
    }

    /**
     * Envía el cuerpo de Gemini convertido a chat de Groq.
     *
     * @param cuerpoGemini el mismo JSONObject que iría a generateContent
     */
    public static void responder(final JSONObject cuerpoGemini, final Callback cb) {
        if (!estaConfigurado()) {
            cb.onError("Falta configurar GROQ_API_KEY.");
            return;
        }

        new Thread(() -> {
            HttpURLConnection conexion = null;
            try {
                JSONObject peticion = traducir(cuerpoGemini);

                conexion = (HttpURLConnection) new URL(BASE).openConnection();
                long inicio = System.currentTimeMillis();
                conexion.setRequestMethod("POST");
                conexion.setConnectTimeout(TIMEOUT_MS);
                conexion.setReadTimeout(TIMEOUT_MS);
                conexion.setDoOutput(true);
                conexion.setRequestProperty("Content-Type", "application/json");
                conexion.setRequestProperty("Authorization", "Bearer " + BuildConfig.GROQ_API_KEY.trim());

                OutputStream salida = conexion.getOutputStream();
                salida.write(peticion.toString().getBytes(StandardCharsets.UTF_8));
                salida.close();

                int codigo = conexion.getResponseCode();
                InputStream flujo = (codigo >= 200 && codigo < 300)
                        ? conexion.getInputStream() : conexion.getErrorStream();
                String respuesta = leerTodo(flujo);

                if (codigo < 200 || codigo >= 300) {
                    cb.onError("HTTP " + codigo + ": " + recortar(respuesta));
                    return;
                }

                JSONObject objeto = new JSONObject(respuesta);
                JSONArray opciones = objeto.optJSONArray("choices");
                String texto = "";
                if (opciones != null && opciones.length() > 0) {
                    JSONObject mensaje = opciones.getJSONObject(0).optJSONObject("message");
                    if (mensaje != null) texto = mensaje.optString("content", "");
                }

                if (texto.trim().isEmpty()) {
                    cb.onError("Groq respondió sin contenido.");
                    return;
                }

                AiLog.response("GROQ", codigo, System.currentTimeMillis() - inicio, recortar(respuesta));
                cb.onSuccess(texto, objeto.optString("model", modelo()));

            } catch (final Exception e) {
                cb.onError(e.getMessage() == null ? "Error de red" : e.getMessage());
            } finally {
                if (conexion != null) conexion.disconnect();
            }
        }).start();
    }

    /**
     * Convierte el cuerpo de Gemini (contents/parts) en mensajes de OpenAI.
     * Mantiene la instrucción de sistema y pide JSON cuando Gemini lo pedía.
     */
    static JSONObject traducir(JSONObject cuerpoGemini) throws Exception {
        JSONArray mensajes = new JSONArray();

        JSONObject sistema = cuerpoGemini.optJSONObject("systemInstruction");
        if (sistema != null) {
            String texto = textoDePartes(sistema);
            if (!texto.isEmpty()) {
                mensajes.put(new JSONObject().put("role", "system").put("content", texto));
            }
        }

        JSONArray contenidos = cuerpoGemini.optJSONArray("contents");
        StringBuilder conversacion = new StringBuilder();
        if (contenidos != null) {
            for (int i = 0; i < contenidos.length(); i++) {
                JSONObject contenido = contenidos.getJSONObject(i);
                String rol = contenido.optString("role", "user");
                String texto = textoDePartes(contenido);
                if (texto.isEmpty()) continue;
                conversacion.append(rol.equals("model") ? "Asistente: " : "Usuario: ")
                        .append(texto).append("\n");
            }
        }
        mensajes.put(new JSONObject().put("role", "user").put("content", conversacion.toString().trim()));

        JSONObject peticion = new JSONObject();
        peticion.put("model", modelo());
        peticion.put("messages", mensajes);
        peticion.put("temperature", 0.4);
        peticion.put("max_completion_tokens", 1024);

        JSONObject config = cuerpoGemini.optJSONObject("generationConfig");
        if (config != null && "application/json".equals(config.optString("responseMimeType"))) {
            // El dictado y el alta de producto esperan JSON estricto.
            peticion.put("response_format", new JSONObject().put("type", "json_object"));
        }
        return peticion;
    }

    /** Une las partes de texto de un "content" de Gemini. */
    private static String textoDePartes(JSONObject contenido) {
        StringBuilder texto = new StringBuilder();
        JSONArray parts = contenido.optJSONArray("parts");
        if (parts == null) return "";
        for (int i = 0; i < parts.length(); i++) {
            JSONObject parte = parts.optJSONObject(i);
            if (parte != null && parte.has("text")) texto.append(parte.optString("text")).append("\n");
        }
        return texto.toString().trim();
    }

    private static String leerTodo(InputStream flujo) throws Exception {
        if (flujo == null) return "";
        java.io.ByteArrayOutputStream buffer = new java.io.ByteArrayOutputStream();
        byte[] bloque = new byte[4096];
        int leidos;
        while ((leidos = flujo.read(bloque)) != -1) buffer.write(bloque, 0, leidos);
        flujo.close();
        return buffer.toString("UTF-8");
    }

    private static String recortar(String texto) {
        if (texto == null) return "";
        return texto.length() > 300 ? texto.substring(0, 300) + "…" : texto;
    }
}
