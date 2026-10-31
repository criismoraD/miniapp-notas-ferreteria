package com.example.miniapp;

/**
 * Configuración de las claves de Gemini.
 *
 * LAS CLAVES NO VIVEN AQUÍ. Se leen de BuildConfig, que Gradle genera al
 * compilar a partir de local.properties (ignorado por Git) o de variables
 * de entorno. Así este archivo se puede subir al repositorio sin filtrar nada.
 *
 * Cómo configurar tus claves en local.properties (raíz del proyecto):
 *   GEMINI_FREE_KEY=AQ....
 *   GEMINI_PAID_KEY=AQ....
 *
 * Alternativa por variables de entorno (útil en CI):
 *   GEMINI_FREE_KEY y GEMINI_PAID_KEY
 *
 *  - FREE_API_KEY: clave gratuita. Solo se usa como respaldo si la de pago
 *      no está configurada.
 *  - PAID_API_KEY: clave de pago (con facturación). Es la clave PRINCIPAL de
 *      la app: texto, visión, voz en vivo y generación de imágenes.
 *
 * La app es de pago: se decidió que todo el consumo vaya por la clave de pago
 * para que el reporte del backoffice refleje el gasto real y para que los datos
 * del negocio no entren al nivel gratuito (Google los usa para entrenar).
 *
 * Formato de claves (2026): Google migró de "AIza..." (Standard Key) a "AQ...."
 * (Authorization Key). AMBAS funcionan con el header x-goog-api-key (probado).
 */
public final class GeminiConfig {
    private GeminiConfig() {}

    /** Clave GRATIS: respaldo si no hay clave de pago configurada. */
    public static final String FREE_API_KEY = BuildConfig.GEMINI_FREE_KEY;

    /** Clave de PAGO: la que usa la app para todo. */
    public static final String PAID_API_KEY = BuildConfig.GEMINI_PAID_KEY;

    /**
     * Clave con la que trabaja la app: la de pago si está configurada y, si no,
     * la gratuita. Un solo punto de decisión para que ningún cliente se quede
     * llamando a la clave equivocada.
     */
    public static final String CLAVE_PRINCIPAL =
            PAID_API_KEY.isEmpty() ? FREE_API_KEY : PAID_API_KEY;

    /** true si la app está facturando: el consumo se reporta con costo. */
    public static final boolean USA_CLAVE_DE_PAGO = !PAID_API_KEY.isEmpty();

    /** ¿Esta clave es la de pago? Sirve para etiquetar el consumo reportado. */
    public static boolean esClaveDePago(String clave) {
        return clave != null && !PAID_API_KEY.isEmpty() && clave.equals(PAID_API_KEY);
    }

    /** ¿Hay al menos una clave configurada? */
    public static boolean hasKeys() {
        return !FREE_API_KEY.isEmpty() || !PAID_API_KEY.isEmpty();
    }

    /** Mensaje de ayuda cuando faltan las claves. */
    public static String missingKeysMessage() {
        return "Faltan tus claves de Gemini. Agrega GEMINI_FREE_KEY y "
                + "GEMINI_PAID_KEY en local.properties (raíz del proyecto) y "
                + "vuelve a compilar.";
    }

    /** URL base de la API REST de Gemini (endpoint generateContent). */
    public static final String BASE_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/";

    /**
     * Modelo de TEXTO + VISIÓN (OCR de notas, lectura de imágenes, dictado a JSON).
     * Verificado con las claves reales: responde 200 OK.
     */
    public static final String VISION_MODEL = "gemini-3.5-flash-lite";

    /**
     * Cadenas de respaldo del nivel GRATIS, en orden de preferencia.
     *
     * La llamada con foto (OCR y análisis de producto) solo puede ir a modelos
     * con visión: Gemma es de texto y no acepta imágenes. Las llamadas de texto
     * puro pueden caer hasta Gemma, y de ahí a Groq (ver GeminiClient).
     *
     * Los IDs se verificaron contra el ListModels de la API con la clave real
     * (29/10/2026): el nombre comercial no siempre coincide con el ID.
     */
    public static final String[] MODELOS_VISION = {
            "gemini-3.5-flash-lite",
            "gemini-3.1-flash-lite",
            "gemini-2.5-flash-lite",
    };

    public static final String[] MODELOS_TEXTO = {
            "gemini-3.5-flash-lite",
            "gemini-3.1-flash-lite",
            "gemma-4-26b-a4b-it",
            "gemma-4-31b-it",
    };

    /**
     * Modelo generador de IMÁGENES (catálogo). Requiere la clave de PAGO.
     */
    public static final String IMAGE_MODEL = "gemini-3.1-flash-lite-image";

    /**
     * Modelo de VOZ en vivo (Live API bidireccional por WebSocket).
     *
     * Es el modelo REAL y estable de la familia Live, según la documentación
     * oficial: https://ai.google.dev/gemini-api/docs/models/gemini-3.8-live
     *
     * Entradas: texto, imágenes, audio y video. Salida: texto y audio.
     * NO admite thinking_level / thinking_config (omitirlos en el setup).
     *
     * Se usa desde {@link GeminiLiveClient}, que abre el WebSocket
     *   wss://generativelanguage.googleapis.com/ws/
     *   google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent
     * y manda el mensaje "setup" con este nombre de modelo (prefijo "models/").
     */
    public static final String LIVE_MODEL = "gemini-3.8-live";

    /** Endpoint WebSocket de la Live API (BidiGenerateContent). */
    public static final String LIVE_WS_URL =
            "wss://generativelanguage.googleapis.com/ws/"
            + "google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";
}
