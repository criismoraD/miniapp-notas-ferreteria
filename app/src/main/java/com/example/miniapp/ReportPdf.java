package com.example.miniapp;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.pdf.PdfDocument;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.List;
import java.util.Locale;

/**
 * Genera un PDF de reporte de ventas con paleta CAT (amarillo y negro)
 * con tipografía amplia y legible, listo para compartir por WhatsApp o imprimir.
 */
public final class ReportPdf {
    private static final int PAGE_W = 595;   // ancho A4 en puntos (72dpi)
    private static final int PAGE_H = 842;   // alto A4 en puntos
    private static final int MARGIN = 40;

    private static final int CORP_BLUE = Glass.CORP_BLUE;
    private static final int GOLD = Glass.GOLD;
    private static final int INK = Glass.INK;
    private static final int MUTED = Glass.MUTED;
    private static final int LINE = Glass.LINE;

    private ReportPdf() {}

    public interface Done {
        void onOk(File file);
        void onError(String message);
    }

    /** Crea el PDF en caché y lo devuelve por callback (en el hilo actual). */
    public static void build(List<Sale> sales, double grandTotal, String periodo, Done cb) {
        try {
            PdfDocument doc = new PdfDocument();
            Paint title = text(28, INK, true);
            Paint sub = text(15, MUTED, false);
            Paint big = text(36, INK, true);
            Paint rowName = text(15, INK, true);
            Paint rowMeta = text(13, MUTED, false);
            Paint rowAmt = text(16, INK, true);
            Paint lineP = new Paint();
            lineP.setColor(LINE);
            lineP.setStrokeWidth(1.2f);

            Paint goldBar = new Paint();
            goldBar.setColor(GOLD);
            goldBar.setStrokeWidth(3f);

            PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, 1).create();
            PdfDocument.Page page = doc.startPage(info);
            Canvas c = page.getCanvas();
            int y = MARGIN + 24;

            String store = App.isCafe() ? "Café Don José" : "Manos a la Obra";
            c.drawText(store, MARGIN, y, title); y += 26;
            String subTitleText = App.isCafe() ? "Reporte de ventas de café · Chiclayo" : "Reporte ejecutivo de ventas · Chiclayo";
            c.drawText(subTitleText + " · " + (periodo == null || periodo.isEmpty() ? "semana" : periodo), MARGIN, y, sub); y += 16;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, goldBar); y += 34;
            c.drawText("Total del período: S/ " + money(grandTotal), MARGIN, y, big); y += 24;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, lineP); y += 26;

            if (sales.isEmpty()) {
                c.drawText("No hay ventas registradas en este período.", MARGIN, y, sub);
            }
            for (Sale s : sales) {
                if (y > PAGE_H - MARGIN - 44) break;
                c.drawText(s.name, MARGIN, y, rowName);
                String meta = UIUtils.dayLabel(s.date()) + " · " + s.time + " · " + s.qty + " prod.";
                c.drawText(meta, MARGIN, y + 18, rowMeta);
                String amt = "S/ " + money(s.total);
                c.drawText(amt, PAGE_W - MARGIN - rowAmt.measureText(amt), y, rowAmt);
                y += 40;
                c.drawLine(MARGIN, y - 10, PAGE_W - MARGIN, y - 10, lineP);
            }
            c.drawText("Generado por " + store + " · Gestión " + (App.isCafe() ? "Cafetera" : "Ejecutiva"), MARGIN, PAGE_H - MARGIN, sub);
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
        p.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        return p;
    }

    private static String money(double n) {
        return String.format(Locale.US, "%.2f", n);
    }
}
