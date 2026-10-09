package com.example.miniapp;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.text.Html;
import android.text.method.ScrollingMovementMethod;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.Date;
import java.util.Deque;
import java.util.Locale;

/**
 * Log central de todas las llamadas a la IA (texto, OCR, dictado JSON e imagen).
 * Guarda las últimas entradas en memoria y las muestra en un diálogo de debug.
 * También espeja cada entrada a Logcat con el tag "AiLog".
 */
public final class AiLog {
    public static final String TAG = "AiLog";
    private static final int MAX = 60;
    private static final Deque<String> ENTRIES = new ArrayDeque<>();
    private static final SimpleDateFormat F =
            new SimpleDateFormat("HH:mm:ss", Locale.US);

    private AiLog() {}

    /** Registra una operación. status: OK / ERROR / INFO. */
    public static synchronized void add(String op, String status, String detail) {
        String line = F.format(new Date())
                + "  [" + status + "] " + op
                + (detail == null || detail.isEmpty() ? "" : "\n      " + detail);
        ENTRIES.addFirst(line);
        while (ENTRIES.size() > MAX) ENTRIES.removeLast();
        android.util.Log.d(TAG, op + " -> " + status + " " + detail);
    }

    /** Registra una petición saliente (recorta imágenes base64 para no llenar la vista). */
    public static synchronized void request(String op, String url, String body) {
        String b = body == null ? "" : body;
        // Corta los bloques base64 para que el log sea legible.
        b = b.replaceAll("\"data\"\\s*:\\s*\"[A-Za-z0-9+/=]{80,}\"",
                "\"data\":\"<base64 \" + ... + \">\"");
        if (b.length() > 700) b = b.substring(0, 700) + "…";
        add(op, "REQ", shortUrl(url) + "\n      " + b);
    }

    /** Registra la respuesta HTTP. */
    public static synchronized void response(String op, int code, long ms, String body) {
        String b = body == null ? "" : body;
        b = b.replaceAll("\"data\"\\s*:\\s*\"[A-Za-z0-9+/=]{80,}\"", "\"data\":\"<base64>\"");
        if (b.length() > 900) b = b.substring(0, 900) + "…";
        add(op, code >= 200 && code < 300 ? "OK" : "HTTP " + code,
                ms + " ms\n      " + b);
    }

    /** Registra un fallo (red o de lógica). */
    public static synchronized void error(String op, String msg) {
        add(op, "ERROR", msg);
    }

    private static String shortUrl(String url) {
        if (url == null) return "";
        int i = url.indexOf("/models/");
        String u = i >= 0 ? url.substring(i + 1) : url;
        int j = u.indexOf(":");
        return j > 0 ? u.substring(0, j) : u;
    }

    /** Devuelve el log como texto plano (para copiar/compartir). */
    public static synchronized String dump() {
        if (ENTRIES.isEmpty()) return "(sin llamadas a la IA todavía)";
        StringBuilder sb = new StringBuilder();
        for (String s : ENTRIES) sb.append(s).append("\n\n");
        return sb.toString();
    }

    public static synchronized void clear() { ENTRIES.clear(); }

    /** Comparte el log actual como texto (WhatsApp, correo, etc.). */
    public static void share(Activity act) {
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(android.content.Intent.EXTRA_SUBJECT, "Log de IA · Manos a la Obra");
        i.putExtra(android.content.Intent.EXTRA_TEXT, dump());
        act.startActivity(android.content.Intent.createChooser(i, "Compartir log de IA"));
    }

    /** Diálogo de debug con el log, scroll y botones. */
    public static void show(Activity act) {
        TextView tv = new TextView(act);
        tv.setText(Html.fromHtml("<b>Registro de llamadas a la IA</b><br><br>"
                + escape(dump())));
        tv.setTextColor(Color.rgb(30, 48, 38));
        tv.setTextSize(12);
        tv.setTypeface(Typeface.MONOSPACE);
        tv.setPadding(32, 24, 32, 24);
        tv.setMovementMethod(new ScrollingMovementMethod());

        AlertDialog d = new AlertDialog.Builder(act)
                .setTitle("🧪 Log de IA")
                .setView(tv)
                .setPositiveButton("Cerrar", null)
                .setNeutralButton("Compartir", (x, y) -> share(act))
                .setNegativeButton("Limpiar", (x, y) -> clear())
                .create();
        d.show();
        // Alto máximo para que no ocupe toda la pantalla.
        if (d.getWindow() != null) {
            d.getWindow().setLayout(
                    (int) (act.getResources().getDisplayMetrics().widthPixels * 0.94),
                    (int) (act.getResources().getDisplayMetrics().heightPixels * 0.7));
        }
    }

    private static String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
