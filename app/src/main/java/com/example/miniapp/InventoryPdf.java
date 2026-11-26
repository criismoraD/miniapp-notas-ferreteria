package com.example.miniapp;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.graphics.pdf.PdfDocument;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Genera el PDF del inventario completo (todos los productos con foto miniatura,
 * precio y stock), con la misma paleta que el reporte de ventas.
 */
public final class InventoryPdf {
    private static final int PAGE_W = 595;   // ancho A4 en puntos (72dpi)
    private static final int PAGE_H = 842;   // alto A4 en puntos
    private static final int MARGIN = 40;
    private static final int THUMB = 44;     // lado de la miniatura en puntos
    private static final int TEXT_X = MARGIN + THUMB + 12;
    private static final int NAME_COL_W = PAGE_W - MARGIN - 170 - TEXT_X;

    private static final int GOLD = Glass.GOLD;
    private static final int INK = Glass.INK;
    private static final int MUTED = Glass.MUTED;
    private static final int LINE = Glass.LINE;

    private InventoryPdf() {}

    public interface Done {
        void onOk(File file);
        void onError(String message);
    }

    /** Crea el PDF en caché y lo devuelve por callback (en el hilo actual). */
    public static void build(List<Product> products, Done cb) {
        try {
            double totalValue = 0;
            int units = 0;
            for (Product p : products) {
                totalValue += p.price * Math.max(p.stock, 0);
                units += Math.max(p.stock, 0);
            }
            String fecha = new SimpleDateFormat("d 'de' MMMM 'de' yyyy · h:mm a",
                    new Locale("es", "PE")).format(new Date());

            PdfDocument doc = new PdfDocument();
            Paint title = text(28, INK, true);
            Paint sub = text(14, MUTED, false);
            Paint big = text(30, INK, true);
            Paint head = text(11, MUTED, true);
            Paint rowName = text(14, INK, true);
            Paint rowMeta = text(11, MUTED, false);
            Paint rowAmt = text(14, INK, true);
            Paint noFotoP = text(9, MUTED, false);
            Paint lineP = new Paint();
            lineP.setColor(LINE);
            lineP.setStrokeWidth(1.2f);
            Paint boxP = new Paint();
            boxP.setColor(LINE);
            boxP.setStyle(Paint.Style.STROKE);
            boxP.setStrokeWidth(1f);

            Paint goldBar = new Paint();
            goldBar.setColor(GOLD);
            goldBar.setStrokeWidth(3f);

            String store = App.isCafe() ? "Café Don José" : "Manos a la Obra";

            int pageNum = 1;
            PdfDocument.Page page = doc.startPage(
                    new PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, pageNum).create());
            Canvas c = page.getCanvas();

            int y = MARGIN + 24;
            c.drawText(store, MARGIN, y, title); y += 26;
            c.drawText("Inventario completo · " + fecha, MARGIN, y, sub); y += 16;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, goldBar); y += 30;
            c.drawText(products.size() + " productos · " + units + " unidades en stock",
                    MARGIN, y, sub); y += 22;
            c.drawText("Valor total del inventario: S/ " + money(totalValue),
                    MARGIN, y, big); y += 24;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, lineP); y += 26;

            // Cabecera de columnas
            c.drawText("PRODUCTO", TEXT_X, y, head);
            c.drawText("STOCK", PAGE_W - MARGIN - 120, y, head);
            String precioHead = "PRECIO";
            c.drawText(precioHead, PAGE_W - MARGIN - head.measureText(precioHead), y, head);
            y += 8;
            c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, lineP); y += THUMB / 2 + 6;

            for (Product p : products) {
                if (y > PAGE_H - MARGIN - 56) {
                    // Pie de pagina y salto de hoja
                    c.drawText(store + " · Inventario (continuación)", MARGIN, PAGE_H - MARGIN, sub);
                    doc.finishPage(page);
                    pageNum++;
                    page = doc.startPage(
                            new PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, pageNum).create());
                    c = page.getCanvas();
                    y = MARGIN + 24;
                    c.drawText("PRODUCTO", TEXT_X, y, head);
                    c.drawText("STOCK", PAGE_W - MARGIN - 120, y, head);
                    c.drawText(precioHead, PAGE_W - MARGIN - head.measureText(precioHead), y, head);
                    y += 8;
                    c.drawLine(MARGIN, y, PAGE_W - MARGIN, y, lineP); y += THUMB / 2 + 6;
                }

                // Miniatura de la foto del producto (catálogo, foto tomada o drawable de ejemplo)
                Bitmap thumb = thumbOf(p);
                int rowTop = y - THUMB / 2 - 4;
                if (thumb != null) {
                    Rect dst = new Rect(MARGIN, rowTop, MARGIN + THUMB, rowTop + THUMB);
                    c.drawBitmap(thumb, null, dst, null);
                } else {
                    c.drawRect(MARGIN, rowTop, MARGIN + THUMB, rowTop + THUMB, boxP);
                    String sf = "S/F";
                    c.drawText(sf, MARGIN + THUMB / 2f - noFotoP.measureText(sf) / 2f,
                            rowTop + THUMB / 2f + 3f, noFotoP);
                }

                String name = fit(p.name, rowName, NAME_COL_W);
                c.drawText(name, TEXT_X, y, rowName);
                String amt = "S/ " + money(p.price);
                c.drawText(amt, PAGE_W - MARGIN - rowAmt.measureText(amt), y, rowAmt);
                c.drawText(String.valueOf(p.stock), PAGE_W - MARGIN - 120, y, rowMeta);
                String meta = (p.category == null || p.category.isEmpty())
                        ? "" : "Categoría: " + p.category;
                c.drawText(fit(meta, rowMeta, NAME_COL_W), TEXT_X, y + 15, rowMeta);
                y += THUMB + 14;
                c.drawLine(MARGIN, y - 10, PAGE_W - MARGIN, y - 10, lineP);
            }

            c.drawText("Generado por " + store, MARGIN, PAGE_H - MARGIN, sub);
            doc.finishPage(page);

            File out = new File(App.get().getCacheDir(), "inventario.pdf");
            OutputStream os = new FileOutputStream(out);
            doc.writeTo(os);
            doc.close();
            os.close();
            cb.onOk(out);
        } catch (final Exception e) {
            cb.onError(e.getMessage());
        }
    }

    /** Foto miniatura del producto: catálogo → foto tomada → archivo → drawable de ejemplo. */
    private static Bitmap thumbOf(Product p) {
        try {
            Bitmap bmp = p.catalogImage != null ? p.catalogImage : p.photo;
            if (bmp == null) {
                String path = p.catalogPath != null && !p.catalogPath.isEmpty()
                        ? p.catalogPath : p.photoPath;
                if (path != null && !path.isEmpty()) {
                    BitmapFactory.Options o = new BitmapFactory.Options();
                    o.inJustDecodeBounds = true;
                    BitmapFactory.decodeFile(path, o);
                    int scale = 1;
                    while (Math.max(o.outWidth, o.outHeight) / scale > 144) scale *= 2;
                    BitmapFactory.Options o2 = new BitmapFactory.Options();
                    o2.inSampleSize = scale;
                    bmp = BitmapFactory.decodeFile(path, o2);
                }
            }
            if (bmp == null && p.image != 0) {
                bmp = BitmapFactory.decodeResource(App.get().getResources(), p.image);
            }
            if (bmp == null || bmp.getWidth() <= 0 || bmp.getHeight() <= 0) return null;
            float ratio = Math.min(96f / bmp.getWidth(), 96f / bmp.getHeight());
            int w = Math.max(1, (int) (bmp.getWidth() * ratio));
            int h = Math.max(1, (int) (bmp.getHeight() * ratio));
            return Bitmap.createScaledBitmap(bmp, w, h, true);
        } catch (Exception e) {
            return null;
        }
    }

    /** Acorta el texto con puntos suspensivos si no cabe en el ancho indicado. */
    private static String fit(String s, Paint paint, float maxW) {
        if (s == null) return "";
        if (paint.measureText(s) <= maxW) return s;
        String ellipsis = "…";
        int end = s.length();
        while (end > 1 && paint.measureText(s.substring(0, end) + ellipsis) > maxW) end--;
        return s.substring(0, end) + ellipsis;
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
