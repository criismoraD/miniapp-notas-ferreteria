package com.example.miniapp;

/**
 * Precio de cada llamada a Gemini, en dólares.
 *
 * El backoffice muestra "gasto en IA" por cliente, y ese número solo sirve si
 * la app manda el costo real. Gemini devuelve en `usageMetadata` cuántos tokens
 * consumió la respuesta —incluidos los de imagen—, así que el costo se calcula
 * con los tokens de esa llamada y no con una estimación fija.
 *
 * TARIFAS: dólares por millón de tokens, nivel estándar (sin lote ni prioridad),
 * según la lista oficial de precios de la API de Gemini consultada el 31/10/2026.
 * Si Google cambia un precio, se actualiza aquí y se vuelve a compilar: es el
 * único sitio donde vive la tarifa.
 *
 * Por qué las imágenes necesitan tarifa propia: un modelo de imagen no cobra
 * como uno de texto. `gemini-3.1-flash-lite-image` cobra la imagen generada a
 * 30 USD por millón de tokens de salida (una imagen de 1K son ~1120 tokens, o
 * sea ~0.034 USD), mientras que su texto de salida va a 1.50 USD por millón.
 * Mezclar ambas tarifas daría un gasto diez veces menor al real.
 */
public final class TarifaGemini {

    private TarifaGemini() {}

    private static final double POR_MILLON = 1_000_000.0;

    /**
     * Tokens que ocupa una imagen de 1K (1024×1024).
     *
     * Solo se usa cuando la respuesta no trae el desglose de tokens: es mejor
     * un costo aproximado y documentado que registrar una imagen de pago en
     * cero, que es lo que hacía que el panel mostrara USD 0.00 con imágenes
     * generadas.
     */
    private static final int TOKENS_IMAGEN_1K = 1120;

    /** Tarifa de un modelo: entrada, salida de texto y salida de imagen. */
    private static final class Precio {
        final double entrada;
        final double salidaTexto;
        final double salidaImagen;

        Precio(double entrada, double salidaTexto, double salidaImagen) {
            this.entrada = entrada;
            this.salidaTexto = salidaTexto;
            this.salidaImagen = salidaImagen;
        }
    }

    // Modelos de IMAGEN (clave de pago obligatoria: no tienen nivel gratuito).
    private static final Precio IMAGEN_LITE = new Precio(0.25, 1.50, 30.00);
    private static final Precio IMAGEN_COMPLETA = new Precio(0.50, 3.00, 60.00);

    // Modelos de TEXTO y VISIÓN.
    private static final Precio FLASH_LITE_35 = new Precio(0.30, 2.50, 0);
    private static final Precio FLASH_LITE_31 = new Precio(0.25, 1.50, 0);
    private static final Precio FLASH_LITE_25 = new Precio(0.10, 0.40, 0);
    // Gemma en la API de Gemini no se factura: entra por el nivel gratuito.
    private static final Precio SIN_COSTO = new Precio(0, 0, 0);

    /**
     * Tarifa del modelo. Si aparece un modelo nuevo que no está en la lista se
     * usa la de flash-lite, que es la más barata: subestimar antes que inflar
     * el gasto de un cliente con un precio inventado.
     */
    private static Precio precioDe(String modelo) {
        String id = modelo == null ? "" : modelo.trim().toLowerCase();

        if (id.contains("flash-image") && !id.contains("lite")) return IMAGEN_COMPLETA;
        if (id.contains("image")) return IMAGEN_LITE;

        if (id.startsWith("gemma")) return SIN_COSTO;
        if (id.contains("3.5")) return FLASH_LITE_35;
        if (id.contains("3.1")) return FLASH_LITE_31;
        if (id.contains("2.5")) return FLASH_LITE_25;
        return FLASH_LITE_31;
    }

    /** ¿Este modelo cobra por imagen generada? */
    public static boolean generaImagenesDePago(String modelo) {
        return precioDe(modelo).salidaImagen > 0;
    }

    /**
     * Costo en dólares de una llamada.
     *
     * @param modelo            id del modelo que respondió (no el que se pidió)
     * @param tokensEntrada     tokens de la petición (promptTokenCount)
     * @param tokensSalidaTexto tokens de texto de la respuesta
     * @param tokensSalidaImagen tokens de imagen de la respuesta
     * @return costo en USD; 0 si el modelo es gratuito
     */
    public static double costo(String modelo, int tokensEntrada,
                               int tokensSalidaTexto, int tokensSalidaImagen) {
        Precio precio = precioDe(modelo);

        int entrada = Math.max(0, tokensEntrada);
        int texto = Math.max(0, tokensSalidaTexto);
        int imagen = Math.max(0, tokensSalidaImagen);

        // Un modelo de imagen que respondió con imagen pero sin desglose de
        // tokens se cobra como una imagen de 1K.
        if (precio.salidaImagen > 0 && imagen == 0) imagen = TOKENS_IMAGEN_1K;

        double costo = (entrada * precio.entrada
                + texto * precio.salidaTexto
                + imagen * precio.salidaImagen) / POR_MILLON;

        return redondear(costo);
    }

    /**
     * Costo por imagen suelta, para mostrar en pantalla o registrar a mano.
     * Con la tarifa vigente son ~0.034 USD en el modelo lite.
     */
    public static double costoDeUnaImagen(String modelo) {
        return costo(modelo, 0, 0, TOKENS_IMAGEN_1K);
    }

    /**
     * Seis decimales, que es la precisión de la columna `costo_usd` del
     * backoffice (NUMERIC(12,6)). Redondear aquí evita que el reporte mande
     * cifras que la base recorta por su cuenta.
     */
    private static double redondear(double valor) {
        return Math.round(valor * 1_000_000.0) / 1_000_000.0;
    }
}
