package com.example.miniapp;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.pdf.PdfDocument;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.Locale;

/**
 * Genera la boleta de venta (recibo) en PDF con ancho de ticket (80 mm),
 * lista para imprimir en una impresora térmica o compartir por WhatsApp.
 */
public final class BoletaPdf {

    // Ticket de 80 mm ≈ 226 pt de ancho; el alto crece con los ítems.
    private static final int PAGE_W = 226;
    private static final int MARGIN = 10;
    private static final int LINE_H = 13;

    private static final int INK = Color.rgb(30, 30, 30);
    private static final int MUTED = Color.rgb(110, 110, 110);

    private BoletaPdf() {}

    public interface Done {
        void onOk(File file);
        void onError(String message);
    }

    /**
     * Total oficial que debe imprimirse en la boleta.
     *
     * El monto cobrado ({@code sale.total}) es la cifra oficial: es lo que el
     * cliente entregó y lo que se descontó del stock. La suma de las líneas solo
     * se usa como respaldo para registros antiguos que se guardaron sin total.
     */
    public static double totalOf(Sale sale) {
        return sale.payableTotal();
    }

    /** Redondeo a 2 decimales, evitando el ruido de coma flotante. */
    public static double round2(double v) {
        return Sale.round2(v);
    }

    /** Genera el PDF de la boleta y lo devuelve por callback (en el hilo actual). */
    public static void build(Sale sale, String store, String address, Done cb) {
        build(sale, store, address, "", "", cb);
    }

    /** Crea el PDF de la boleta con los datos de empresa indicados. */
    public static void build(Sale sale, String store, String address, String ruc, String phone, Done cb) {
        try {
            PdfDocument doc = new PdfDocument();
            Paint title = text(15, INK, true);
            Paint sub = text(9, MUTED, false);
            Paint label = text(9, MUTED, false);
            Paint body = text(10, INK, false);
            Paint bodyBold = text(10, INK, true);
            Paint totalTxt = text(13, INK, true);
            Paint rule = new Paint();
            rule.setColor(Color.rgb(190, 190, 190));
            rule.setStrokeWidth(0.8f);

            int rows = Math.max(sale.lines.size(), 1);
            int pageH = 320 + rows * 26;
            PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(PAGE_W, pageH, 1).create();
            PdfDocument.Page page = doc.startPage(info);
            Canvas c = page.getCanvas();

            int y = MARGIN + 14;
            String storeName = (store == null || store.isEmpty()) ? "Manos a la Obra" : store;
            c.drawText(storeName, MARGIN, y, title); y += 12;
            if (address != null && !address.isEmpty()) {
                c.drawText(address, MARGIN, y, sub); y += 11;
            }
            if (ruc != null && !ruc.isEmpty() || phone != null && !phone.isEmpty()) {
                StringBuilder foot = new StringBuilder();
                if (ruc != null && !ruc.isEmpty()) foot.append("RUC: ").append(ruc);
                if (phone != null && !phone.isEmpty()) {
                    if (foot.length() > 0) foot.append("  ·  ");
                    foot.append("Tel. ").append(phone);
                }
                c.drawText(foot.toString(), MARGIN, y, sub); y += 12;
            }

            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, rule); y += 14;

            String dateStr = new SimpleDateFormat("dd/MM/yyyy", new Locale("es", "PE")).format(sale.date());
            String timeStr = sale.time == null ? "" : sale.time;
            c.drawText("BOLETA DE VENTA", MARGIN, y, bodyBold);
            String code = sale.code == null || sale.code.isEmpty() ? "B001-000001" : sale.code;
            c.drawText(code, PAGE_W - MARGIN - bodyBold.measureText(code), y, bodyBold);
            y += 12;
            c.drawText("Fecha: " + dateStr + "   Hora: " + timeStr, MARGIN, y, label); y += 12;

            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, rule); y += 14;

