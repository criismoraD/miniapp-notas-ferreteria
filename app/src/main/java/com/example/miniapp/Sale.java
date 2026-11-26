package com.example.miniapp;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/** Modelo de venta registrada. */
public class Sale {
    public String name;
    public int qty;
    public double total;
    public String time;   // hora "h:mm a"
    public long when;     // timestamp en ms para agrupar por día

    /* --- Datos de la boleta (cobro) --- */
    /** Método de pago: "Efectivo", "Tarjeta", "Yape", "Plin" o "Transferencia". */
    public String payMethod = "Efectivo";
    /** Monto recibido por el cliente. */
    public double received = 0;
    /** Vuelto entregado. */
    public double change = 0;
    /** Número de comprobante, p. ej. "B001-000123". */
    public String code = "";
    /** Detalle de ítems para el PDF de la boleta. */
    public final List<Line> lines = new ArrayList<>();

    /** Ítem de la boleta: producto, cantidad y precio unitario cobrado. */
    public static class Line {
        public String name;
        public int qty;
        public double unit;

        public Line(String name, int qty, double unit) {
            this.name = name;
            this.qty = qty;
            this.unit = unit;
        }

        public double subtotal() { return qty * unit; }
    }

    public Sale(String name, int qty, double total, String time) {
        this.name = name;
        this.qty = qty;
        this.total = total;
        this.time = time;
        this.when = System.currentTimeMillis();
    }

    public Sale(String name, int qty, double total, String time, long when) {
        this.name = name;
        this.qty = qty;
        this.total = total;
        this.time = time;
        this.when = when;
    }

    public Date date() {
        return new Date(when);
    }

    /** Añade un ítem al detalle de la boleta. */
    public void addLine(String product, int quantity, double unitPrice) {
        if (product == null || product.trim().isEmpty()) return;
        if (quantity <= 0) return;
        lines.add(new Line(product, quantity, unitPrice));
    }

    /** Total por el número de ítems (no por el campo qty). */
    public int lineQty() {
        int t = 0;
        for (Line l : lines) t += l.qty;
        return t;
    }

    /**
     * Total oficial de la venta: el monto efectivamente cobrado.
     *
     * Es la misma cifra que se persiste y que debe imprimir la boleta, para
     * que cobro, venta guardada y PDF nunca se descuadren. La suma de las
     * líneas solo se usa como respaldo para registros antiguos sin total.
     */
    public double payableTotal() {
        double lineSum = 0;
        for (Line l : lines) lineSum += l.subtotal();
        if (total > 0) return total;
        return round2(lineSum);
    }

    /** Redondeo a 2 decimales, evitando el ruido de coma flotante. */
    public static double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    public static String money(double n) {
        return String.format(Locale.US, "%.2f", n);
    }
}
