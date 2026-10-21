package com.example.miniapp;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

/**
 * Pruebas de la lógica de totales de la boleta.
 *
 * El requisito clave: el "Total a pagar" impreso en el PDF debe ser
 * exactamente el mismo monto que se cobró ({@code sale.total}) y que quedó
 * persistido en la venta, sin importar cómo se armó la lista de líneas.
 */
public class BoletaPdfTest {

    private static final double EPS = 0.001;

    /** Venta normal: el total coincide con la suma de las líneas. */
    @Test
    public void totalCoincideConLaSumaDeLasLineas() {
        Sale s = new Sale("Cemento", 3, 45.00, "10:00 a");
        s.addLine("Cemento", 3, 15.00);

        assertEquals(45.00, s.payableTotal(), EPS);
    }

    /**
     * Venta por voz con total explícito ("por S/ 60"): el total cobrado manda,
     * aunque la suma de las líneas dé otro número.
     */
    @Test
    public void totalCobradoMandaSobreLaSumaDeLasLineas() {
        Sale s = new Sale("Cemento", 2, 60.00, "10:00 a");
        s.addLine("Cemento", 2, 25.00);   // líneas suman 50

        assertEquals(60.00, s.payableTotal(), EPS);
    }

    /** Venta por voz de un producto suelto: la línea debe cuadrar con el total. */
    @Test
    public void totalDeVentaPorVozCuadraConSuLinea() {
        Sale s = new Sale("Arena", 1, 35.50, "10:00 a");
        s.addLine("Arena", 1, 35.50);

        assertEquals(35.50, s.payableTotal(), EPS);
    }

    /** Venta antigua guardada sin total: se usa la suma de las líneas. */
    @Test
    public void respaldoUsaLaSumaDeLasLineasSiNoHayTotal() {
        Sale s = new Sale("Clavos", 4, 0, "10:00 a");
        s.addLine("Clavos", 4, 2.25);      // 9.00

        assertEquals(9.00, s.payableTotal(), EPS);
    }

    /** Venta sin líneas ni total (pago al contado): total cero, sin excepción. */
    @Test
    public void ventaAlContadoSinLineasNoRompe() {
        Sale s = new Sale("Venta al contado", 1, 0, "10:00 a");

        assertEquals(0.0, s.payableTotal(), EPS);
    }

    /** Redondeo a 2 decimales sin ruido de coma flotante. */
    @Test
    public void redondeoADosDecimales() {
        assertEquals(0.1, Sale.round2(0.10), EPS);
        assertEquals(2.35, Sale.round2(2.345), EPS);
        assertEquals(10.00, Sale.round2(9.999), EPS);
    }

    /** El total de la boleta debe ser idéntico al total persistido en la venta. */
    @Test
    public void totalImpresoEsElMismoQueElPersistido() {
        Sale s = new Sale("Cemento", 2, 60.00, "10:00 a");
        s.addLine("Cemento", 2, 25.00);

        // Lo que se guarda en SharedPreferences (saveData) usa s.total.
        double persistido = s.total;
        // Lo que se imprime en el PDF.
        double impreso = s.payableTotal();

        assertEquals(persistido, impreso, EPS);
    }
}