            c.drawText("CANT", MARGIN, y, label);
            c.drawText("DESCRIPCIÓN", MARGIN + 40, y, label);
            c.drawText("P. UNIT", PAGE_W - MARGIN - 52, y, label);
            c.drawText("IMPORTE", PAGE_W - MARGIN - bodyBold.measureText("IMPORTE"), y, label);
            y += 4;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, rule); y += 12;

            // El detalle de productos se imprime línea por línea con su subtotal.
            if (sale.lines.isEmpty()) {
                c.drawText(sale.name == null ? "Venta al contado" : sale.name, MARGIN, y, body);
                y += LINE_H + 2;
            } else {
                for (Sale.Line ln : sale.lines) {
                    String shown = ln.name == null ? "" : ln.name;
                    while (body.measureText(shown) > 120 && shown.length() > 4) {
                        shown = shown.substring(0, shown.length() - 4) + "...";
                    }
                    c.drawText(String.valueOf(ln.qty), MARGIN, y, body);
                    c.drawText(shown, MARGIN + 40, y, body);

                    String unitTxt = Sale.money(ln.unit);
                    c.drawText(unitTxt, PAGE_W - MARGIN - 52, y, body);

                    double subTotal = ln.subtotal();
                    String impTxt = Sale.money(subTotal);
                    c.drawText(impTxt, PAGE_W - MARGIN - bodyBold.measureText(impTxt), y, bodyBold);
                    y += LINE_H;

                    if (ln.qty > 1) {
                        c.drawText("   " + ln.qty + " x " + Sale.money(ln.unit), MARGIN + 40, y, label);
                        y += LINE_H - 2;
                    }
                }
            }

            // Total oficial: el monto efectivamente cobrado. Si el registro es
            // antiguo (sin total) se cae a la suma de las líneas.
            double total = totalOf(sale);
            double change = ("Efectivo".equals(sale.payMethod)) ? sale.change : 0;

            y += 6;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, rule); y += 14;

            c.drawText("Total a pagar:", MARGIN, y, body);
            String totalStr = "S/ " + Sale.money(total);
            c.drawText(totalStr, PAGE_W - MARGIN - totalTxt.measureText(totalStr), y, totalTxt);
            y += 15;

            c.drawText("Método de pago:", MARGIN, y, body);
            String pay = sale.payMethod == null ? "Efectivo" : sale.payMethod;
            c.drawText(pay, PAGE_W - MARGIN - body.measureText(pay), y, body);
            y += 13;

            if ("Efectivo".equals(pay)) {
                c.drawText("Recibido:", MARGIN, y, body);
                String recTxt = "S/ " + Sale.money(sale.received);
                c.drawText(recTxt, PAGE_W - MARGIN - body.measureText(recTxt), y, body);
                y += 13;
                c.drawText("Vuelto:", MARGIN, y, bodyBold);
                String chgTxt = "S/ " + Sale.money(change);
                c.drawText(chgTxt, PAGE_W - MARGIN - bodyBold.measureText(chgTxt), y, bodyBold);
                y += 15;
            } else {
                c.drawText("Monto pagado:", MARGIN, y, body);
                String recTxt = "S/ " + Sale.money(total);
                c.drawText(recTxt, PAGE_W - MARGIN - body.measureText(recTxt), y, body);
                y += 15;
            }

            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, rule); y += 14;
            c.drawText("¡Gracias por su compra!", MARGIN, y, bodyBold); y += 12;
            c.drawText("Conserve este comprobante", MARGIN, y, label); y += 12;
            c.drawText("Emitido por " + storeName, MARGIN, y, label);

            doc.finishPage(page);

            File out = new File(App.get().getCacheDir(), "boleta_" + code.replace('-', '_') + ".pdf");
            OutputStream os = new FileOutputStream(out);
            doc.writeTo(os);
            doc.close();
            os.close();
            cb.onOk(out);
        } catch (final Exception e) {
            cb.onError(e.getMessage() == null ? "error desconocido" : e.getMessage());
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
}
