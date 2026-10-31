package com.example.miniapp;

import android.util.Log;

import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Reporta a CEA GROUP el consumo de IA de este equipo.
 *
 * Es lo que alimenta la columna "gasto en IA" del módulo Gestión Empresarial.
 * Se envía sin bloquear la app y sin interrumpir al usuario: si falla, el
 * consumo de ese día se pierde, pero la función de IA sigue funcionando. Es un
 * reporte de control, no un requisito para operar.
 *
 * Se identifica con el identificador del negocio y una clave de reporte
 * (credencial de dispositivo), no con la contraseña del usuario.
 */
public final class ReporteConsumo {

    private static final String TAG = "ReporteConsumo";
    private static final int TIMEOUT_MS = 15000;

    private ReporteConsumo() {}

    public static boolean estaConfigurado() {
        return !BuildConfig.MINIAPP_API_URL.isEmpty()
                && !identificadorNegocio().isEmpty()
                && !BuildConfig.MINIAPP_CLAVE_REPORTE.isEmpty();
    }

    /**
     * Identificador del negocio con el que se reporta.
     *
     * Manda el de la sesión iniciada: si alguien entra con otro cliente, el
     * consumo tiene que ir a ese cliente y no al que quedó fijo en la compilación.
     */
    private static String identificadorNegocio() {
        String deSesion = SesionMiniapp.identificador(App.get());
        return deSesion == null || deSesion.isEmpty() ? BuildConfig.MINIAPP_IDENTIFICADOR : deSesion;
    }

    /**
     * Envía una llamada de IA.
     *
     * @param proveedor "gemini" (hoy el único proveedor de IA de la app)
     * @param modelo    identificador del modelo usado
     * @param tipo      "texto", "vision", "imagen" o "voz"
     * @param clave     "gratis" o "pago"; vacío si el proveedor no distingue
     * @param unidades  tokens consumidos; 0 si no se mide
     * @param costoUsd  costo calculado con la tarifa vigente; 0 si es gratis
     */
    public static void registrar(final String proveedor, final String modelo, final String tipo,
                                 final String clave, final int llamadas,
                                 final double unidades, final double costoUsd) {
        if (!estaConfigurado()) return;

        new Thread(() -> {
            HttpURLConnection conexion = null;
            try {
                JSONObject cuerpo = new JSONObject();
                cuerpo.put("proveedor", proveedor);
                cuerpo.put("modelo", modelo == null ? "" : modelo);
                cuerpo.put("tipo", tipo == null ? "texto" : tipo);
                cuerpo.put("clave", clave == null ? "" : clave);
                cuerpo.put("llamadas", Math.max(1, llamadas));
                cuerpo.put("unidades", Math.max(0, unidades));
                cuerpo.put("costo_usd", Math.max(0, costoUsd));

                String url = BuildConfig.MINIAPP_API_URL.replaceAll("/+$", "") + "/miniapp/consumo";
                conexion = (HttpURLConnection) new URL(url).openConnection();
                conexion.setRequestMethod("POST");
                conexion.setConnectTimeout(TIMEOUT_MS);
                conexion.setReadTimeout(TIMEOUT_MS);
                conexion.setDoOutput(true);
                conexion.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                conexion.setRequestProperty("X-Negocio-Id", identificadorNegocio());
                conexion.setRequestProperty("X-Clave-Reporte", BuildConfig.MINIAPP_CLAVE_REPORTE);

                OutputStream salida = conexion.getOutputStream();
                salida.write(cuerpo.toString().getBytes(StandardCharsets.UTF_8));
                salida.close();

                int codigo = conexion.getResponseCode();
                if (codigo >= 300) {
                    Log.w(TAG, "El reporte de consumo devolvió HTTP " + codigo);
                }
            } catch (Exception e) {
                // Silencioso a propósito: el reporte nunca debe romper una venta.
                Log.w(TAG, "No se pudo reportar consumo: " + e.getMessage());
            } finally {
                if (conexion != null) conexion.disconnect();
            }
        }).start();
    }

    /**
     * Atajo para una llamada de texto del nivel gratuito.
     *
     * El costo va en cero a propósito: la clave gratuita consume cuota, no
     * factura. Las llamadas que sí cuestan dinero (imágenes y la clave de pago)
     * se reportan desde GeminiClient con el costo que devuelve TarifaGemini,
     * porque son las únicas que conocen los tokens de la respuesta.
     */
    public static void registrarLlamadaGratuita(String proveedor, String modelo,
                                                String tipo, double unidades) {
        registrar(proveedor, modelo, tipo, "gratis", 1, unidades, 0);
    }
}
