package com.example.miniapp;

import java.util.ArrayList;
import java.util.List;

/**
 * Catálogo OFICIAL de las 30 voces prediseñadas de estudio ("Studio prebuilt voices")
 * de Gemini Live / TTS, tomadas de la documentación oficial:
 *   https://ai.google.dev/gemini-api/docs/speech-generation  (sección "Voces prediseñadas")
 *   https://ai.google.dev/gemini-api/docs/models/gemini-3.8-live
 *
 * El campo {@link #id} es EXACTAMENTE el valor que se envía en
 *   setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName
 * tal como lo exige la Live API (BidiGenerateContent).
 *
 * Nota: la app NO usa una voz "predefinida por defecto" del sistema; la voz
 * elegida aquí se manda explícitamente en el mensaje de setup del WebSocket.
 */
public final class VoiceOption {
    public final String id;      // nombre exacto para voiceName (p. ej. "Zephyr")
    public final String style;   // carácter/tono oficial (traducido)
    public final String gender;  // "F" femenina · "M" masculina
    public final String emoji;

    public VoiceOption(String id, String style, String gender, String emoji) {
        this.id = id;
        this.style = style;
        this.gender = gender;
        this.emoji = emoji;
    }

    /** Etiqueta visible: "Zephyr · Brillante". */
    public String label() {
        return id + " · " + style;
    }

    /** Descripción corta para la lista. */
    public String traits() {
        return (gender.equals("F") ? "Voz femenina" : "Voz masculina") + " · " + style;
    }

    /** Las 30 voces prediseñadas oficiales, en el orden de la documentación. */
    public static List<VoiceOption> all() {
        List<VoiceOption> v = new ArrayList<>();
        v.add(new VoiceOption("Zephyr", "Brillante", "F", "🌤"));
        v.add(new VoiceOption("Puck", "Optimista", "M", "🎈"));
        v.add(new VoiceOption("Charon", "Informativa", "M", "📚"));
        v.add(new VoiceOption("Kore", "Firme", "F", "🎯"));
        v.add(new VoiceOption("Fenrir", "Excitabilidad", "M", "🐺"));
        v.add(new VoiceOption("Leda", "Juvenil", "F", "🕊"));
        v.add(new VoiceOption("Orus", "Firme", "M", "🎙"));
        v.add(new VoiceOption("Aoede", "Breezy / fresca", "F", "🎵"));
        v.add(new VoiceOption("Callirrhoe", "Voz tranquila", "F", "🌊"));
        v.add(new VoiceOption("Autonoe", "Brillo", "F", "✨"));
        v.add(new VoiceOption("Enceladus", "Con respiración", "M", "💨"));
        v.add(new VoiceOption("Iapetus", "Clara", "M", "🔎"));
        v.add(new VoiceOption("Umbriel", "Relajada", "M", "🍃"));
        v.add(new VoiceOption("Algieba", "Suave", "M", "🧊"));
        v.add(new VoiceOption("Despina", "Suave", "F", "🫧"));
        v.add(new VoiceOption("Erinome", "Clara", "F", "💎"));
        v.add(new VoiceOption("Algenib", "Arenosa / rasposa", "M", "🏜"));
        v.add(new VoiceOption("Rasalgethi", "Informativa", "M", "🗂"));
        v.add(new VoiceOption("Laomedeia", "Optimista", "F", "🌟"));
        v.add(new VoiceOption("Achernar", "Suave", "F", "🌙"));
        v.add(new VoiceOption("Alnilam", "Firme", "M", "🪨"));
        v.add(new VoiceOption("Schedar", "Pareja / neutra", "M", "⚖️"));
        v.add(new VoiceOption("Gacrux", "Madura", "F", "🍷"));
        v.add(new VoiceOption("Pulcherrima", "Directa", "F", "🚀"));
        v.add(new VoiceOption("Achird", "Amigable", "M", "🤝"));
        v.add(new VoiceOption("Zubenelgenubi", "Casual", "M", "😎"));
        v.add(new VoiceOption("Vindemiatrix", "Gentil", "F", "🌷"));
        v.add(new VoiceOption("Sadachbia", "Animada", "M", "🎉"));
        v.add(new VoiceOption("Sadaltager", "Conocedora", "M", "🧠"));
        v.add(new VoiceOption("Sulafat", "Cálida", "F", "🔥"));
        return v;
    }

    /** Voz por defecto recomendada para español neutro. */
    public static final String DEFAULT_ID = "Aoede";

    /** Devuelve la opción por id; si no existe, devuelve la voz por defecto. */
    public static VoiceOption byId(String id) {
        for (VoiceOption o : all()) if (o.id.equalsIgnoreCase(id)) return o;
        return byIdOrNull(DEFAULT_ID) == null ? all().get(0) : byIdOrNull(DEFAULT_ID);
    }

    private static VoiceOption byIdOrNull(String id) {
        for (VoiceOption o : all()) if (o.id.equalsIgnoreCase(id)) return o;
        return null;
    }

    /** ¿El id corresponde a una voz oficial? (validación defensiva) */
    public static boolean isValid(String id) {
        return byIdOrNull(id) != null;
    }
}
