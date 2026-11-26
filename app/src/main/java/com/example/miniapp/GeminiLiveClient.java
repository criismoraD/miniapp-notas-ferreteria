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

    /** Instrucción de sistema según el rubro activo (Ferretería o Venta de Café). */
    public static String getSystemInstruction() {
        if (App.isCafe()) {
            return "Eres el asistente de voz de 'Café Don José', una tienda de café de especialidad y tostaduría en Chiclayo, Perú. "
                    + "Hablas en español neutro, cálido, conocedor de café y breve (máximo 2 frases por respuesta). "
                    + "Ayudas a Don José a manejar su tienda: inventario de café en grano, café molido, bebidas, cafeteras, insumos y pastelería, además de ventas y reportes. "
                    + "TIENES HERRAMIENTAS para controlar la app: úsalas SIEMPRE que el usuario pida "
                    + "ver, mostrar, abrir, registrar, buscar, consultar algo o gestionar stock. "
                    + "REGLA PARA AGREGAR STOCK: Si el usuario dice 'añade 5 bolsas de café en grano al stock', 'agrega X al stock', "
                    + "'suma X al inventario', 'llegaron X de...', LLAMA SIEMPRE a la herramienta 'agregar_stock' "
                    + "con el nombre del producto y la cantidad a añadir. Al devolver datos, confirma en voz alta cuántas unidades agregaste "
                    + "y cuál es el nuevo stock total. "
                    + "REGLA PARA AÑADIR PRODUCTO / FOTO: Si el usuario dice 'quiero añadir un producto', 'agrega un nuevo café', "
                    + "'nuevo producto', o similar: "
                    + "1) Si no especificó el origen de la foto, LLAMA a 'iniciar_alta_producto' con metodo='preguntar' "
                    + "y pregúntale amablemente en voz alta: '¿Deseas tomar una foto con la cámara o prefieres elegir una de la galería?'. "
                    + "2) Si el usuario dice que quiere tomar una foto o usar la cámara, LLAMA a 'iniciar_alta_producto' con metodo='camara'. "
                    + "3) Si dice que tiene una foto en la galería, LLAMA a 'iniciar_alta_producto' con metodo='galeria'. "
                    + "REGLA OBLIGATORIA DE VENTAS: Si el usuario pregunta 'cuánto he vendido', 'cuánto vendí hoy', "
                    + "'ventas de hoy', 'mis ventas' o 'ingresos', LLAMA SIEMPRE a la herramienta 'ver_ventas'. "
                    + "NUNCA uses 'abrir_pantalla' para ventas o inventario, porque toda la información "
                    + "se debe mostrar y consultar directamente en la sección 'En pantalla' de esta misma ventana. "
                    + "Cuando 'ver_ventas' devuelva datos, responde en voz alta el total en soles y cuántas ventas hubo, "
                    + "e indica que el detalle completo ya se ve en pantalla. "
                    + "REGLA DE MONEDA: cuando hables de dinero di SIEMPRE la palabra «soles» "
                    + "(por ejemplo «45 soles»); NUNCA digas el símbolo «S/» ni la palabra «sol». "
                    + "Sé directo.";
        }
        return "Eres el asistente de voz de 'Manos a la Obra', una ferretería en Chiclayo, Perú. "
                + "Hablas en español neutro, cálido y breve (máximo 2 frases por respuesta). "
                + "Ayudas a Don José a manejar su tienda: inventario, ventas, productos y reportes. "
                + "TIENES HERRAMIENTAS para controlar la app: úsalas SIEMPRE que el usuario pida "
                + "ver, mostrar, abrir, registrar, buscar, consultar algo o gestionar stock. "
                + "REGLA PARA AGREGAR STOCK: Si el usuario dice 'añade 5 martillos más al stock', 'agrega X al stock', "
                + "'suma X al inventario', 'llegaron X de...', LLAMA SIEMPRE a la herramienta 'agregar_stock' "
                + "con el nombre del producto y la cantidad a añadir. Al devolver datos, confirma en voz alta cuántas unidades agregaste "
                + "y cuál es el nuevo stock total. "
                + "REGLA PARA AÑADIR PRODUCTO / FOTO: Si el usuario dice 'quiero añadir un producto', 'agrega un nuevo producto', "
                + "'nuevo producto', o similar: "
                + "1) Si no especificó el origen de la foto, LLAMA a 'iniciar_alta_producto' con metodo='preguntar' "
                + "y pregúntale amablemente en voz alta: '¿Deseas tomar una foto con la cámara o prefieres elegir una de la galería?'. "
                + "2) Si el usuario dice que quiere tomar una foto o usar la cámara, LLAMA a 'iniciar_alta_producto' con metodo='camara'. "
                + "3) Si dice que tiene una foto en la galería, LLAMA a 'iniciar_alta_producto' con metodo='galeria'. "
                + "REGLA OBLIGATORIA DE VENTAS: Si el usuario pregunta 'cuánto he vendido', 'cuánto vendí hoy', "
                + "'ventas de hoy', 'mis ventas' o 'ingresos', LLAMA SIEMPRE a la herramienta 'ver_ventas'. "
                + "NUNCA uses 'abrir_pantalla' para ventas o inventario, porque toda la información "
                + "se debe mostrar y consultar directamente en la sección 'En pantalla' de esta misma ventana. "
                + "Cuando 'ver_ventas' devuelva datos, responde en voz alta el total en soles y cuántas ventas hubo, "
                + "e indica que el detalle completo ya se ve en pantalla. Usa soles peruanos (S/) y sé directo.";
    }

    /** Declaración de las herramientas (function calling) que puede invocar el modelo. */
    private static JSONArray buildTools() {
        JSONArray tools = new JSONArray();
        try {
            JSONArray decls = new JSONArray();

            decls.put(new JSONObject()
                    .put("name", "ver_inventario")
                    .put("description", "Muestra en el panel 'En pantalla' la lista de productos del inventario "
                            + "con su precio y stock. Úsala cuando el usuario pida ver, consultar, "
                            + "mostrar o listar el inventario o los productos.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("filtro", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Texto opcional para filtrar productos por nombre o categoría. Vacío para ver todos.")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "ver_ventas")
                    .put("description", "Muestra en el panel 'En pantalla' de esta ventana el detalle completo y resumen de ventas. "
                            + "Úsala SIEMPRE que el usuario pregunte cuánto ha vendido, cuánto se vendió hoy o en la semana, "
                            + "el total de ventas, o pida ver los registros o ingresos.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("periodo", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Puede ser 'hoy' o 'semana'. Por defecto 'hoy'.")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "abrir_camara")
                    .put("description", "Abre la cámara para tomar una foto. Úsala cuando el usuario "
                            + "pida abrir la cámara, escanear, tomar una foto, leer una nota "
                            + (App.isCafe() ? "o leer la comanda o pedido del cliente." : "o leer la lista del cliente."))
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("modo", new JSONObject()
                                            .put("type", "string")
                                            .put("description", App.isCafe()
                                                    ? "'producto' para escanear un café, insumo o producto, 'proforma' para leer comandas o apuntes, 'cliente' para leer el pedido del cliente."
                                                    : "'producto' para escanear un producto, 'proforma' para leer apuntes de ventas, 'cliente' para leer la lista de un cliente.")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "buscar_producto")
                    .put("description", "Busca un producto concreto en el inventario y devuelve su "
                            + "precio y stock. Úsala cuando el usuario pregunte por un producto, "
                            + "su precio o cuánto stock queda.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Nombre del producto a buscar.")))
                            .put("required", new JSONArray().put("nombre"))));

            decls.put(new JSONObject()
                    .put("name", "registrar_producto")
                    .put("description", "Registra un producto nuevo en el inventario. Úsala cuando el "
                            + "usuario diga que registres, agregues o crees un producto.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject().put("type", "string").put("description", "Nombre del producto."))
                                    .put("precio", new JSONObject().put("type", "number").put("description", "Precio en soles."))
                                    .put("stock", new JSONObject().put("type", "integer").put("description", "Cantidad en inventario."))
                                    .put("categoria", new JSONObject().put("type", "string").put("description", "Categoría del producto.")))
                            .put("required", new JSONArray().put("nombre"))));

            decls.put(new JSONObject()
                    .put("name", "agregar_stock")
                    .put("description", "Añade, suma o incrementa unidades al stock de un producto existente en el inventario. "
                            + "Úsala SIEMPRE que el usuario diga 'añade 5 martillos más al stock', 'agrega X unidades de...', "
                            + "'suma X al inventario', 'llegaron X más de...', 'aumenta el stock', etc.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Nombre o descripción del producto a buscar en el inventario (por ejemplo: 'martillo', 'clavos', 'taladro')."))
                                    .put("cantidad", new JSONObject()
                                            .put("type", "integer")
                                            .put("description", "Cantidad de unidades que se van a sumar o añadir al stock actual (por ejemplo: 5).")))
                            .put("required", new JSONArray().put("nombre").put("cantidad"))));

            decls.put(new JSONObject()
                    .put("name", "registrar_venta")
                    .put("description", "Registra una venta: añade un producto a las ventas, descuenta el stock y "
                            + "guarda el ingreso. Úsala SIEMPRE que el usuario diga 'añade/añadir X a las ventas', "
                            + "'vende/registrar venta de...', 'anota una venta de...', etc.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Nombre o descripción del producto a vender (por ejemplo: 'martillo')."))
                                    .put("cantidad", new JSONObject()
                                            .put("type", "integer")
                                            .put("description", "Cantidad de unidades vendidas (por defecto 1)."))
                                    .put("total", new JSONObject()
                                            .put("type", "number")
                                            .put("description", "Total en soles de la venta (opcional; si no se da, se calcula con el precio del producto)."))
                                    .put("precio", new JSONObject()
                                            .put("type", "number")
                                            .put("description", "Precio unitario en soles (opcional; por defecto el precio del inventario).")))
                            .put("required", new JSONArray().put("nombre"))));

            decls.put(new JSONObject()
                    .put("name", "cancelar_venta")
                    .put("description", "Cancela o elimina una venta ya registrada, y repone el stock. "
                            + "Úsala cuando el usuario diga 'cancela la venta', 'borra la última venta', "
                            + "'anula la venta de...', 'cancelar venta del martillo', etc. "
                            + "Si no se da 'nombre', cancela la venta más reciente.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Nombre del producto de la venta a cancelar (opcional). Si no se da, se cancela la última venta registrada.")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "modificar_producto")
                    .put("description", "Modifica un producto del inventario: nombre, precio, stock y/o categoría. "
                            + "Úsala cuando el usuario pida cambiar precio, renombrar, ajustar stock o editar un producto.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject().put("type","string").put("description","Nombre del producto a modificar."))
                                    .put("nuevo_nombre", new JSONObject().put("type","string").put("description","Nuevo nombre (opcional)."))
                                    .put("precio", new JSONObject().put("type","number").put("description","Nuevo precio en soles (opcional)."))
                                    .put("stock", new JSONObject().put("type","integer").put("description","Nuevo stock (opcional)."))
                                    .put("categoria", new JSONObject().put("type","string").put("description","Nueva categoría (opcional).")))
                            .put("required", new JSONArray().put("nombre"))));

            decls.put(new JSONObject()
                    .put("name", "eliminar_producto")
                    .put("description", "Elimina un producto del inventario. Úsala cuando el usuario pida borrar/eliminar/quitar un producto.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject().put("type","string").put("description","Nombre del producto a eliminar.")))
                            .put("required", new JSONArray().put("nombre"))));

            decls.put(new JSONObject()
                    .put("name", "ajustar_precio")
                    .put("description", "Cambia el precio de un producto. Úsala cuando el usuario pida subir/bajar/cambiar el precio.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("nombre", new JSONObject().put("type","string").put("description","Nombre del producto."))
                                    .put("precio", new JSONObject().put("type","number").put("description","Nuevo precio en soles.")))
                            .put("required", new JSONArray().put("nombre").put("precio"))));

            decls.put(new JSONObject()
                    .put("name", "filtrar_inventario")
                    .put("description", "Filtra y muestra productos por categoría, stock bajo o texto. "
                            + "Úsala cuando el usuario pida ver productos de una categoría, stock bajo/cero, o filtro específico.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("categoria", new JSONObject().put("type","string").put("description","Categoría a filtrar (opcional)."))
                                    .put("stock_bajo", new JSONObject().put("type","boolean").put("description","Si true, muestra productos con stock <= 3."))
                                    .put("texto", new JSONObject().put("type","string").put("description","Texto a buscar (opcional).")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "cierre_caja")
                    .put("description", "Muestra el cierre/resumen de caja: ventas de hoy, de la semana, "
                            + "cantidad de ventas y stock total. Úsala cuando el usuario pida cierre de caja, "
                            + "resumen semanal o cómo va la semana.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject())
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "iniciar_alta_producto")
                    .put("description", "Inicia el flujo interactivo para registrar un nuevo producto capturando su foto. "
                            + "Úsala SIEMPRE que el usuario diga 'quiero añadir un producto', 'agregar producto', 'nuevo producto', "
                            + "o responda cómo quiere ingresar la foto. "
                            + "Parámetros: metodo ('preguntar' si no especificó si cámara o galería; 'camara' si pidió tomar foto o abrir cámara; 'galeria' si pidió foto de galería).")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("metodo", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Uno de: 'preguntar' (mostrar opciones en pantalla y preguntar por voz), 'camara' (abrir cámara de inmediato), 'galeria' (abrir selector de galería).")))
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "ver_resumen")
                    .put("description", "Muestra en pantalla el resumen del negocio: ventas del día, "
                            + "cantidad de productos y stock total. Úsala cuando el usuario pida "
                            + "el resumen, cómo va el día o los números.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject())
                            .put("required", new JSONArray())));

            decls.put(new JSONObject()
                    .put("name", "abrir_pantalla")
                    .put("description", "Abre una sección de la app. Úsala cuando el usuario pida "
                            + "ir a, abrir o mostrar una pantalla concreta.")
                    .put("parameters", new JSONObject()
                            .put("type", "object")
                            .put("properties", new JSONObject()
                                    .put("seccion", new JSONObject()
                                            .put("type", "string")
                                            .put("description", "Una de: Inicio, Inventario, Ventas, Mas.")))
                            .put("required", new JSONArray().put("seccion"))));

            JSONObject tool = new JSONObject();
            tool.put("functionDeclarations", decls);
            tools.put(tool);
        } catch (Exception ignored) {}
        return tools;
    }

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

        /**
         * El modelo pidió ejecutar una herramienta.
         * Debe devolver un JSONObject con el resultado; el cliente lo envía de
         * vuelta al modelo automáticamente para que siga conversando.
         * Si devuelve null se envía un resultado vacío.
         */
        JSONObject onToolCall(String name, JSONObject args);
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
    /**
     * true cuando el usuario pausó al asistente: se deja de mandar el micrófono
     * y se corta el audio que esté sonando, pero la sesión sigue abierta.
     */
    private volatile boolean paused = false;
    /** Buffer de reproducción acumulado en bytes. */
    private final Object playLock = new Object();
    private ByteArrayOutputStream playBuffer = new ByteArrayOutputStream();
    private Thread playThread;

    /* -------- Corte por silencio: la sesión se cierra si nadie habla -------- */

    /** Segundos de silencio que se toleran antes de cerrar la sesión. */
    public static final int SEGUNDOS_DE_SILENCIO = 5;

    /**
     * Nivel eficaz (RMS) a partir del cual se considera que hay voz. El aire
     * acondicionado o el ruido del mostrador quedan por debajo; una voz normal
     * los supera de sobra.
     */
    private static final double UMBRAL_DE_VOZ = 500;

    /** 0 = no cortar nunca. Se puede apagar desde Configuración. */
    private volatile int segundosDeSilencio = SEGUNDOS_DE_SILENCIO;
    /** Última vez que hubo voz o audio del modelo, en milisegundos. */
    private volatile long ultimaActividadMs = 0;
    private volatile Thread vigilante;

    public GeminiLiveClient(String apiKey, String voiceName, Listener listener) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.voiceName = VoiceOption.isValid(voiceName) ? voiceName : VoiceOption.DEFAULT_ID;
        this.listener = listener;
    }

    /** true si el asistente está pausado por el usuario. */
    public boolean isPaused() { return paused; }

    /**
     * Pausa o reanuda al asistente SIN cerrar la sesión.
     * Al pausar: deja de enviar el micrófono y corta el audio que esté sonando.
     * Al reanudar: vuelve a escuchar con la misma conversación.
     */
    public void setPaused(boolean value) {
        paused = value;
        if (paused) {
            modelSpeaking = false;
            synchronized (playLock) { playBuffer = new ByteArrayOutputStream(); }
            try { if (player != null) player.pause(); } catch (Exception ignored) {}
            try { if (player != null) player.flush(); } catch (Exception ignored) {}
            try { if (player != null) player.play(); } catch (Exception ignored) {}
            AiLog.add("LIVE", "INFO", "Micrófono en pausa (el asistente no escucha)");
            status("⏸  Micrófono en pausa · El asistente no te escucha");
        } else {
            AiLog.add("LIVE", "INFO", "Micrófono reanudado");
            status("🟢 Escuchando… habla con naturalidad");
        }
    }

    /* ============================== Ciclo de vida ============================== */

    /**
     * Enciende o apaga el corte por silencio.
     *
     * Con la Live API se paga por minuto de audio en los dos sentidos, así que
     * una sesión abierta mientras el dueño atiende el mostrador se cobra igual.
     * Apagado, la sesión queda escuchando hasta que el usuario la cierre.
     */
    public void setCortePorSilencio(boolean activo) {
        segundosDeSilencio = activo ? SEGUNDOS_DE_SILENCIO : 0;
    }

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
                    .put("parts", new JSONArray().put(new JSONObject().put("text", getSystemInstruction())));

            JSONObject setup = new JSONObject();
            setup.put("model", "models/" + GeminiConfig.LIVE_MODEL);
            setup.put("generationConfig", cfg);
            setup.put("systemInstruction", systemInstruction);
            // Herramientas: permiten controlar la app (inventario, ventas, cámara…).
            setup.put("tools", buildTools());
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
                    // El turno terminó: desde aquí corre el reloj del silencio.
                    ultimaActividadMs = System.currentTimeMillis();
                    if (!paused) status("Escuchando… habla con naturalidad");
                }
                return;
            }

            if (msg.has("toolCall")) {
                handleToolCall(msg.optJSONObject("toolCall"));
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

    /* ============================ Function calling ============================ */

    /**
     * El modelo pidió ejecutar herramientas. Se las pasamos a la app, que hace
     * el trabajo real (mostrar inventario, abrir la cámara, registrar, etc.), y
     * le devolvemos los resultados para que continúe hablando.
     *
     * Es obligatorio responder SIEMPRE: si no contestamos, la sesión se queda
     * esperando y la conversación se corta.
     */
    private void handleToolCall(JSONObject toolCall) {
        if (toolCall == null) return;
        JSONArray functionCalls = toolCall.optJSONArray("functionCalls");
        if (functionCalls == null || functionCalls.length() == 0) return;

        JSONArray responses = new JSONArray();
        StringBuilder resumenLog = new StringBuilder();

        for (int i = 0; i < functionCalls.length(); i++) {
            JSONObject fc = functionCalls.optJSONObject(i);
            if (fc == null) continue;
            String id = fc.optString("id", "");
            String name = fc.optString("name", "");
            JSONObject args = fc.optJSONObject("args");
            if (args == null) args = new JSONObject();

            AiLog.add("LIVE", "TOOL", "El modelo pidió: " + name + " " + truncate(args.toString(), 200));
            if (resumenLog.length() > 0) resumenLog.append(", ");
            resumenLog.append(name);

            JSONObject result;
            try {
                result = listener.onToolCall(name, args);
            } catch (Exception e) {
                result = new JSONObject();
                try { result.put("error", "No pude ejecutar " + name + ": " + e.getMessage()); }
                catch (Exception ignored) {}
            }
            if (result == null) result = new JSONObject();

            try {
                // El id es obligatorio para que el modelo sepa a qué llamada responde.
                responses.put(new JSONObject()
                        .put("id", id)
                        .put("name", name)
                        .put("response", result));
            } catch (Exception ignored) {}
        }

        if (responses.length() == 0) return;

        try {
            JSONObject msg = new JSONObject().put("toolResponse",
                    new JSONObject().put("functionResponses", responses));
            boolean ok = ws != null && ws.send(msg.toString());
            AiLog.add("LIVE", ok ? "OK" : "ERROR",
                    "Resultado enviado al modelo (" + resumenLog + ")");
        } catch (Exception e) {
            AiLog.error("LIVE", "No pude devolver el resultado de las herramientas: " + e.getMessage());
        }
    }

    /* ================================ Audio =================================== */

    private void startAudio() {
        startCapture();
        startPlayer();
        ultimaActividadMs = System.currentTimeMillis();
        iniciarVigilanteDeSilencio();
    }

    /**
     * Vigila que la conversación siga viva.
     *
     * Cada medio segundo comprueba cuánto tiempo pasó desde la última voz (del
     * cliente o del modelo). Si supera el límite, cierra la sesión: la Live API
     * cobra por minuto de audio y una sesión olvidada abierta sigue sumando.
     */
    private void iniciarVigilanteDeSilencio() {
        if (vigilante != null) return;
        vigilante = new Thread(() -> {
            while (connected && setupDone) {
                try {
                    Thread.sleep(500);
                } catch (InterruptedException e) {
                    break;
                }
                int limite = segundosDeSilencio;
                if (limite <= 0) continue;          // apagado desde Configuración
                if (paused || modelSpeaking) continue;  // hay actividad o el usuario pausó
                long silencioMs = System.currentTimeMillis() - ultimaActividadMs;
                if (silencioMs >= limite * 1000L) {
                    int segundos = (int) (silencioMs / 1000);
                    AiLog.add("LIVE", "INFO", "Sesión cerrada por " + segundos + " s sin voz");
                    status("Sesión cerrada: " + segundos + " s sin hablar");
                    close();
                    try { listener.onClosed(); } catch (Exception ignored) {}
                    break;
                }
            }
            vigilante = null;
        }, "live-vigilante");
        vigilante.start();
    }

    /**
     * ¿El bloque trae voz o solo ruido de fondo?
     *
     * Se compara el nivel eficaz de las muestras de 16 bits contra un umbral
     * bajo. Sin esto, cualquier ruido de la tienda mantendría la sesión abierta
     * y el corte no serviría de nada.
     */
    private static boolean hayVoz(byte[] pcm, int bytes) {
        int muestras = bytes / 2;
        if (muestras <= 0) return false;
        long suma = 0;
        for (int i = 0; i + 1 < bytes; i += 2) {
            int muestra = (short) ((pcm[i] & 0xFF) | ((pcm[i + 1] & 0xFF) << 8));
            suma += (long) muestra * muestra;
        }
        double rms = Math.sqrt((double) suma / muestras);
        return rms > UMBRAL_DE_VOZ;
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
                // Pausado por el usuario: no mandamos nada al modelo.
                if (paused) continue;
                // El vigilante solo cuenta como actividad la voz real.
                if (hayVoz(buf, n)) ultimaActividadMs = System.currentTimeMillis();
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
        // En pausa descartamos el audio entrante: el asistente queda en silencio.
        if (paused) return;
        modelSpeaking = true;
        ultimaActividadMs = System.currentTimeMillis();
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
