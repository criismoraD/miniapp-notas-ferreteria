package com.example.miniapp;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.pdf.PdfDocument;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Genera un PDF de reporte de ventas con la API nativa PdfDocument.
 * Sin librerías externas. Pensado para compartir por WhatsApp o imprimir.
 */
public final class ReportPdf {
    private static final int PAGE_W = 595;   // ancho A4 en puntos (72dpi)
    private static final int PAGE_H = 842;   // alto A4 en puntos
    private static final int MARGIN = 40;

    private static final int GREEN = Color.rgb(24, 76, 58);
    private static final int INK = Color.rgb(30, 48, 38);
    private static final int MUTED = Color.rgb(118, 128, 120);
    private static final int LINE = Color.rgb(232, 235, 229);
    private static final int LIME = Color.rgb(216, 240, 120);

    private ReportPdf() {}

    public interface Done {
        void onOk(File file);
        void onError(String message);
    }

    /** Crea el PDF en caché y lo devuelve por callback (en el hilo actual). */
    public static void build(List<Sale> sales, double grandTotal, Done cb) {
        try {
            PdfDocument doc = new PdfDocument();
            Paint title = text(26, INK, true);
            Paint sub = text(13, MUTED, false);
            Paint big = text(34, GREEN, true);
            Paint rowName = text(13, INK, false);
            Paint rowMeta = text(11, MUTED, false);
            Paint rowAmt = text(13, INK, true);
            Paint lineP = new Paint();
            lineP.setColor(LINE);
            lineP.setStrokeWidth(1);

            PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, 1).create();
            PdfDocument.Page page = doc.startPage(info);
            Canvas c = page.getCanvas();
            int y = MARGIN + 20;

            c.drawText("Manos a la Obra", MARGIN, y, title); y += 26;
            c.drawText("Reporte de ventas · Chiclayo", MARGIN, y, sub); y += 20;
            c.drawText("Total del período: S/ " + money(grandTotal), MARGIN, y, big); y += 24;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, lineP); y += 22;

            if (sales.isEmpty()) {
                c.drawText("No hay ventas registradas en este período.", MARGIN, y, sub);
            }
            for (Sale s : sales) {
                if (y > PAGE_H - MARGIN - 40) break; // una sola página simple
                c.drawText(s.name, MARGIN, y, rowName);
                String meta = UIUtils.dayLabel(s.date()) + " · " + s.time + " · " + s.qty + " prod.";
                c.drawText(meta, MARGIN, y + 15, rowMeta);
                String amt = "S/ " + money(s.total);
                c.drawText(amt, PAGE_W - MARGIN - text(13, INK, true).measureText(amt), y, rowAmt);
                y += 34;
                c.drawLine(MARGIN, y - 8, PAGE_W - MARGIN, y - 8, lineP);
            }
            c.drawText("Generado por Manos a la Obra", MARGIN, PAGE_H - MARGIN, sub);
            doc.finishPage(page);

            File out = new File(App.get().getCacheDir(), "reporte_ventas.pdf");
            OutputStream os = new FileOutputStream(out);
            doc.writeTo(os);
            doc.close();
            os.close();
            cb.onOk(out);
        } catch (final Exception e) {
            cb.onError(e.getMessage());
        }
    }

    private static Paint text(int size, int color, boolean bold) {
        Paint p = new Paint();
        p.setColor(color);
        p.setTextSize(size);
        p.setAntiAlias(true);
        p.setTypeface(Typeface.create(bold ? "sans-serif" : "sans-serif",
                bold ? Typeface.BOLD : Typeface.NORMAL));
        return p;
    }

    private static String money(double n) {
        return String.format(Locale.US, "%.2f", n);
    }
}
