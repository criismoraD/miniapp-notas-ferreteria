package com.example.miniapp;

import com.example.miniapp.Glass;

/**
 * Giro / rubro del negocio. Funciona igual que los "skins" de {@link Glass}:
 * un identificador persistido que cambia el catálogo sembrado, el fondo de
 * pantalla y —sobre todo— la instrucción de sistema del asistente de voz.
 *
 * 0 = Ferretería (por defecto) · 1 = Venta de café.
 */
public final class Rubro {

    private Rubro() {}

    public static final int FERRETERIA = 0;
    public static final int CAFE = 1;

    /** Nombre legible del rubro para la cabecera y los selectores. */
    public static String label(int rubro) {
        return rubro == CAFE ? "Venta de café" : "Ferretería";
    }

    /** Subtítulo de la cabecera, p. ej. "Venta de café · Chiclayo". */
    public static String subtitle(int rubro) {
        return label(rubro) + " · Chiclayo";
    }

    /**
     * Fondo de pantalla según rubro (y skin, para ferretería clásica CAT).
     * Para café se usa siempre el patrón de café, sin importar el skin.
     */
    public static int patternDrawable(int rubro, int skin) {
        if (rubro == CAFE) return R.drawable.bg_tool_pattern_cafe;
        return skin == Glass.SKIN_CLASICO
                ? R.drawable.bg_tool_pattern_cat
                : R.drawable.bg_tool_pattern;
    }

    /** Frase del negocio para los prompts de la IA ("una ferretería en Chiclayo, Perú"). */
    public static String businessPhrase(int rubro) {
        return rubro == CAFE
                ? "una cafetería (venta de café) en Chiclayo, Perú"
                : "una ferretería en Chiclayo, Perú";
    }

    /** Sustantivo del giro ("ferretería" / "cafetería") para los prompts. */
    public static String businessNoun(int rubro) {
        return rubro == CAFE ? "cafetería" : "ferretería";
    }

    /** Categorías esperadas del rubro (las usa el análisis de fotos de producto). */
    public static String categories(int rubro) {
        return rubro == CAFE
                ? "Granos y molido, Café preparado, Tés e infusiones, Chocolate, Accesorios, Snacks"
                : "Herramientas, Eléctricos, Fijaciones, Pinturas, Plomería";
    }
}
