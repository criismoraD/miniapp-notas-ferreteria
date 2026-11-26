package com.example.miniapp;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * Preferencias del negocio: nombre comercial y generador de imágenes.
 *
 * Se guardan en las mismas preferencias que usa la pantalla principal, que
 * están separadas por rubro (`ferreteria` / `negocio_cafe`). Así una misma
 * instalación puede tener una ferretería y una cafetería con nombres distintos.
 */
public final class ConfiguracionNegocio {

    private static final String CLAVE_NOMBRE = "negocio_nombre";
    private static final String CLAVE_GENERADOR = "generador_imagenes";
    private static final String CLAVE_CORTE_SILENCIO = "corte_por_silencio";

    private ConfiguracionNegocio() {}

    /** Nombre por defecto cuando el usuario todavía no ha escrito el suyo. */
    public static String nombrePorDefecto(boolean esCafe) {
        return esCafe ? "Café Don José" : "Manos a la Obra";
    }

    private static SharedPreferences preferencias(Context contexto) {
        String archivo = App.isCafe() ? "negocio_cafe" : "ferreteria";
        return contexto.getSharedPreferences(archivo, Context.MODE_PRIVATE);
    }

    /** Nombre configurado, o cadena vacía si aún no se preguntó. */
    public static String nombre(Context contexto) {
        String guardado = preferencias(contexto).getString(CLAVE_NOMBRE, "");
        return guardado == null ? "" : guardado.trim();
    }

    public static boolean tieneNombre(Context contexto) {
        return !nombre(contexto).isEmpty();
    }

    public static void guardarNombre(Context contexto, String nombre) {
        String limpio = nombre == null ? "" : nombre.trim();
        preferencias(contexto).edit().putString(CLAVE_NOMBRE, limpio).apply();
    }

    /**
     * Generador de imágenes de catálogo.
     *
     * Apagado por defecto a propósito: cada imagen generada cuesta neuronas de
     * Workers AI (o tokens de Gemini si se usa el respaldo), y para el catálogo
     * de una ferretería la foto real del producto sirve perfectamente. Apagado,
     * la app guarda la foto tal cual y la IA solo extrae los datos del producto.
     */
    public static boolean generadorImagenesActivo(Context contexto) {
        return preferencias(contexto).getBoolean(CLAVE_GENERADOR, false);
    }

    public static void activarGeneradorImagenes(Context contexto, boolean activo) {
        preferencias(contexto).edit().putBoolean(CLAVE_GENERADOR, activo).apply();
    }

    /**
     * Cortar la conversación en vivo cuando nadie habla.
     *
     * Encendido por defecto: la Live API cobra por minuto de audio en los dos
     * sentidos, así que una sesión abierta mientras el dueño atiende el mostrador
     * se paga igual. A los 5 segundos de silencio se cierra sola y deja de contar.
     *
     * Se puede apagar para una demostración donde el asistente deba quedarse
     * escuchando sin interrupción.
     */
    public static boolean cortePorSilencioActivo(Context contexto) {
        return preferencias(contexto).getBoolean(CLAVE_CORTE_SILENCIO, true);
    }

    public static void activarCortePorSilencio(Context contexto, boolean activo) {
        preferencias(contexto).edit().putBoolean(CLAVE_CORTE_SILENCIO, activo).apply();
    }
}
